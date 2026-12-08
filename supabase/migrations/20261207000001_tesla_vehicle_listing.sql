insert into public.products (
  category_id,
  name,
  slug,
  description,
  price,
  list_price,
  inventory_count,
  image_url,
  is_active,
  features,
  specs
)
select
  categories.id,
  'Tesla Model 3',
  'tesla-model-3-long-range',
  'Explore Model 3 trims, exterior colors, interiors, wheels, and optional driver assistance. Pricing varies by configuration.',
  38990.00,
  null,
  5,
  'https://ijocdcccmnizzdvwkdjs.supabase.co/storage/v1/object/public/images/ultra_red_1.jpg',
  true,
  array[
    'Choose a trim and drivetrain',
    'Configure exterior color and interior',
    'Select wheel options',
    'Optional driver-assistance subscription',
    'Pricing varies by configuration'
  ]::text[],
  '{
    "Make": "Tesla",
    "Model": "Model 3",
    "Trim": "Choose a configuration",
    "Drivetrain": "Varies by trim",
    "Exterior": "Choose a color",
    "Interior": "Choose an interior",
    "Wheels": "Choose wheels",
    "Configuration": "Select options"
  }'::jsonb
from public.categories as categories
where categories.slug = 'vehicles'
on conflict (slug) do update
set category_id = excluded.category_id,
    name = excluded.name,
    description = excluded.description,
    price = excluded.price,
    list_price = excluded.list_price,
    inventory_count = excluded.inventory_count,
    image_url = excluded.image_url,
    is_active = excluded.is_active,
    features = excluded.features,
    specs = excluded.specs;
