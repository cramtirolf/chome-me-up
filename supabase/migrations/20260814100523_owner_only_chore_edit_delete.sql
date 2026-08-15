create function is_family_owner(target_family_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from family_members
    where family_id = target_family_id and user_id = auth.uid() and role = 'owner'
  );
$$;

revoke execute on function is_family_owner(uuid) from public, anon;
grant execute on function is_family_owner(uuid) to authenticated;

drop policy "members can update chores" on chores;
create policy "owners can update chores" on chores
  for update using (is_family_owner(family_id));

drop policy "members can delete chores" on chores;
create policy "owners can delete chores" on chores
  for delete using (is_family_owner(family_id));
