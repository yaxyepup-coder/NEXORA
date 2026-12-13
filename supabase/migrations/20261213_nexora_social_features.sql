-- NEXORA feature expansion: 24-hour stories, voice-note storage, live moderation and profile themes.
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  media_path text not null,
  media_type text not null check (media_type in ('image','video')),
  caption text not null default '' check (char_length(caption) <= 240),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);
create index if not exists stories_expires_created_idx on public.stories(expires_at desc, created_at desc);
alter table public.stories enable row level security;
drop policy if exists "Active stories are public" on public.stories;
create policy "Active stories are public" on public.stories for select to anon, authenticated using (expires_at > now());
drop policy if exists "Users publish own stories" on public.stories;
create policy "Users publish own stories" on public.stories for insert to authenticated with check (user_id = (select auth.uid()) and expires_at > now() and expires_at <= now() + interval '25 hours');
drop policy if exists "Users delete own stories" on public.stories;
create policy "Users delete own stories" on public.stories for delete to authenticated using (user_id = (select auth.uid()));
grant select on public.stories to anon, authenticated;
grant insert, delete on public.stories to authenticated;

alter table public.profiles add column if not exists accent_color text not null default '#0b9b68';
alter table public.profiles add column if not exists profile_theme text not null default 'emerald';
alter table public.profiles add column if not exists profile_link text not null default '';
alter table public.profiles add column if not exists pinned_video_id uuid references public.videos(id) on delete set null;
alter table public.profiles drop constraint if exists profiles_accent_color_check;
alter table public.profiles add constraint profiles_accent_color_check check (accent_color ~ '^#[0-9A-Fa-f]{6}$');
alter table public.profiles drop constraint if exists profiles_theme_check;
alter table public.profiles add constraint profiles_theme_check check (profile_theme in ('emerald','ocean','violet','sunset'));

create table if not exists public.live_moderators (
  session_id uuid not null references public.live_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  assigned_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(session_id,user_id)
);
alter table public.live_moderators enable row level security;
drop policy if exists "Hosts and moderators can view live moderators" on public.live_moderators;
create policy "Hosts and moderators can view live moderators" on public.live_moderators for select to authenticated
using (user_id = (select auth.uid()) or exists (select 1 from public.live_sessions s where s.id=session_id and s.host_id=(select auth.uid())));
drop policy if exists "Hosts assign live moderators" on public.live_moderators;
create policy "Hosts assign live moderators" on public.live_moderators for insert to authenticated
with check (assigned_by=(select auth.uid()) and exists (select 1 from public.live_sessions s where s.id=session_id and s.host_id=(select auth.uid())) and user_id <> (select auth.uid()));
drop policy if exists "Hosts remove live moderators" on public.live_moderators;
create policy "Hosts remove live moderators" on public.live_moderators for delete to authenticated
using (exists (select 1 from public.live_sessions s where s.id=session_id and s.host_id=(select auth.uid())));
grant select, insert, delete on public.live_moderators to authenticated;

create table if not exists public.live_chat_mutes (
  session_id uuid not null references public.live_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  muted_until timestamptz not null,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(session_id,user_id)
);
alter table public.live_chat_mutes enable row level security;
drop policy if exists "Users and live staff can view chat mutes" on public.live_chat_mutes;
create policy "Users and live staff can view chat mutes" on public.live_chat_mutes for select to authenticated
using (user_id=(select auth.uid()) or exists (select 1 from public.live_sessions s where s.id=session_id and s.host_id=(select auth.uid())) or exists (select 1 from public.live_moderators m where m.session_id=live_chat_mutes.session_id and m.user_id=(select auth.uid())));
drop policy if exists "Live staff can mute chat users" on public.live_chat_mutes;
create policy "Live staff can mute chat users" on public.live_chat_mutes for insert to authenticated
with check (created_by=(select auth.uid()) and muted_until > now() and muted_until <= now()+interval '1 hour' and (exists (select 1 from public.live_sessions s where s.id=session_id and s.host_id=(select auth.uid())) or exists (select 1 from public.live_moderators m where m.session_id=live_chat_mutes.session_id and m.user_id=(select auth.uid()))));
drop policy if exists "Live staff can remove chat mutes" on public.live_chat_mutes;
create policy "Live staff can remove chat mutes" on public.live_chat_mutes for delete to authenticated
using (exists (select 1 from public.live_sessions s where s.id=session_id and s.host_id=(select auth.uid())) or exists (select 1 from public.live_moderators m where m.session_id=live_chat_mutes.session_id and m.user_id=(select auth.uid())));
grant select, insert, delete on public.live_chat_mutes to authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('nexora-stories','nexora-stories',true,31457280,array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict (id) do update set public=true,file_size_limit=31457280,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Public can view NEXORA stories" on storage.objects;
create policy "Public can view NEXORA stories" on storage.objects for select to anon,authenticated using (bucket_id='nexora-stories');
drop policy if exists "Users upload own NEXORA stories" on storage.objects;
create policy "Users upload own NEXORA stories" on storage.objects for insert to authenticated with check (bucket_id='nexora-stories' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Users delete own NEXORA stories" on storage.objects;
create policy "Users delete own NEXORA stories" on storage.objects for delete to authenticated using (bucket_id='nexora-stories' and (storage.foldername(name))[1]=(select auth.uid()::text));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('nexora-voice-notes','nexora-voice-notes',false,10485760,array['audio/webm','audio/ogg','audio/mp4','audio/mpeg'])
on conflict (id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Participants can upload NEXORA voice notes" on storage.objects;
create policy "Participants can upload NEXORA voice notes" on storage.objects for insert to authenticated
with check (bucket_id='nexora-voice-notes' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Participants can listen to NEXORA voice notes" on storage.objects;
create policy "Participants can listen to NEXORA voice notes" on storage.objects for select to authenticated
using (bucket_id='nexora-voice-notes' and ((storage.foldername(name))[1]=(select auth.uid()::text) or (storage.foldername(name))[2]=(select auth.uid()::text)));
drop policy if exists "Senders can delete own NEXORA voice notes" on storage.objects;
create policy "Senders can delete own NEXORA voice notes" on storage.objects for delete to authenticated
using (bucket_id='nexora-voice-notes' and (storage.foldername(name))[1]=(select auth.uid()::text));
