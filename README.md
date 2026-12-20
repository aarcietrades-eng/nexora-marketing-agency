# NEXORA Marketing Agency

A premium, responsive agency website and private team workspace for NEXORA Marketing Agency.

## Included
- Public marketing website with CSS 3D hero artwork.
- Secure Supabase Auth team sign-in with an active team-membership check.
- Private team studio with enquiry inbox and creative request workflow.
- Public contact form writes to the protected `website_inquiries` table.
- Private `agency-assets` Storage bucket for authenticated uploads.
- Supabase Edge Function for authenticated AI ad copy and production-brief generation.

## Important capability boundaries
- Text-to-ad concept generation is available when `GROQ_API_KEY` is configured.
- Image-to-ad currently stores the uploaded image privately and creates a written creative direction; visual analysis/rendering requires a connected vision/media model.
- Video-to-video currently creates a detailed editing/variation brief; it does not render or transform a video.
- Never expose Supabase service-role keys or provider API keys in browser code.

## Configuration
The public Supabase URL and publishable key are in `supabase-client.js`. Publishable keys are intended for browser use; row-level security remains mandatory.

Set `GROQ_API_KEY` as a Supabase Edge Function secret. The default text model is `openai/gpt-oss-20b`; optionally set `GROQ_TEXT_MODEL` to another model available to your Groq account. Do not commit secrets.

## Routes
- `/` — public agency website.
- `/team-login.html` — authorised team sign-in.
- `/studio.html` — private workspace (requires a valid session and active team profile).

## Deployment
Cloudflare Pages is connected to the GitHub `main` branch and deploys the repository root without a build step.

## Security
All internal workspace tables use RLS and require active team membership. The creative Edge Function independently validates the Supabase user and active team profile. Uploaded assets remain in the private `agency-assets` bucket.
