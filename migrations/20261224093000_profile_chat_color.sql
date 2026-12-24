-- Adds per-user custom chat bubble color to public.profiles
alter table public.profiles
  add column if not exists chat_color text;
