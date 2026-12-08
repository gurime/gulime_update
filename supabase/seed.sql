insert into public.categories (name, slug, description)
values
  ('Electronics', 'electronics', 'Everyday tech and accessories.'),
  ('Home & Kitchen', 'home-kitchen', 'Useful finds for cooking and comfortable living.'),
  ('Furniture', 'furniture', 'Comfortable and practical furniture for every room.'),
  ('Beauty & Health', 'beauty-personal-care', 'Daily care, wellness, and self-care essentials.'),
  ('Sports & Outdoors', 'sports-outdoors', 'Gear for movement, play, and fresh air.'),
  ('Vehicles', 'vehicles', 'Browse cars and other vehicles.'),
  ('Fashion', 'fashion', 'Everyday clothing and accessories.'),
  ('Pharmacy', 'pharmacy', 'Everyday health and first-aid essentials.'),
  ('Grocery & Household', 'grocery-household', 'Pantry staples and everyday household essentials.'),
  ('Pet Supplies', 'pet-supplies', 'Food, toys, and everyday care for pets.'),
  ('Toys & Games', 'toys-games', 'Toys, games, and activities for all ages.'),
  ('Office & School', 'office-school', 'Office essentials and school supplies.'),
  ('Garden & Patio', 'garden-patio', 'Plants, tools, and outdoor living essentials.'),
  ('Books & Media', 'books-media', 'Books, music, movies, and other media.')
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
    ('furniture', 'Modern Oak Side Table', 'modern-oak-side-table', 'A warm, versatile accent table for a reading nook, bedroom, or living room.', 89.00::numeric, 8, 'https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=900&q=85'),
    ('beauty-personal-care', 'Daily Hydration Skincare Set', 'daily-hydration-skincare-set', 'A gentle, fragrance-free routine for clean, comfortable skin.', 42.00::numeric, 20, 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85'),
    ('beauty-personal-care', 'Botanical Hand Care Duo', 'botanical-hand-care-duo', 'A nourishing hand wash and lotion duo for sink-side care.', 22.00::numeric, 27, 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85'),
    ('sports-outdoors', 'Insulated Trail Bottle', 'insulated-trail-bottle', 'A durable reusable bottle for your desk, daypack, or next trail.', 28.00::numeric, 42, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85'),
    ('sports-outdoors', 'Everyday Training Shoes', 'everyday-training-shoes', 'Lightweight trainers for gym sessions, neighborhood walks, and errands.', 64.95::numeric, 16, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85'),
    ('vehicles', 'Tesla Model 3', 'tesla-model-3-long-range', 'Explore Model 3 trims, exterior colors, interiors, wheels, and optional driver assistance. Pricing varies by configuration.', 38990.00::numeric, 5, 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_1.jpg')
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
    exterior_color = 'ultra-red'
from public.products as products
cross join (
  values
    ('ultra_red_1.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_1.jpg', 'Ultra Red ', 1),
    ('ultra_red_2.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_2.jpg', 'Ultra Red ', 2),
    ('ultra_red_3.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_3.jpg', 'Ultra Red ', 3),
    ('ultra_red_4.jpg', 'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_4.jpg', 'Ultra Red ', 4)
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
  'ultra-red'
from public.products as products
cross join (
  values
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_1.jpg', 'Ultra Red', 1),
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_2.jpg', 'Ultra Red', 2),
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_3.jpg', 'Ultra Red', 3),
    ('https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_4.jpg', 'Ultra Red', 4)
) as images(image_url, alt_text, sort_order)
where products.slug = 'tesla-model-3-long-range'
  and not exists (
    select 1
    from public.product_images as existing_images
    where existing_images.product_id = products.id
      and existing_images.image_url = images.image_url
  );

update public.products
set name = 'Tesla Model 3',
    description = 'Explore Model 3 trims, exterior colors, interiors, wheels, and optional driver assistance. Pricing varies by configuration.',
    price = 38990,
    list_price = null,
    inventory_count = 5,
    image_url = coalesce(
      (
        select images.image_url
        from public.product_images as images
        where images.product_id = products.id
          and images.exterior_color = 'pearl-white'
        order by images.sort_order, images.created_at
        limit 1
      ),
      image_url
    ),
    features = array[
      'Choose a trim and drivetrain',
      'Configure exterior color and interior',
      'Select wheel options',
      'Optional driver-assistance subscription',
      'Pricing varies by configuration'
    ]::text[],
    specs = '{
      "Make": "Tesla",
      "Model": "Model 3",
      "Trim": "Choose a configuration",
      "Drivetrain": "Varies by trim",
      "Exterior": "Choose a color",
      "Interior": "Choose an interior",
      "Wheels": "Choose wheels",
      "Configuration": "Select options"
    }'::jsonb,
    updated_at = now()
where slug = 'tesla-model-3-long-range';

