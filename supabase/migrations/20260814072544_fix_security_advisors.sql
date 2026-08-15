-- Make the view respect the querying user's RLS instead of the creator's privileges
drop view member_scores;
create view member_scores with (security_invoker = true) as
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

-- Helper/RPC functions should only be callable by signed-in users, not anonymous
revoke execute on function is_family_member(uuid) from public, anon;
revoke execute on function current_member_id(uuid) from public, anon;
revoke execute on function create_family(text, text) from public, anon;
revoke execute on function join_family_by_code(text, text) from public, anon;

grant execute on function is_family_member(uuid) to authenticated;
grant execute on function current_member_id(uuid) to authenticated;
grant execute on function create_family(text, text) to authenticated;
grant execute on function join_family_by_code(text, text) to authenticated;
