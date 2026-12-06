alter table public.cart_items
  add column if not exists exterior_color text;

update public.cart_items as cart_items
set exterior_color = 'pearl-white'
from public.products as products
where products.id = cart_items.product_id
  and cart_items.exterior_color is null
  and (
    products.slug like '%tesla-model-3%'
    or products.name ilike '%tesla model 3%'
  );

update public.cart_items
set exterior_color = ''
where exterior_color is null;

update public.cart_items
set exterior_color = case lower(btrim(exterior_color))
  when 'pearl white' then 'pearl-white'
  when 'pearl-white' then 'pearl-white'
  when 'solid black' then 'solid-black'
  when 'solid-black' then 'solid-black'
  when 'red' then 'pearl-red'
  when 'ultra red' then 'pearl-red'
  when 'ultra-red' then 'pearl-red'
  when 'pearl red' then 'pearl-red'
  when 'deep-blue' then 'marine-blue'
  when 'deep blue' then 'marine-blue'
  when 'marine blue' then 'marine-blue'
  when 'marine-blue' then 'marine-blue'
  else exterior_color
end;

alter table public.cart_items
  alter column exterior_color set default '';

alter table public.cart_items
  alter column exterior_color set not null;

update public.product_images
set exterior_color = case lower(btrim(exterior_color))
  when 'red' then 'pearl-red'
  when 'ultra red' then 'pearl-red'
  when 'ultra-red' then 'pearl-red'
  when 'pearl red' then 'pearl-red'
  when 'deep-blue' then 'marine-blue'
  when 'deep blue' then 'marine-blue'
  when 'marine blue' then 'marine-blue'
  when 'marine-blue' then 'marine-blue'
  else exterior_color
end
where exterior_color is not null;
