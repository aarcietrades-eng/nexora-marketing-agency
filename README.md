# NEXORA Marketing Agency

A premium, responsive agency website concept for NEXORA Marketing Agency.

## Included
- Public agency landing page with responsive layouts and CSS 3D hero artwork.
- Services for paid advertising, short-form video/reels and creative production.
- AI Studio entry points for text-to-ad, image-to-ad and video-to-video workflows.
- Team access screen placeholder.
- Contact enquiry form interface.

## Project status
This repository now contains the Marketing Agency frontend, replacing the unrelated NEXORA Gold Scalper site that was previously committed here.

**Important:** The team login, AI generation modes and contact submission are frontend interfaces only. They are not connected to authentication, an AI generation provider, storage, or an enquiry database yet. Do not use the placeholder login for real accounts or claim that AI media generation is operational.

## Files
- `index.html` — public agency website.
- `styles.css` — responsive design system and CSS 3D effects.
- `app.js` — navigation, visual interaction and form placeholder behavior.
- `team-login.html` — team sign-in placeholder.

## Local preview
Serve the repository root with any static web server. No package installation or build step is required for this frontend.

## Deployment
Configure Cloudflare Pages to deploy the repository root with no build command and output directory `/`. If using a Worker with static assets, bind the asset directory and ensure the Worker serves the asset response unchanged, preserving the original `Content-Type` and `Content-Encoding` headers.

## Next implementation steps
1. Connect Supabase Auth with an allow-listed team membership table and row-level security.
2. Add protected server-side endpoints for text/image/video creative generation.
3. Add private object storage for uploaded source assets and generated outputs.
4. Persist enquiries securely and configure email notifications.
5. Add environment secrets only through the hosting provider; never commit credentials.
