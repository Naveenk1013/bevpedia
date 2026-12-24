-- Ensures the lounge creator (groups.created_by) is always recognized as an admin
-- by RLS policies (for clearing lounge messages, moderating messages, inviting, and removing members),
-- even if their group_members.role row is 'member'.

create or replace function private.my_admin_group_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select group_id from public.group_members
  where user_id = (select auth.uid()) and role = 'admin'
  union
  select id from public.groups
  where created_by = (select auth.uid())
$$;
