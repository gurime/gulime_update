alter table public.cart_items
  add column if not exists vehicle_configuration jsonb;
