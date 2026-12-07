alter table public.product_images
  add column if not exists inventory_count integer
  check (inventory_count is null or inventory_count >= 0);
