# ELITE APEX ROLEPLAY

Complete React + Vite + Supabase community forum for **ELITE APEX ROLEPLAY**.

## Quick Setup (Android / Web)

1. **Supabase**
   - Create a free project at [supabase.com](https://supabase.com).
   - Open **SQL Editor**, paste `supabase/schema.sql`, and run it.
   - Copy **Project URL** and **anon public key** from **Settings → API** (never use `service_role`).

2. **GitHub**
   - Create a repository and upload all files from `elite-apex-rp/`.

3. **Cloudflare Pages**
   - Connect your GitHub repository to Cloudflare Pages.
   - Build command: `npm run build`
   - Output directory: `dist`
   - Add environment variables:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - Deploy.
