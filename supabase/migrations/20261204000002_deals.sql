alter table public.products
  add column if not exists list_price numeric(10, 2)
  check (list_price is null or list_price >= 0);

create table if not exists public.deals (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  is_active boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint deals_valid_date_range check (ends_at is null or ends_at > starts_at)
);

create table if not exists public.deal_products (
  deal_id uuid not null references public.deals (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  discount_percent numeric(5, 2) not null
    check (discount_percent > 0 and discount_percent <= 90),
  display_order integer not null default 0,
  primary key (deal_id, product_id)
);

create index if not exists deal_products_product_id_idx
  on public.deal_products (product_id);

alter table public.deals enable row level security;
alter table public.deal_products enable row level security;

grant select on public.deals, public.deal_products to anon, authenticated;

drop policy if exists "Active deals are publicly readable" on public.deals;
create policy "Active deals are publicly readable"
  on public.deals for select
  using (
    is_active
    and starts_at <= now()
    and (ends_at is null or ends_at > now())
  );

drop policy if exists "Products in active deals are publicly readable" on public.deal_products;
create policy "Products in active deals are publicly readable"
  on public.deal_products for select
  using (
    exists (
      select 1
      from public.deals
      where deals.id = deal_products.deal_id
        and deals.is_active
        and deals.starts_at <= now()
        and (deals.ends_at is null or deals.ends_at > now())
    )
  );

create or replace view public.active_deal_prices
with (security_invoker = true)
as
select
  products.id as product_id,
  round(products.price * (1 - max(deal_products.discount_percent) / 100), 2) as deal_price,
  max(deal_products.discount_percent) as discount_percent
from public.deal_products
join public.deals
  on deals.id = deal_products.deal_id
join public.products
  on products.id = deal_products.product_id
where deals.is_active
  and deals.starts_at <= now()
  and (deals.ends_at is null or deals.ends_at > now())
  and products.is_active
group by products.id, products.price;

grant select on public.active_deal_prices to anon, authenticated;

insert into public.categories (name, slug, description)
values
  ('Electronics', 'electronics', 'Everyday tech and accessories.'),
  ('Home & Furniture & Kitchen', 'home-kitchen', 'Useful finds for cooking and comfortable living.'),
  ('Beauty & Health', 'beauty-personal-care', 'Daily care, wellness, and self-care essentials.'),
  ('Sports & Outdoors', 'sports-outdoors', 'Gear for movement, play, and fresh air.'),
  ('Fashion', 'fashion', 'Everyday clothing and accessories.'),
  ('Pharmacy', 'pharmacy', 'Everyday health and first-aid essentials.')
on conflict (slug) do nothing;

insert into public.products (
  category_id,
  name,
  slug,
  description,
  price,
  inventory_count,
  image_url,
  is_active
)
select
  categories.id,
  products.name,
  products.slug,
  products.description,
  products.price,
  products.inventory_count,
  products.image_url,
  true
from (
  values
    ('electronics', 'Portable Personal Blender', 'portable-personal-blender', 'A compact blender for smoothies at home or on the go.', 39.99::numeric, 24, 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?auto=format&fit=crop&w=900&q=85'),
    ('fashion', 'Everyday Crossbody Bag', 'everyday-crossbody-bag', 'A lightweight crossbody bag with room for daily essentials.', 44.00::numeric, 19, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85'),
    ('home-kitchen', 'Soft Knit Throw Blanket', 'soft-knit-throw-blanket', 'A cozy throw for a sofa, reading chair, or guest room.', 54.00::numeric, 16, 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85'),
    ('home-kitchen', 'Insulated Travel Mug', 'insulated-travel-mug', 'A reusable insulated mug for coffee, tea, and daily commutes.', 24.00::numeric, 32, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=85'),
    ('beauty-personal-care', 'Botanical Body Care Set', 'botanical-body-care-set', 'A simple body-care set for an easy everyday routine.', 32.00::numeric, 21, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85'),
    ('home-kitchen', 'Ceramic Serving Bowl Set', 'ceramic-serving-bowl-set', 'A versatile set of serving bowls for weeknight meals and gatherings.', 36.00::numeric, 14, 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&q=85')
) as products(category_slug, name, slug, description, price, inventory_count, image_url)
join public.categories as categories
  on categories.slug = products.category_slug
on conflict (slug) do update
set category_id = excluded.category_id,
    name = excluded.name,
    description = excluded.description,
    price = excluded.price,
    inventory_count = excluded.inventory_count,
    image_url = excluded.image_url,
    is_active = excluded.is_active;

insert into public.deals (slug, title, description, starts_at, ends_at, display_order)
values
  ('seasonal', 'Seasonal Picks', 'Fresh finds for the season, with limited-time savings.', now(), now() + interval '30 days', 1),
  ('holiday', 'Holiday Savings', 'Thoughtful picks and everyday favorites at special prices.', now(), now() + interval '60 days', 2),
  ('limited-time', 'Limited-Time Deals', 'These offers are here for a short time. Check back before they end.', now(), now() + interval '5 days', 3),
  ('top', 'Top Deals', 'Popular picks with extra savings while the offers last.', now(), now() + interval '14 days', 4),
  ('clearance', 'Clearance', 'Seasonal and overstock finds at reduced prices.', now(), now() + interval '30 days', 5),
  ('last-chance', 'Last Chance', 'Final opportunities to shop these selected offers.', now(), now() + interval '7 days', 6)
on conflict (slug) do update
set title = excluded.title,
    description = excluded.description,
    starts_at = excluded.starts_at,
    ends_at = excluded.ends_at,
    is_active = excluded.is_active,
    display_order = excluded.display_order;

insert into public.deal_products (deal_id, product_id, discount_percent, display_order)
select deals.id, products.id, offers.discount_percent, offers.display_order
from (
  values
    ('seasonal', 'portable-personal-blender', 20::numeric, 1),
    ('seasonal', 'insulated-trail-bottle', 15::numeric, 2),
    ('seasonal', 'soft-knit-throw-blanket', 15::numeric, 3),
    ('holiday', 'everyday-crossbody-bag', 15::numeric, 1),
    ('holiday', 'stoneware-coffee-set', 20::numeric, 2),
    ('holiday', 'botanical-body-care-set', 15::numeric, 3),
    ('limited-time', 'compact-air-fryer', 18::numeric, 1),
    ('limited-time', 'insulated-trail-bottle', 20::numeric, 2),
    ('limited-time', 'home-first-aid-kit', 12::numeric, 3),
    ('top', 'portable-personal-blender', 20::numeric, 1),
    ('top', 'everyday-smartwatch', 15::numeric, 2),
    ('top', 'everyday-crossbody-bag', 15::numeric, 3),
    ('clearance', 'botanical-hand-care-duo', 30::numeric, 1),
    ('clearance', 'soft-knit-throw-blanket', 25::numeric, 2),
    ('clearance', 'modern-oak-side-table', 25::numeric, 3),
    ('last-chance', 'botanical-body-care-set', 25::numeric, 1),
    ('last-chance', 'home-first-aid-kit', 20::numeric, 2),
    ('last-chance', 'insulated-travel-mug', 20::numeric, 3),
    ('clearance', 'ceramic-serving-bowl-set', 20::numeric, 4)
) as offers(deal_slug, product_slug, discount_percent, display_order)
join public.deals
  on deals.slug = offers.deal_slug
join public.products
  on products.slug = offers.product_slug
on conflict (deal_id, product_id) do update
set discount_percent = excluded.discount_percent,
    display_order = excluded.display_order;
