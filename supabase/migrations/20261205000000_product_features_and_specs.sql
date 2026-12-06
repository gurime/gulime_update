alter table public.products
  add column if not exists features text[],
  add column if not exists specs jsonb;
