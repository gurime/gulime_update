alter table public.cart_items
  add column if not exists saved_for_later boolean not null default false;
