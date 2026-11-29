# Nexora Marketing Agency Website

Official website for Nexora — AI-powered marketing agency. **Intelligence. Creativity. Growth.**

## Phase 1 website
- Responsive premium dark homepage
- Black / electric blue / silver brand styling
- Hero, capability strip, six service cards, agency advantages and process
- Three portfolio concept visuals clearly identified as concepts
- Industries served, CTA, contact form layout and footer
- Mobile navigation and reduced-motion support
- Basic SEO and Open Graph metadata

## Run
No build tool or package installation required. Open `index.html` in a browser, or use any local static web server.


## Contact form setup
The contact form currently validates input but sending is disabled until Nexora has a verified contact email. Set `NEXORA_CONTACT_EMAIL` in `script.js` to that verified email to enable mailto-based submission. This is not a server-side form yet.


## Honesty
Portfolio tiles are illustrative concepts, not client work. Do not add invented testimonials, clients, awards, or performance results.


## Files
- `index.html` — homepage content and structure
- `styles.css` — responsive styling
- `script.js` — navigation and form interaction
- `docs/NEXORA_WEBSITE_BLUEPRINT.txt` — full website blueprint/specification

## Internal team workspace
- `/login` is the private email/password sign-in page; no public registration UI is provided.
- `/dashboard` is the protected internal workspace and website inquiry inbox.
- Team access is checked against `public.team_members`; only active owner, admin, and staff profiles can enter.
- Staff can read inquiries. Owners and admins can update inquiry statuses under existing database RLS policies.
- Configure Supabase Auth to disable public sign-ups and set the production site URL before provisioning team accounts.
- Provision the initial owner securely in Supabase Auth and activate the matching `team_members` row; credentials are never stored in this repository.
