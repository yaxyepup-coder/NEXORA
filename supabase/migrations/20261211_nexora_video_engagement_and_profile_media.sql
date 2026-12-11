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
