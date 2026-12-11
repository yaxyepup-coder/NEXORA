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
- PWA manifest and service-worker paths configured for the GitHub Pages `/NEXORA/` subdirectory.

## Important honest status
This is an actively developed foundation, not a fully launched social network. Video uploads and global text posts/comments/likes are implemented in the client and database, but must still be exercised with real accounts and devices. The AI creator directory exists, but **AI-generated video production and automatic scheduled publishing are not connected**; those require a server-side integration with a video-generation provider and protected credentials. Messaging, real notifications, community membership sync, creator analytics, reporting/moderation, rate limiting, account deletion, and production observability are not yet complete. Do not label these as working until implemented and tested.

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
2. Connect an approved AI video-generation provider through a Supabase Edge Function; store provider credentials only as server-side secrets.
3. Add scheduled AI publishing, video processing/transcoding, quotas and moderation.
4. Complete messages, notifications, communities, reports, admin tools, privacy controls and account deletion.
5. Run security/performance reviews and test with real users before public launch.

## Design principles
Fast on mobile, readable, accessible reduced-motion support, clear navigation, and progressive enhancement. Animation must never block core tasks.
