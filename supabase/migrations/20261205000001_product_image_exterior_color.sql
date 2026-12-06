alter table public.product_images
  add column if not exists exterior_color text;

update public.product_images as images
set exterior_color = 'pearl-white'
from public.products as products
where images.product_id = products.id
  and images.exterior_color is null
  and (
    products.slug like '%tesla-model-3%'
    or products.name ilike '%tesla model 3%'
  );
