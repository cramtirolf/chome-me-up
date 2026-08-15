create table challenges (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  winner_member_id uuid references family_members(id) on delete set null
);

create unique index challenges_one_active_per_family on challenges(family_id) where ended_at is null;
create index on challenges (family_id);

alter table family_members add column last_seen_challenge_id uuid references challenges(id) on delete set null;

alter table challenges enable row level security;

create policy "members can view their family's challenges" on challenges
  for select using (is_family_member(family_id));

-- Backfill: give every existing family an active challenge, starting from the
-- family's creation so existing completions still count toward it.
insert into challenges (family_id, started_at)
select id, created_at from families
where id not in (select family_id from challenges);

-- Rescope the leaderboard to the family's current (active) challenge only,
-- so completing a challenge visually "resets" points without deleting history.
drop view member_scores;
create view member_scores with (security_invoker = true) as
select
  fm.id as family_member_id,
  fm.family_id,
  fm.display_name,
  coalesce(sum(c.points), 0) as total_points,
  count(cc.id) as chores_completed
from family_members fm
join challenges ch on ch.family_id = fm.family_id and ch.ended_at is null
left join chore_completions cc on cc.completed_by = fm.id and cc.completed_at >= ch.started_at
left join chores c on c.id = cc.chore_id
group by fm.id, fm.family_id, fm.display_name;

-- Final standings for any challenge (active or completed), used for the
-- celebration screen. Independent of member_scores so history is preserved
-- even after a new challenge has started (and member_scores has reset).
create function get_challenge_results(target_challenge_id uuid)
returns table (
  family_member_id uuid,
  display_name text,
  total_points bigint,
  chores_completed bigint
)
language sql
security definer
set search_path = public
stable
as $$
  select
    fm.id as family_member_id,
    fm.display_name,
    coalesce(sum(c.points), 0)::bigint as total_points,
    count(cc.id) as chores_completed
  from challenges ch
  join family_members fm on fm.family_id = ch.family_id
  left join chore_completions cc on cc.completed_by = fm.id
    and cc.completed_at >= ch.started_at
    and (ch.ended_at is null or cc.completed_at < ch.ended_at)
  left join chores c on c.id = cc.chore_id
  where ch.id = target_challenge_id
    and is_family_member(ch.family_id)
  group by fm.id, fm.display_name
  order by 3 desc;
$$;

-- Ends the family's active challenge (recording the winner) and starts a
-- fresh one. Only the family owner may call this.
create function complete_challenge(target_family_id uuid)
returns challenges
language plpgsql
security definer
set search_path = public
as $$
declare
  active_challenge challenges;
  winner_id uuid;
begin
  if not is_family_owner(target_family_id) then
    raise exception 'Only the family owner can complete a challenge';
  end if;

  select * into active_challenge from challenges
  where family_id = target_family_id and ended_at is null
  for update;

  if not found then
    raise exception 'No active challenge found for this family';
  end if;

  select family_member_id into winner_id
  from get_challenge_results(active_challenge.id)
  limit 1;

  update challenges
  set ended_at = now(), winner_member_id = winner_id
  where id = active_challenge.id
  returning * into active_challenge;

  insert into challenges (family_id, started_at) values (target_family_id, now());

  return active_challenge;
end;
$$;

revoke execute on function get_challenge_results(uuid) from public, anon;
grant execute on function get_challenge_results(uuid) to authenticated;
revoke execute on function complete_challenge(uuid) from public, anon;
grant execute on function complete_challenge(uuid) to authenticated;

-- New families now start with their own active challenge automatically.
create or replace function create_family(family_name text, owner_display_name text)
returns families
language plpgsql
security definer
set search_path = public
as $$
declare
  new_family families;
  generated_code text;
begin
  generated_code := upper(substr(md5(random()::text), 1, 6));
  insert into families (name, invite_code) values (family_name, generated_code)
  returning * into new_family;

  insert into family_members (family_id, user_id, display_name, role)
  values (new_family.id, auth.uid(), owner_display_name, 'owner');

  insert into challenges (family_id, started_at) values (new_family.id, now());

  return new_family;
end;
$$;
