# Savora demo app

Next.js (App Router, TypeScript) with Cloudinary images. Deploys to Vercel.

## Run it
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Cloudinary cloud name and API URL.
3. The images are already in Cloudinary as IMG-01 to IMG-27. `src/lib/images.ts` maps each to its size. (`scripts/upload-images.mjs` is only needed if you re-upload under named IDs.)
4. `npm run dev` and open http://localhost:3000

Without a cloud name set, images load from `public/dev-images/IMG-NN.jpg`, so you can preview before uploading.

## Deploy
Push to GitHub, import the repo in Vercel, and add `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` in the project's environment variables.

## Database and staff logins
1. Run `supabase/migrations/001_init.sql`, `002_admin.sql` and `003_draws.sql` and `004_events_dashboard.sql` and `006_campaign_content.sql`, then `007_grants.sql` (skip 005 unless you want demo data; run it before 006), in that order, in the Supabase SQL editor. Optionally run `005_demo_data.sql` for fictional entries and visits so the dashboard has shape (the file says how to remove them).
2. Before running 002, create three users under Authentication > Users (tick "Auto confirm user"): admin@savora-demo.test, moderator@savora-demo.test and viewer@savora-demo.test, or edit the emails in 002 to match yours.
3. Roles: admin (everything, including the audit log), moderator (review entries), viewer (read only, personal data masked).

## Template preview
Campaigns > New campaign (or any campaign) shows a live preview of the public pages at phone, tablet and desktop widths, using the same components as the site. It reflects unsaved edits. The preview route (`/admin/preview`) is for admins only and records no visits.

## Where the design lives
- `src/app/globals.css`: shared tokens, buttons and form fields
- `src/styles/campaign.css`: public pages
- `src/styles/admin.css`: staff pages
- `src/data/ui.ts`: interface wording in English and French (campaign copy stays in `src/data/content.ts`)

## Analytics and privacy
Visits are counted without cookies: each browser tab session gets a random id, and no IP address or personal data is stored with page views. Rules on analytics consent differ by country, so check them before a real launch.

## Campaigns without code
Run `006_campaign_content.sql` as well. Then, as an admin, open Campaigns > Create from template to launch a new campaign: choose Cook & Win or Buy & Win, set the name, web address, language (English or French), last day, look and hero photo. It starts as a draft that only staff can see. Edit any copy, then set the status to Live. Buy & Win campaigns get 60 pack codes automatically.

## Supabase keys
This project uses the new keys, not the legacy `anon` and `service_role` keys (deprecated in early 2027). In the Supabase dashboard open Settings > API Keys > "Publishable and secret API keys" and create them if you do not see them yet.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_...`) is safe for the browser.
- `SUPABASE_SECRET_KEY` (`sb_secret_...`) is server only. Never prefix it with `NEXT_PUBLIC_`. Supabase rejects it if it is ever used from a browser.
Also run `007_grants.sql` after the other migrations. Set the same variables in Vercel. Once everything works, you can deactivate the legacy keys in the dashboard.
