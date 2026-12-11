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
