-- NEXORA final profile persistence fields.
-- Safe additive migration: existing account/profile rows are preserved.
alter table public.profiles
  add column if not exists profile_theme text not null default 'emerald',
  add column if not exists accent_color text not null default '#0b9b68',
  add column if not exists profile_link text,
  add column if not exists pinned_video_id uuid references public.videos(id) on delete set null,
  add column if not exists profile_settings jsonb not null default '{}'::jsonb;

alter table public.profiles
  drop constraint if exists profiles_profile_theme_check,
  add constraint profiles_profile_theme_check
    check (profile_theme in ('emerald','ocean','violet','sunset')),
  drop constraint if exists profiles_accent_color_check,
  add constraint profiles_accent_color_check
    check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  drop constraint if exists profiles_profile_link_length_check,
  add constraint profiles_profile_link_length_check
    check (profile_link is null or char_length(profile_link) <= 300),
  drop constraint if exists profiles_profile_settings_object_check,
  add constraint profiles_profile_settings_object_check
    check (jsonb_typeof(profile_settings) = 'object');

create index if not exists profiles_pinned_video_idx
  on public.profiles (pinned_video_id)
  where pinned_video_id is not null;
