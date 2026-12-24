-- Initial Bevpedia schema migrated from Supabase to AWS Amplify Gen 3 Postgres
-- Key Gen 3 differences from Supabase:
--   1. auth."user"(id) and auth.uid() are TEXT (not UUID).
--   2. No triggers on auth."user" — profiles are created by the app on first sign-up/sign-in.
--   3. Every table needs explicit GRANTs AND Row Level Security (RLS) policies.
--   4. No pgvector or supabase_realtime publication — live chat uses polling.

create schema if not exists private;

-- ==========================================
-- SYSTEM A: USER PROFILES
-- ==========================================

create table public.profiles (
  id text primary key default auth.uid() references auth."user"(id) on delete cascade,
  full_name text,
  username text unique,
  avatar_url text,
  bio text,
  is_public boolean not null default true,
  location text,
  company text,
  age integer check (age is null or age >= 18),
  updated_at timestamptz not null default now()
);

create index profiles_username_idx on public.profiles (username);

alter table public.profiles enable row level security;

create policy "profiles_select_public_or_own" on public.profiles for select
  to authenticated
  using (is_public = true or id = (select auth.uid()));

create policy "profiles_insert_own" on public.profiles for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy "profiles_update_own" on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "profiles_delete_own" on public.profiles for delete
  to authenticated
  using (id = (select auth.uid()));

grant select, insert, update, delete on public.profiles to authenticated;

-- ==========================================
-- SYSTEM B: SATHI AI CONVERSATIONS
-- ==========================================

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null default 'New Conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index conversations_user_id_idx on public.conversations (user_id);

alter table public.conversations enable row level security;

create policy "conversations_select_own" on public.conversations for select
  to authenticated using (user_id = (select auth.uid()));
create policy "conversations_insert_own" on public.conversations for insert
  to authenticated with check (user_id = (select auth.uid()));
create policy "conversations_update_own" on public.conversations for update
  to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "conversations_delete_own" on public.conversations for delete
  to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.conversations to authenticated;

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index messages_conversation_id_idx on public.messages (conversation_id);

alter table public.messages enable row level security;

create policy "messages_select_own" on public.messages for select
  to authenticated using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy "messages_insert_own" on public.messages for insert
  to authenticated with check (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id and c.user_id = (select auth.uid())
    )
  );
create policy "messages_delete_own" on public.messages for delete
  to authenticated using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id and c.user_id = (select auth.uid())
    )
  );

grant select, insert, delete on public.messages to authenticated;

-- ==========================================
-- SYSTEM C: YAP COMMUNITY
-- ==========================================

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text not null default 'Others',
  created_by text not null default auth.uid() references public.profiles(id) on delete cascade,
  is_public boolean not null default true,
  max_members integer not null default 100,
  pin text,
  created_at timestamptz not null default now()
);

create index groups_created_by_idx on public.groups (created_by);
create index groups_category_idx on public.groups (category);

create table public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id text not null default auth.uid() references public.profiles(id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now(),
  unique (group_id, user_id)
);

create index group_members_group_id_idx on public.group_members (group_id);
create index group_members_user_id_idx on public.group_members (user_id);

-- Private helper functions prevent RLS infinite recursion (42P17) when policies check memberships
create function private.my_group_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select group_id from public.group_members where user_id = (select auth.uid())
$$;

create function private.my_admin_group_ids()
returns setof uuid
language sql
stable
security definer
set search_path = ''
as $$
  select group_id from public.group_members
  where user_id = (select auth.uid()) and role = 'admin'
$$;

grant usage on schema private to authenticated;
grant execute on function private.my_group_ids() to authenticated;
grant execute on function private.my_admin_group_ids() to authenticated;

-- Groups RLS + column-level GRANT (keeps pin private — clients cannot SELECT pin directly)
alter table public.groups enable row level security;

create policy "groups_select_public_or_member" on public.groups for select
  to authenticated using (
    is_public = true
    or created_by = (select auth.uid())
    or id in (select private.my_group_ids())
  );
create policy "groups_insert_own" on public.groups for insert
  to authenticated with check (created_by = (select auth.uid()));
create policy "groups_update_owner" on public.groups for update
  to authenticated
  using (created_by = (select auth.uid()))
  with check (created_by = (select auth.uid()));
create policy "groups_delete_owner" on public.groups for delete
  to authenticated using (created_by = (select auth.uid()));

grant select (id, name, description, category, created_by, is_public, max_members, created_at)
  on public.groups to authenticated;
grant insert (name, description, category, created_by, is_public, max_members, pin)
  on public.groups to authenticated;
grant update (name, description, category, is_public, max_members, pin)
  on public.groups to authenticated;
grant delete on public.groups to authenticated;

-- Secure server-side PIN verification (never returns the stored PIN)
create function public.verify_lounge_pin(p_group_id uuid, p_pin text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.groups
    where id = p_group_id and pin is not distinct from p_pin
  )
$$;

revoke execute on function public.verify_lounge_pin(uuid, text) from public, anon;
grant execute on function public.verify_lounge_pin(uuid, text) to authenticated;

-- Group members RLS
alter table public.group_members enable row level security;

create policy "group_members_select_auth" on public.group_members for select
  to authenticated using (
    user_id = (select auth.uid())
    or group_id in (select private.my_group_ids())
    or exists (
      select 1 from public.groups g
      where g.id = group_members.group_id and g.is_public = true
    )
  );
create policy "group_members_insert_self" on public.group_members for insert
  to authenticated with check (
    user_id = (select auth.uid())
    and (
      role = 'member'
      or exists (
        select 1 from public.groups g
        where g.id = group_members.group_id and g.created_by = (select auth.uid())
      )
    )
  );
create policy "group_members_update_self" on public.group_members for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "group_members_delete_self_or_admin" on public.group_members for delete
  to authenticated using (
    user_id = (select auth.uid())
    or group_id in (select private.my_admin_group_ids())
  );

grant select, insert, update, delete on public.group_members to authenticated;

-- Community messages
create table public.community_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  sender_id text not null default auth.uid() references public.profiles(id) on delete cascade,
  content text not null,
  message_type text not null default 'text' check (message_type in ('text', 'file', 'system')),
  created_at timestamptz not null default now()
);

create index community_messages_group_created_idx on public.community_messages (group_id, created_at);

alter table public.community_messages enable row level security;

create policy "community_messages_select_member" on public.community_messages for select
  to authenticated using (group_id in (select private.my_group_ids()));
create policy "community_messages_insert_member" on public.community_messages for insert
  to authenticated with check (
    sender_id = (select auth.uid())
    and group_id in (select private.my_group_ids())
  );
create policy "community_messages_delete_sender_or_admin" on public.community_messages for delete
  to authenticated using (
    sender_id = (select auth.uid())
    or group_id in (select private.my_admin_group_ids())
  );

grant select, insert, delete on public.community_messages to authenticated;

-- Private messages (1-on-1 DMs)
create table public.private_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id text not null default auth.uid() references public.profiles(id) on delete cascade,
  receiver_id text not null references public.profiles(id) on delete cascade,
  content text not null,
  is_read boolean not null default false,
  deleted_by_sender boolean not null default false,
  deleted_by_receiver boolean not null default false,
  created_at timestamptz not null default now()
);

create index private_messages_sender_idx on public.private_messages (sender_id, created_at);
create index private_messages_receiver_idx on public.private_messages (receiver_id, created_at);

alter table public.private_messages enable row level security;

create policy "private_messages_select_participant" on public.private_messages for select
  to authenticated using (
    sender_id = (select auth.uid()) or receiver_id = (select auth.uid())
  );
create policy "private_messages_insert_sender" on public.private_messages for insert
  to authenticated with check (sender_id = (select auth.uid()));
create policy "private_messages_update_participant" on public.private_messages for update
  to authenticated
  using (sender_id = (select auth.uid()) or receiver_id = (select auth.uid()))
  with check (sender_id = (select auth.uid()) or receiver_id = (select auth.uid()));
create policy "private_messages_delete_sender" on public.private_messages for delete
  to authenticated using (sender_id = (select auth.uid()));

grant select, insert, update, delete on public.private_messages to authenticated;

-- Invitations
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  inviter_id text not null default auth.uid() references public.profiles(id) on delete cascade,
  invitee_id text not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (group_id, invitee_id)
);

create index invitations_invitee_idx on public.invitations (invitee_id);

alter table public.invitations enable row level security;

create policy "invitations_select_participant" on public.invitations for select
  to authenticated using (
    inviter_id = (select auth.uid()) or invitee_id = (select auth.uid())
  );
create policy "invitations_insert_admin" on public.invitations for insert
  to authenticated with check (
    inviter_id = (select auth.uid())
    and group_id in (select private.my_admin_group_ids())
  );
create policy "invitations_update_invitee" on public.invitations for update
  to authenticated
  using (invitee_id = (select auth.uid()))
  with check (invitee_id = (select auth.uid()));

grant select, insert, update on public.invitations to authenticated;

-- Study sessions (referenced by yapService.js)
create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  title text not null,
  description text,
  start_time timestamptz not null,
  created_by text not null default auth.uid() references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index sessions_start_time_idx on public.sessions (start_time);

alter table public.sessions enable row level security;

create policy "sessions_select_auth" on public.sessions for select
  to authenticated using (
    group_id in (select private.my_group_ids())
    or exists (
      select 1 from public.groups g
      where g.id = sessions.group_id and g.is_public = true
    )
  );
create policy "sessions_insert_admin" on public.sessions for insert
  to authenticated with check (
    created_by = (select auth.uid())
    and group_id in (select private.my_admin_group_ids())
  );

grant select, insert on public.sessions to authenticated;

create table public.session_participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  user_id text not null default auth.uid() references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (session_id, user_id)
);

alter table public.session_participants enable row level security;

create policy "session_participants_select_auth" on public.session_participants for select
  to authenticated using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.sessions s
      join public.groups g on g.id = s.group_id
      where s.id = session_participants.session_id
        and (g.is_public = true or g.id in (select private.my_group_ids()))
    )
  );
create policy "session_participants_insert_self" on public.session_participants for insert
  to authenticated with check (user_id = (select auth.uid()));
create policy "session_participants_delete_self" on public.session_participants for delete
  to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.session_participants to authenticated;
