alter table public.products
  alter column premium_discount_percent drop default;

alter table public.products
  alter column premium_discount_percent type numeric(5, 2)
  using nullif(pg_catalog.btrim(premium_discount_percent::text), '')::numeric;

alter table public.products
  alter column premium_discount_percent set default 0;

alter table public.products
  drop constraint if exists products_premium_discount_percent_range_check;

alter table public.products
  add constraint products_premium_discount_percent_range_check
  check (premium_discount_percent between 0 and 100);

notify pgrst, 'reload schema';
