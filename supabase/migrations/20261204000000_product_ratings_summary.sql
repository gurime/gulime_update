alter table public.products
  add column if not exists rating_average numeric(3, 2) not null default 0
    check (rating_average >= 0 and rating_average <= 5),
  add column if not exists rating_count integer not null default 0
    check (rating_count >= 0);
