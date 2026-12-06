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
    ('sports-outdoors', 'Everyday Training Shoes', 'everyday-training-shoes', 'Lightweight trainers for gym sessions, neighborhood walks, and errands.', 64.95::numeric, 16, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85')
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



update public.product_images as existing_images
set image_url = images.image_url,
    alt_text = images.alt_text,
    exterior_color = 'solid-black'
from public.products as products
cross join (
  values
    ('solid_black_1.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_1.jpg', 'Solid Black Tesla Model 3 image 1', 1),
    ('solid_black_2.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_2.jpg', 'Solid Black Tesla Model 3 image 2', 2),
    ('solid_black_3.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_3.jpg', 'Solid Black Tesla Model 3 image 3', 3),
    ('solid_black_4.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_4.jpg', 'Solid Black Tesla Model 3 image 4', 4)
) as images(image_filename, image_url, alt_text, sort_order)
where existing_images.product_id = products.id
  and products.slug = 'tesla-model-3-long-range'
  and existing_images.sort_order = images.sort_order
  and (
    existing_images.image_url = images.image_filename
    or existing_images.image_url = images.image_url
    or existing_images.alt_text = images.image_url
  );

insert into public.product_images (
  product_id,
  image_url,
  alt_text,
  sort_order,
  exterior_color
)
select
  products.id,
  images.image_url,
  images.alt_text,
  images.sort_order,
  'solid-black'
from public.products as products
cross join (
  values
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_1.jpg', 'Solid Black Tesla Model 3 image 1', 1),
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_2.jpg', 'Solid Black Tesla Model 3 image 2', 2),
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_3.jpg', 'Solid Black Tesla Model 3 image 3', 3),
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/solid_black_4.jpg', 'Solid Black Tesla Model 3 image 4', 4)
) as images(image_url, alt_text, sort_order)
where products.slug = 'tesla-model-3-long-range'
  and not exists (
    select 1
    from public.product_images as existing_images
    where existing_images.product_id = products.id
      and existing_images.image_url = images.image_url
  );

