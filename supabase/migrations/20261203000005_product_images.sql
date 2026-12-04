create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  image_url text not null,
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists product_images_product_id_sort_order_idx
  on public.product_images (product_id, sort_order, created_at);

alter table public.product_images enable row level security;

grant select on public.product_images to anon, authenticated;

drop policy if exists "Images of active products are readable by everyone"
  on public.product_images;
create policy "Images of active products are readable by everyone"
  on public.product_images for select
  using (
    exists (
      select 1
      from public.products
      where products.id = product_images.product_id
        and products.is_active
    )
  );
