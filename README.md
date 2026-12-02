# Gulime

Gulime is a Next.js storefront starter with responsive marketplace navigation and a Supabase-ready catalog/cart schema.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Configure Supabase

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local` and set the project URL and public anon/publishable key from **Project Settings → API**.
3. Run [`supabase/migrations/20261202000000_storefront.sql`](./supabase/migrations/20261202000000_storefront.sql) in the Supabase SQL Editor.
4. Add categories and products in the Supabase table editor.

The browser client is in [`app/utils/supabase/client.ts`](./app/utils/supabase/client.ts). Only the public anon/publishable key belongs in `NEXT_PUBLIC_SUPABASE_ANON_KEY`; never expose a service-role key in the browser or commit `.env.local`.

The migration creates a publicly readable category list and active product catalog, plus a per-user cart protected by row-level security. It does not configure payments, shipping, or order processing.
