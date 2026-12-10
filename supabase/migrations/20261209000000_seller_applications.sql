create table if not exists public.seller_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  store_name text not null
    check (char_length(btrim(store_name)) between 2 and 100),
  seller_type text not null
    check (seller_type in ('individual', 'business')),
  description text not null
    check (char_length(btrim(description)) between 20 and 1000),
  phone text
    check (phone is null or char_length(btrim(phone)) <= 30),
  website text
    check (website is null or char_length(btrim(website)) <= 300),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'suspended')),
  admin_notes text,
  created_at timestamptz not null default now()
);

alter table public.seller_applications enable row level security;

revoke all on public.seller_applications from anon, authenticated;
grant select on public.seller_applications to authenticated;
grant insert (user_id, store_name, seller_type, description, phone, website)
  on public.seller_applications to authenticated;

drop policy if exists "Sellers can read their own applications"
  on public.seller_applications;
create policy "Sellers can read their own applications"
  on public.seller_applications
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can submit their own seller application"
  on public.seller_applications;
create policy "Users can submit their own seller application"
  on public.seller_applications
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and admin_notes is null
  );
