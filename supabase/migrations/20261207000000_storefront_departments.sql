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

update public.products as products
set category_id = categories.id,
    updated_at = now()
from public.categories as categories
where products.slug = 'modern-oak-side-table'
  and categories.slug = 'furniture'
  and products.category_id is distinct from categories.id;
