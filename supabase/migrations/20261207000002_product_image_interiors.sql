alter table public.product_images
  add column if not exists interior_color text;

update public.product_images as images
set interior_color = 'all-black'
from public.products as products
where images.product_id = products.id
  and images.interior_color is null
  and images.image_url ilike '%black%interior%'
  and (
    products.slug like '%tesla-model-3%'
    or products.name ilike '%tesla model 3%'
  );

update public.product_images as images
set interior_color = 'black-and-white'
from public.products as products
where images.product_id = products.id
  and images.interior_color is null
  and images.image_url ilike '%white%interior%'
  and (
    products.slug like '%tesla-model-3%'
    or products.name ilike '%tesla model 3%'
  );
