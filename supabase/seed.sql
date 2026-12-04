insert into public.categories (name, slug, description)
values
  ('Electronics', 'electronics', 'Everyday tech and accessories.'),
  ('Home & Furniture & Kitchen', 'home-kitchen', 'Useful finds for cooking and comfortable living.'),
  ('Beauty & Health', 'beauty-personal-care', 'Daily care, wellness, and self-care essentials.'),
  ('Sports & Outdoors', 'sports-outdoors', 'Gear for movement, play, and fresh air.'),
  ('Vehicles', 'vehicles', 'Demo vehicle listings for browsing and testing.'),
  ('Fashion', 'fashion', 'Everyday clothing and accessories.'),
  ('Pharmacy', 'pharmacy', 'Everyday health and first-aid essentials.')
on conflict (slug) do update
set name = excluded.name,
    description = excluded.description;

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
    ('electronics', 'Wireless Over-Ear Headphones', 'wireless-over-ear-headphones', 'Comfortable wireless sound for commutes, calls, and focused listening.', 79.99::numeric, 24, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85'),
    ('electronics', 'Everyday Smartwatch', 'everyday-smartwatch', 'A clean everyday watch with activity tracking and quick notifications.', 119.00::numeric, 18, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85'),
    ('home-kitchen', 'Compact Air Fryer', 'compact-air-fryer', 'A countertop favorite for quick weeknight meals and crispy snacks.', 89.50::numeric, 12, 'https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=900&q=85'),
    ('home-kitchen', 'Stoneware Coffee Set', 'stoneware-coffee-set', 'A simple ceramic set that makes your daily coffee feel special.', 34.00::numeric, 31, 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=85'),
    ('home-kitchen', 'Modern Oak Side Table', 'modern-oak-side-table', 'A warm, versatile accent table for a reading nook, bedroom, or living room.', 89.00::numeric, 8, 'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=900&q=85'),
    ('beauty-personal-care', 'Daily Hydration Skincare Set', 'daily-hydration-skincare-set', 'A gentle, fragrance-free routine for clean, comfortable skin.', 42.00::numeric, 20, 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85'),
    ('beauty-personal-care', 'Botanical Hand Care Duo', 'botanical-hand-care-duo', 'A nourishing hand wash and lotion duo for sink-side care.', 22.00::numeric, 27, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85'),
    ('sports-outdoors', 'Insulated Trail Bottle', 'insulated-trail-bottle', 'A durable reusable bottle for your desk, daypack, or next trail.', 28.00::numeric, 42, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85'),
    ('sports-outdoors', 'Everyday Training Shoes', 'everyday-training-shoes', 'Lightweight trainers for gym sessions, neighborhood walks, and errands.', 64.95::numeric, 16, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85'),
    ('vehicles', 'Tesla Model 3 Long Range (Demo)', 'tesla-model-3-long-range-demo', 'Sample vehicle listing for storefront testing only. Price and availability are placeholders; verify all details directly with the seller.', 32995.00::numeric, 1, 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=900&q=85'),
    ('fashion', 'Everyday Cotton Hoodie', 'everyday-cotton-hoodie', 'A soft, easy-layering cotton hoodie made for everyday comfort.', 48.00::numeric, 18, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85'),
    ('pharmacy', 'Home First Aid Kit', 'home-first-aid-kit', 'A compact first-aid kit for keeping everyday essentials close at home or on the go.', 19.99::numeric, 22, 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=900&q=85')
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

update public.products
set premium_discount_percent = 10
where slug in (
  'wireless-over-ear-headphones',
  'everyday-training-shoes',
  'tesla-model-3-long-range-demo'
);
