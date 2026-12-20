# NEXORA Marketing Agency

A premium, responsive agency website and private team workspace for NEXORA Marketing Agency.

## Included
- Public marketing website with CSS 3D hero artwork.
- Secure Supabase Auth team sign-in with an active team-membership check.
- Private team studio with enquiry inbox and creative request workflow.
- Public contact form writes to the protected `website_inquiries` table.
- Private `agency-assets` Storage bucket for authenticated uploads.
- Dedicated Cloudflare Worker (`nexora-ai-studio`) using the Workers AI binding.

## AI studio capabilities
- **Text-to-ad:** generates campaign concepts, hooks, ad copy, scripts, captions and variations using `@cf/openai/gpt-oss-20b`.
- **Image-to-ad:** securely retrieves the signed-in team member's private source image, analyses it with `@cf/meta/llama-3.2-11b-vision-instruct`, then creates a new 1024px campaign concept image with `@cf/black-forest-labs/flux-2-klein-9b`. The generated visual is based on the analysis and may not reproduce the exact source product pixel-for-pixel; review it before publishing. Generated images are uploaded to private storage.
- **Video-to-video:** currently creates an editor-ready transformation brief only. The available Workers AI catalogue did not return a text-to-video model, so this Worker does not claim to render or transform video.

Workers AI has a documented free allocation of 10,000 Neurons per day. On the Free plan, requests stop after that daily allocation; on the Paid plan, usage above the allocation is billed at Cloudflare's published rate. Check the dashboard for current usage and pricing before high-volume generation.

## Architecture and security
- The public site remains on Cloudflare Pages.
- AI inference runs in the separate `nexora-ai-studio` Cloudflare Worker through its `AI` binding.
- The Worker validates the Supabase access token and active `team_members` record before inference.
- Private source images are accessed through short-lived signed URLs and are not made public.
- Generated images are uploaded into the private `agency-assets` bucket under the authenticated team member's folder.
- The Supabase URL and publishable key are public client identifiers, not service-role credentials. Never expose a Supabase service-role key.
- Worker observability logs and traces are enabled.

## Routes
- `/` — public agency website.
- `/team-login.html` — authorised team sign-in.
- `/studio.html` — private workspace (requires a valid session and active team profile).

## Deployment
Cloudflare Pages is connected to the GitHub `main` branch and deploys the repository root without a build step. The AI endpoint is `https://nexora-ai-studio.aarcietrades.workers.dev`.

## Security
Internal workspace tables use RLS and require active team membership. The Cloudflare AI Worker independently validates the Supabase user and active team profile. Uploaded assets remain in the private `agency-assets` bucket.
