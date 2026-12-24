-- Adds lightweight presence & typing state for YAP group lounges and 1-on-1 DMs
-- (replaces Supabase Realtime presence/broadcast on AWS Amplify Gen 3).

create table public.chat_activity (
  room_key text not null,
  user_id text not null default auth.uid() references public.profiles(id) on delete cascade,
  display_name text not null default 'Member',
  typing_until timestamptz,
  last_seen_at timestamptz not null default now(),
  primary key (room_key, user_id)
);

create index chat_activity_room_seen_idx on public.chat_activity (room_key, last_seen_at);

alter table public.chat_activity enable row level security;

create policy "chat_activity_select_authenticated" on public.chat_activity for select
  to authenticated using (true);

create policy "chat_activity_insert_own" on public.chat_activity for insert
  to authenticated with check (user_id = (select auth.uid()));

create policy "chat_activity_update_own" on public.chat_activity for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "chat_activity_delete_own" on public.chat_activity for delete
  to authenticated using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.chat_activity to authenticated;
