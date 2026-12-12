create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('follow','post_like','post_comment','video_like','video_comment','message')),
  post_id uuid references public.posts(id) on delete cascade,
  video_id uuid references public.videos(id) on delete cascade,
  message_id uuid references public.direct_messages(id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint notifications_not_self check (recipient_id <> actor_id)
);

create index if not exists notifications_recipient_created_idx
  on public.notifications (recipient_id, created_at desc);
create index if not exists notifications_unread_idx
  on public.notifications (recipient_id, created_at desc)
  where read_at is null;

alter table public.notifications enable row level security;
grant select, update on public.notifications to authenticated;
revoke insert, delete on public.notifications from anon, authenticated;

drop policy if exists "Users read their own notifications" on public.notifications;
create policy "Users read their own notifications"
  on public.notifications for select to authenticated
  using ((select auth.uid()) = recipient_id);

drop policy if exists "Users mark their own notifications read" on public.notifications;
create policy "Users mark their own notifications read"
  on public.notifications for update to authenticated
  using ((select auth.uid()) = recipient_id)
  with check ((select auth.uid()) = recipient_id);

create or replace function private.notify_social_event()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor uuid;
  v_recipient uuid;
  v_type text;
  v_post uuid := null;
  v_video uuid := null;
  v_message uuid := null;
begin
  if tg_table_name = 'follows' then
    v_actor := new.follower_id;
    v_recipient := new.following_id;
    v_type := 'follow';
  elsif tg_table_name = 'post_likes' then
    v_actor := new.user_id;
    v_post := new.post_id;
    v_type := 'post_like';
    select author_id into v_recipient from public.posts where id = new.post_id;
  elsif tg_table_name = 'comments' then
    v_actor := new.author_id;
    v_post := new.post_id;
    v_type := 'post_comment';
    select author_id into v_recipient from public.posts where id = new.post_id;
  elsif tg_table_name = 'video_likes' then
    v_actor := new.user_id;
    v_video := new.video_id;
    v_type := 'video_like';
    select owner_id into v_recipient from public.videos where id = new.video_id;
  elsif tg_table_name = 'video_comments' then
    v_actor := new.author_id;
    v_video := new.video_id;
    v_type := 'video_comment';
    select owner_id into v_recipient from public.videos where id = new.video_id;
  elsif tg_table_name = 'direct_messages' then
    v_actor := new.sender_id;
    v_recipient := new.recipient_id;
    v_message := new.id;
    v_type := 'message';
  else
    return new;
  end if;

  if v_actor is not null and v_recipient is not null and v_actor <> v_recipient then
    insert into public.notifications (recipient_id, actor_id, type, post_id, video_id, message_id)
    values (v_recipient, v_actor, v_type, v_post, v_video, v_message);
  end if;
  return new;
end;
$$;

revoke all on function private.notify_social_event() from public, anon, authenticated;

drop trigger if exists notify_follow_insert on public.follows;
create trigger notify_follow_insert after insert on public.follows
for each row execute function private.notify_social_event();

drop trigger if exists notify_post_like_insert on public.post_likes;
create trigger notify_post_like_insert after insert on public.post_likes
for each row execute function private.notify_social_event();

drop trigger if exists notify_post_comment_insert on public.comments;
create trigger notify_post_comment_insert after insert on public.comments
for each row execute function private.notify_social_event();

drop trigger if exists notify_video_like_insert on public.video_likes;
create trigger notify_video_like_insert after insert on public.video_likes
for each row execute function private.notify_social_event();

drop trigger if exists notify_video_comment_insert on public.video_comments;
create trigger notify_video_comment_insert after insert on public.video_comments
for each row execute function private.notify_social_event();

drop trigger if exists notify_direct_message_insert on public.direct_messages;
create trigger notify_direct_message_insert after insert on public.direct_messages
for each row execute function private.notify_social_event();

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'notifications'
     ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
