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
