# AUREVIA Setup & Deployment Guide

## 1. Environment Variables

Copy `.env.example` to `.env` (for local development) or add these variables in Cloudflare Pages:

```env
VITE_SUPABASE_URL="https://your-project-id.supabase.co"
VITE_SUPABASE_ANON_KEY="your-public-anon-key"
VITE_WHATSAPP_NUMBER="94771234567"
```

> Never place your Supabase `service_role` key in frontend code or `VITE_*` variables.

When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are omitted, AUREVIA runs in **Local Preview Mode** backed by browser `localStorage` so you can test storefront discovery and admin edits immediately.

## 2. Supabase Database & Storage Migration

1. Open your Supabase project dashboard → **SQL Editor**.
2. Paste and run the contents of `supabase/migrations/001_aurevia_schema.sql`.
   - This migration is **non-destructive** (`CREATE TABLE IF NOT EXISTS` and `ADD COLUMN IF NOT EXISTS`), preserving existing product records.
   - It enables Row Level Security (RLS): anonymous storefront visitors can `SELECT`, while only `authenticated` admin users can insert, update, delete, or upload product images to the `product-images` bucket.
3. Under **Authentication → Users**, create your owner/admin email + password account to sign in at `/admin`.

## 3. Local Verification

```bash
npm install
npm run build
npm run lint
```

## 4. Free Hosting on Cloudflare Pages

1. Push this repository to GitHub or GitLab.
2. In Cloudflare Dashboard → **Workers & Pages → Create → Pages → Connect to Git**.
3. Configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Environment variables**.
5. `public/_redirects` is included automatically in `dist/` so all React Router routes (`/shop`, `/collections`, `/about`, `/contact`, `/admin`) resolve cleanly.
