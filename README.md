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
3. Run [`supabase/migrations/20261202000000_storefront.sql`](./supabase/migrations/20261202000000_storefront.sql), [`supabase/migrations/20261203000000_cart_saved_for_later.sql`](./supabase/migrations/20261203000000_cart_saved_for_later.sql), [`supabase/migrations/20261203000001_newsletter_subscribers.sql`](./supabase/migrations/20261203000001_newsletter_subscribers.sql), [`supabase/migrations/20261203000002_subscriptions.sql`](./supabase/migrations/20261203000002_subscriptions.sql), [`supabase/migrations/20261203000003_premium_product_discounts.sql`](./supabase/migrations/20261203000003_premium_product_discounts.sql), [`supabase/migrations/20261203000004_demo_premium_signup.sql`](./supabase/migrations/20261203000004_demo_premium_signup.sql), and [`supabase/migrations/20261203000005_product_images.sql`](./supabase/migrations/20261203000005_product_images.sql) in the Supabase SQL Editor.
4. Run [`supabase/seed.sql`](./supabase/seed.sql) to add a repeatable demo catalog matching the storefront departments, including 10% Premium discounts on the headphones, training shoes, and clearly marked Tesla demo listing. You can run it again safely to refresh those demo products.

The browser client is in [`app/utils/supabase/client.ts`](./app/utils/supabase/client.ts). Only the public publishable key belongs in a `NEXT_PUBLIC_` variable; never expose a service-role/secret key in the browser or commit `.env.local`.

In Supabase **Authentication → URL Configuration**, add `http://localhost:3000/account` and your deployed site’s `/account` URL to the allowed redirect URLs so password-reset links return to the account page.

The storefront reads active products and categories. Signed-in users can manage cart quantities and move items between their cart and “Saved for later”; row-level security keeps cart rows private to each user. The account page edits the display name in Supabase auth metadata, sends password-reset emails, and shows saved items as the Wishlist. Its Orders section is a placeholder until checkout and order processing are implemented. Newsletter signups are saved with an explicit email consent, but email delivery still needs a newsletter provider. Checkout, payment processing, shipping, and order processing are not configured.

Product detail pages support ordered image galleries through `public.product_images`; add image URLs with descriptive alt text and a `sort_order` in Supabase to populate thumbnails. The existing `products.image_url` remains the fallback until gallery images are added. Use product images you own or have permission to use.

Subscription rows are readable only by their owner. Signed-in users can start a 30-day demo membership from `/account`; a restricted database function activates the current user's subscription without exposing direct table writes. The public `/premium` page describes the benefits and links to the account flow. This self-service activation is for the demo only and should be replaced with a trusted billing integration before production. No payment is collected, and checkout is not configured.
