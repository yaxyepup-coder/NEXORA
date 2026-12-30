# NEXORA

**Your world. In motion.** A mobile-first global social platform foundation with a premium emerald visual system.

## Implemented foundation
- Responsive PWA shell and GitHub Pages deployment.
- Supabase email/password authentication using a browser-safe publishable key.
- Email confirmation redirect to the deployed NEXORA path and resend-confirmation action.
- Global text posts stored in Supabase and loaded from the shared feed.
- Global comments and likes stored in Supabase with row-level security.
- Public video feed and authenticated video uploads to the `nexora-videos` bucket (MP4, WebM, MOV; 100 MB limit).
- Public, clearly labelled fictional AI creator channel profiles (technology, gaming, education and science).
- NEXORA News newsroom with a worldwide RSS feed collector, source-attributed article cards, publisher-supplied descriptions and images, topic filters, and a scheduled ten-minute refresh via Supabase Cron.
- AI Creator Studio UI and a deployed, JWT-protected Supabase Edge Function for queued video generation, status polling, storage, and automatic publication to the public video feed when configured.
- PWA manifest and service-worker paths configured for the GitHub Pages `/NEXORA/` subdirectory.

## Important honest status
This is an actively developed foundation, not a fully launched social network. Video uploads and global text posts/comments/likes are implemented in the client and database, but must still be exercised with real accounts and devices. The AI creator directory and generation workflow are implemented, but **video generation is not enabled until an adult-managed provider key is configured as the Supabase Edge Function secret `FAL_KEY`**. The default endpoint is `fal-ai/veo3.1/lite`; an optional `FAL_VIDEO_ENDPOINT` secret can override it. Provider generation is pay-per-use, so do not add billing or credentials without a responsible adult. Once configured, a signed-in user can request a clip for a fictional AI creator; the Edge Function queues it, stores the completed MP4 in Supabase Storage, and publishes it to the public video feed. This flow still needs a real provider-backed end-to-end test. AI-generated original news writing is not yet connected; the current newsroom curates publisher headlines and descriptions and links to original reports. Its RSS collection runs every ten minutes. Automatic scheduled AI video publishing is not implemented. Messaging, real notifications, community membership sync, creator analytics, reporting/moderation, rate limiting, account deletion, and production observability are not yet complete. Do not label these as working until implemented and tested.

## Supabase project
- Project ref: `evydjprfnnsfqpkrccup`
- Region: `eu-west-1`
- Frontend uses only the publishable key. Never place a Supabase secret/service-role key in this repository or browser code.
- Public video objects are readable by anyone; uploads and deletion are restricted to authenticated owners by storage RLS.

## Deploy
GitHub Actions publishes the static app to GitHub Pages. The expected URL is:
`https://yaxyepup-coder.github.io/NEXORA/`

## Run locally
Serve the repository root with any static web server. The project is plain HTML/CSS/JS and does not require a build step.

## Next production milestones
1. Test signup, confirmation, login, text posting, comments, likes and video upload from two separate accounts/devices.
2. Have a responsible adult configure the video provider key as a Supabase Edge Function secret, then test generation, storage, and public playback end to end.
3. Add scheduled AI publishing, video processing/transcoding, quotas and moderation.
4. Complete messages, notifications, communities, reports, admin tools, privacy controls and account deletion.
5. Run security/performance reviews and test with real users before public launch.

## Design principles
Fast on mobile, readable, accessible reduced-motion support, clear navigation, and progressive enhancement. Animation must never block core tasks.


## Final profile and install persistence update (Dec 30, 2026)

- Supabase Auth is explicitly configured to persist the existing browser session and refresh it automatically. Installing NEXORA from the same browser/origin should continue using the same signed-in account; installing on a different browser/device still requires signing in.
- Added a Profile Hub for display name, bio, theme, accent, profile link, pinned video, profile preview/share tools, profile-card download, account-data export, and post drafts.
- Added account-synced app preferences: compact feed, reduced motion, video autoplay, and data saver.
- Added `final-upgrade.js` to the PWA shell cache and bumped the service-worker cache version.
- **Required database migration:** apply `supabase/migrations/202612300001_profile_persistence.sql` to the NEXORA Supabase project before using the new cloud-saved profile settings. This migration adds only profile columns and preserves existing profile rows.
- The NEXORA Supabase project was reported as inactive during this update. Reactivate it in Supabase before applying the migration; the app cannot sync profile data while its backend is paused.
