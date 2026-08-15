-- Families
create table families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique,
  created_at timestamptz not null default now()
);

-- Membership linking auth.users to a family
create table family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null default 'member' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  unique (family_id, user_id)
);

-- Chores
create table chores (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  title text not null,
  description text,
  points integer not null default 10 check (points >= 0),
  recurrence text not null default 'once' check (recurrence in ('once', 'daily', 'weekly')),
  assignee_id uuid references family_members(id) on delete set null,
  created_by uuid not null references family_members(id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- A member marking a chore as done
create table chore_completions (
  id uuid primary key default gen_random_uuid(),
  chore_id uuid not null references chores(id) on delete cascade,
  completed_by uuid not null references family_members(id) on delete cascade,
  note text,
  photo_url text,
  completed_at timestamptz not null default now()
);

-- Feedback left by other family members on a completion
create table chore_feedback (
  id uuid primary key default gen_random_uuid(),
  completion_id uuid not null references chore_completions(id) on delete cascade,
  given_by uuid not null references family_members(id) on delete cascade,
  rating integer check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (completion_id, given_by)
);

create index on family_members (family_id);
create index on family_members (user_id);
create index on chores (family_id);
create index on chore_completions (chore_id);
create index on chore_completions (completed_by);
create index on chore_feedback (completion_id);

-- Points-per-member view (simple gamification score)
create view member_scores as
select
  fm.id as family_member_id,
  fm.family_id,
  fm.display_name,
  coalesce(sum(c.points), 0) as total_points,
  count(cc.id) as chores_completed
from family_members fm
left join chore_completions cc on cc.completed_by = fm.id
left join chores c on c.id = cc.chore_id
group by fm.id, fm.family_id, fm.display_name;

-- Helper: is the current user a member of this family?
create function is_family_member(target_family_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from family_members
    where family_id = target_family_id and user_id = auth.uid()
  );
$$;

-- Helper: current user's member id within a family
create function current_member_id(target_family_id uuid)
returns uuid
language sql
security definer
set search_path = public
stable
as $$
  select id from family_members
  where family_id = target_family_id and user_id = auth.uid();
$$;

-- RPC: create a family and become its owner
create function create_family(family_name text, owner_display_name text)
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

  return new_family;
end;
$$;

-- RPC: join a family via invite code
create function join_family_by_code(code text, member_display_name text)
returns family_members
language plpgsql
security definer
set search_path = public
as $$
declare
  target_family families;
  new_member family_members;
begin
  select * into target_family from families where invite_code = upper(code);
  if not found then
    raise exception 'Invalid invite code';
  end if;

  insert into family_members (family_id, user_id, display_name)
  values (target_family.id, auth.uid(), member_display_name)
  returning * into new_member;

  return new_member;
end;
$$;

alter table families enable row level security;
alter table family_members enable row level security;
alter table chores enable row level security;
alter table chore_completions enable row level security;
alter table chore_feedback enable row level security;

-- families: visible only to members; no direct insert (use create_family RPC)
create policy "members can view their family" on families
  for select using (is_family_member(id));

-- family_members: visible to other members of the same family; users manage only their own row
create policy "members can view family roster" on family_members
  for select using (is_family_member(family_id));

create policy "users can update their own membership" on family_members
  for update using (user_id = auth.uid());

create policy "users can leave their family" on family_members
  for delete using (user_id = auth.uid());

-- chores: full CRUD for any member of the family
create policy "members can view chores" on chores
  for select using (is_family_member(family_id));

create policy "members can create chores" on chores
  for insert with check (is_family_member(family_id) and created_by = current_member_id(family_id));

create policy "members can update chores" on chores
  for update using (is_family_member(family_id));

create policy "members can delete chores" on chores
  for delete using (is_family_member(family_id));

-- chore_completions: members of the chore's family, only own row for insert
create policy "members can view completions" on chore_completions
  for select using (
    exists (select 1 from chores where chores.id = chore_id and is_family_member(chores.family_id))
  );

create policy "members can log their own completion" on chore_completions
  for insert with check (
    exists (
      select 1 from chores
      where chores.id = chore_id
      and completed_by = current_member_id(chores.family_id)
    )
  );

create policy "members can update their own completion" on chore_completions
  for update using (
    exists (select 1 from family_members where id = completed_by and user_id = auth.uid())
  );

create policy "members can delete their own completion" on chore_completions
  for delete using (
    exists (select 1 from family_members where id = completed_by and user_id = auth.uid())
  );

-- chore_feedback: members of the family, only own row for insert/update/delete
create policy "members can view feedback" on chore_feedback
  for select using (
    exists (
      select 1 from chore_completions cc
      join chores c on c.id = cc.chore_id
      where cc.id = completion_id and is_family_member(c.family_id)
    )
  );

create policy "members can give their own feedback" on chore_feedback
  for insert with check (
    exists (
      select 1 from chore_completions cc
      join chores c on c.id = cc.chore_id
      where cc.id = completion_id
      and given_by = current_member_id(c.family_id)
    )
  );

create policy "members can update their own feedback" on chore_feedback
  for update using (
    exists (select 1 from family_members where id = given_by and user_id = auth.uid())
  );

create policy "members can delete their own feedback" on chore_feedback
  for delete using (
    exists (select 1 from family_members where id = given_by and user_id = auth.uid())
  );
