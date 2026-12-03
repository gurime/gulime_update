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
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` using the project URL and publishable key from **Project Settings → API**.
3. Run [`supabase/migrations/20261202000000_storefront.sql`](./supabase/migrations/20261202000000_storefront.sql), [`supabase/migrations/20261203000000_cart_saved_for_later.sql`](./supabase/migrations/20261203000000_cart_saved_for_later.sql), and [`supabase/migrations/20261203000001_newsletter_subscribers.sql`](./supabase/migrations/20261203000001_newsletter_subscribers.sql) in the Supabase SQL Editor.
4. Run [`supabase/seed.sql`](./supabase/seed.sql) to add a repeatable demo catalog matching the storefront departments, including a clearly marked Tesla sample listing with placeholder price and availability. You can run it again safely to refresh those demo products.

The browser client is in [`app/utils/supabase/client.ts`](./app/utils/supabase/client.ts). Only the public publishable key belongs in a `NEXT_PUBLIC_` variable; never expose a service-role/secret key in the browser or commit `.env.local`.

The storefront reads active products and categories. Signed-in users can manage cart quantities and move items between their cart and “Saved for later”; row-level security keeps cart rows private to each user. Newsletter signups are saved with an explicit email consent, but email delivery still needs a newsletter provider. Checkout, payment processing, shipping, and order processing are not configured.
