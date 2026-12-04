alter table public.products
  add column if not exists premium_discount_percent numeric(5, 2)
  not null default 0
  check (premium_discount_percent between 0 and 100);
