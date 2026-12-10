alter table public.products
  add column if not exists is_featured boolean not null default false,
  add column if not exists featured_rank integer not null default 0
    check (featured_rank >= 0),
  add column if not exists is_popular boolean not null default false,
  add column if not exists popular_rank integer not null default 0
    check (popular_rank >= 0);

notify pgrst, 'reload schema';
