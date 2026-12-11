# NEXORA

**Your world. In motion.** A mobile-first social platform foundation with a premium emerald visual system.

## Current repository contents
- Animated responsive web shell with home, explore, communities, messages, notifications and profile screens.
- Working local interactions for navigation, post composition, likes, and follow/join controls.
- Installable PWA manifest and service-worker shell cache.
- Initial Supabase SQL schema with row-level security for profiles, posts, follows, likes, comments and communities.

## Important status
The current interface is a frontend foundation. Local post/like/follow interactions are not globally synced. Authentication, real-time messaging, media uploads, notifications, moderation and production storage are not active yet. Do not describe this as a launched social network until those services are configured and tested.

## Run locally
Serve the repository root with any static web server, or deploy it to a static host. For example, with Node installed:
```bash
npx serve .
```
The site is plain HTML/CSS/JS at this stage, so no build step is required.

## Supabase setup (next milestone)
1. Create a separate Supabase project for NEXORA. Keep other projects untouched.
2. In Supabase SQL Editor, review and run `supabase/schema.sql`.
3. Configure Auth providers and redirect URLs.
4. Create private storage buckets and restrictive storage policies before enabling uploads.
5. Add a frontend client using the project's public URL and anon key. Never put a service-role key in browser code.
6. Implement and test signup/login, profile provisioning, feed queries and realtime messages before calling them live.

## Design principles
Fast on mobile, readable, accessible reduced-motion support, clear navigation, and progressive enhancement. Animation should never block core tasks.
