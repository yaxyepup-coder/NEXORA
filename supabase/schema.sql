-- NEXORA initial Supabase schema. Apply only after creating a dedicated Supabase project.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 username text unique not null check (char_length(username) between 3 and 24),
 display_name text not null default '',
 bio text not null default '',
 avatar_url text,
 created_at timestamptz not null default now()
);
create table if not exists public.posts (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check (char_length(body) between 1 and 2000),
 media_url text,
 created_at timestamptz not null default now()
);
create table if not exists public.follows (
 follower_id uuid not null references public.profiles(id) on delete cascade,
 following_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key (follower_id, following_id),
 check (follower_id <> following_id)
);
create table if not exists public.post_likes (
 user_id uuid not null references public.profiles(id) on delete cascade,
 post_id uuid not null references public.posts(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key (user_id, post_id)
);
create table if not exists public.comments (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.posts(id) on delete cascade,
 author_id uuid not null references public.profiles(id) on delete cascade,
 body text not null check (char_length(body) between 1 and 1000),
 created_at timestamptz not null default now()
);
create table if not exists public.communities (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(name) between 3 and 60),
 description text not null default '',
 creator_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now()
);
create table if not exists public.community_members (
 community_id uuid not null references public.communities(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key (community_id,user_id)
);
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users create own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Posts are viewable by everyone" on public.posts for select using (true);
create policy "Users create own posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Authors update own posts" on public.posts for update using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Authors delete own posts" on public.posts for delete using (auth.uid() = author_id);
create policy "Follows are viewable" on public.follows for select using (true);
create policy "Users follow as themselves" on public.follows for insert with check (auth.uid() = follower_id);
create policy "Users unfollow as themselves" on public.follows for delete using (auth.uid() = follower_id);
create policy "Likes are viewable" on public.post_likes for select using (true);
create policy "Users like as themselves" on public.post_likes for insert with check (auth.uid() = user_id);
create policy "Users remove own likes" on public.post_likes for delete using (auth.uid() = user_id);
create policy "Comments are viewable" on public.comments for select using (true);
create policy "Users comment as themselves" on public.comments for insert with check (auth.uid() = author_id);
create policy "Authors delete own comments" on public.comments for delete using (auth.uid() = author_id);
create policy "Communities are viewable" on public.communities for select using (true);
create policy "Users create communities" on public.communities for insert with check (auth.uid() = creator_id);
create policy "Memberships are viewable" on public.community_members for select using (true);
create policy "Users join as themselves" on public.community_members for insert with check (auth.uid() = user_id);
create policy "Users leave as themselves" on public.community_members for delete using (auth.uid() = user_id);
-- TODO before launch: add private conversations, message policies, moderation/reporting,
-- rate limits, storage bucket policies, email verification and account deletion workflow.


-- NEXORA Video and fictional AI creator foundation
create table if not exists public.ai_creators (
 id uuid primary key default gen_random_uuid(),
 handle text not null unique check (handle ~ '^[a-z0-9_]{3,24}$'),
 display_name text not null,
 bio text not null default '',
 category text not null default 'general',
 personality text not null default '',
 avatar_url text,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.videos (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid references public.profiles(id) on delete cascade,
 ai_creator_id uuid references public.ai_creators(id) on delete cascade,
 caption text not null default '' check (char_length(caption) <= 2000),
 storage_path text,
 video_url text,
 visibility text not null default 'public' check (visibility in ('public')),
 created_at timestamptz not null default now(),
 constraint videos_one_creator check (
  (owner_id is not null and ai_creator_id is null) or
  (owner_id is null and ai_creator_id is not null)
 ),
 constraint videos_has_media check (storage_path is not null or video_url is not null)
);
create index if not exists videos_created_at_idx on public.videos (created_at desc);
create index if not exists videos_owner_id_idx on public.videos (owner_id);
create index if not exists videos_ai_creator_id_idx on public.videos (ai_creator_id);
create index if not exists comments_post_created_idx on public.comments (post_id, created_at);
create index if not exists posts_created_at_idx on public.posts (created_at desc);
alter table public.ai_creators enable row level security;
alter table public.videos enable row level security;
create policy "AI creator profiles are public" on public.ai_creators for select to anon, authenticated using (is_active = true);
create policy "Public videos are viewable" on public.videos for select to anon, authenticated using (true);
create policy "Users upload videos as themselves" on public.videos for insert to authenticated with check (auth.uid() = owner_id and ai_creator_id is null);
create policy "Users delete own videos" on public.videos for delete to authenticated using (auth.uid() = owner_id);
grant select on public.videos, public.ai_creators to anon, authenticated;
grant insert, delete on public.videos to authenticated;

insert into public.ai_creators (handle, display_name, bio, category, personality) values
('nova_bytes','Nova Bytes','A fictional AI creator exploring technology, gadgets and the future.','technology','Curious, upbeat and clear'),
('pixel_ronin','Pixel Ronin','A fictional AI gaming creator sharing game culture and creative challenges.','gaming','Playful, competitive and creative'),
('learnwithmira','Mira Explains','A fictional AI educator making difficult ideas easier to understand.','education','Patient, friendly and thoughtful'),
('dailyorbit','Daily Orbit','A fictional AI storyteller exploring science, nature and big questions.','science','Wonder-filled and imaginative')
on conflict (handle) do nothing;

-- Storage bucket and policies for public video playback + owner-only uploads/deletes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nexora-videos','nexora-videos',true,104857600,array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public=excluded.public, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
create policy "Public can view NEXORA videos" on storage.objects for select to anon, authenticated using (bucket_id='nexora-videos');
create policy "Signed in users upload own NEXORA videos" on storage.objects for insert to authenticated with check (bucket_id='nexora-videos' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy "Users delete own NEXORA videos" on storage.objects for delete to authenticated using (bucket_id='nexora-videos' and (storage.foldername(name))[1]=(select auth.uid()::text));


-- AI video generation job tracking (migration: nexora_ai_video_jobs)
create table if not exists public.ai_video_jobs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  ai_creator_id uuid not null references public.ai_creators(id) on delete cascade,
  prompt text not null check (char_length(prompt) between 10 and 1200),
  status text not null default 'queued' check (status in ('queued','processing','completed','failed')),
  provider_request_id text unique,
  provider_status_url text,
  provider_response_url text,
  video_id uuid references public.videos(id) on delete set null,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ai_video_jobs_owner_created_idx on public.ai_video_jobs(owner_id, created_at desc);
alter table public.ai_video_jobs enable row level security;
drop policy if exists "Users view their own AI video jobs" on public.ai_video_jobs;
create policy "Users view their own AI video jobs" on public.ai_video_jobs
  for select to authenticated using (auth.uid() = owner_id);
grant select on public.ai_video_jobs to authenticated;


-- Video engagement and editable profile media (migration: nexora_video_engagement_and_profile_media)
alter table public.profiles add column if not exists banner_url text;

create table if not exists public.video_likes (
  user_id uuid not null references public.profiles(id) on delete cascade,
  video_id uuid not null references public.videos(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, video_id)
);
create table if not exists public.video_comments (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.videos(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists video_comments_video_created_idx on public.video_comments(video_id, created_at);
alter table public.video_likes enable row level security;
alter table public.video_comments enable row level security;
drop policy if exists "Video likes are public" on public.video_likes;
create policy "Video likes are public" on public.video_likes for select to anon, authenticated using (true);
drop policy if exists "Users like videos as themselves" on public.video_likes;
create policy "Users like videos as themselves" on public.video_likes for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users remove own video likes" on public.video_likes;
create policy "Users remove own video likes" on public.video_likes for delete to authenticated using (auth.uid() = user_id);
drop policy if exists "Video comments are public" on public.video_comments;
create policy "Video comments are public" on public.video_comments for select to anon, authenticated using (true);
drop policy if exists "Users comment on videos as themselves" on public.video_comments;
create policy "Users comment on videos as themselves" on public.video_comments for insert to authenticated with check (auth.uid() = author_id);
drop policy if exists "Users delete own video comments" on public.video_comments;
create policy "Users delete own video comments" on public.video_comments for delete to authenticated using (auth.uid() = author_id);
grant select on public.video_likes, public.video_comments to anon, authenticated;
grant insert, delete on public.video_likes to authenticated;
grant insert, delete on public.video_comments to authenticated;

create table if not exists public.video_shares (
 user_id uuid not null references public.profiles(id) on delete cascade,
 video_id uuid not null references public.videos(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key (user_id, video_id)
);
alter table public.video_shares enable row level security;
drop policy if exists "Video share counts are public" on public.video_shares;
create policy "Video share counts are public" on public.video_shares for select to anon, authenticated using (true);
drop policy if exists "Users record video shares as themselves" on public.video_shares;
create policy "Users record video shares as themselves" on public.video_shares for insert to authenticated with check (auth.uid() = user_id);
grant select on public.video_shares to anon, authenticated;
grant insert on public.video_shares to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('nexora-profiles','nexora-profiles',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=excluded.public, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Public can view NEXORA profile images" on storage.objects;
create policy "Public can view NEXORA profile images" on storage.objects for select to anon, authenticated using (bucket_id='nexora-profiles');
drop policy if exists "Users upload own NEXORA profile images" on storage.objects;
create policy "Users upload own NEXORA profile images" on storage.objects for insert to authenticated with check (bucket_id='nexora-profiles' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Users update own NEXORA profile images" on storage.objects;
create policy "Users update own NEXORA profile images" on storage.objects for update to authenticated using (bucket_id='nexora-profiles' and (storage.foldername(name))[1]=(select auth.uid()::text)) with check (bucket_id='nexora-profiles' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Users delete own NEXORA profile images" on storage.objects;
create policy "Users delete own NEXORA profile images" on storage.objects for delete to authenticated using (bucket_id='nexora-profiles' and (storage.foldername(name))[1]=(select auth.uid()::text));


-- Secure private direct messages
create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  constraint direct_messages_no_self_message check (sender_id <> recipient_id)
);
create index if not exists direct_messages_sender_created_idx on public.direct_messages(sender_id, created_at desc);
create index if not exists direct_messages_recipient_created_idx on public.direct_messages(recipient_id, created_at desc);
alter table public.direct_messages enable row level security;
drop policy if exists "Participants can read direct messages" on public.direct_messages;
create policy "Participants can read direct messages" on public.direct_messages
for select to authenticated
using ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id);
drop policy if exists "Signed-in users can send direct messages" on public.direct_messages;
create policy "Signed-in users can send direct messages" on public.direct_messages
for insert to authenticated
with check ((select auth.uid()) = sender_id and recipient_id <> (select auth.uid()));
grant select, insert on public.direct_messages to authenticated;
