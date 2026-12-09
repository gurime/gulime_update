create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default
    ('GU-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'placed'
    check (status in ('placed', 'processing', 'shipped', 'delivered')),
  shipping_method text not null check (shipping_method in ('standard', 'express')),
  shipping_address jsonb not null,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  shipping_amount numeric(10, 2) not null check (shipping_amount >= 0),
  tax_amount numeric(10, 2) not null default 0 check (tax_amount >= 0),
  total numeric(10, 2) not null check (total >= 0),
  premium_shipping_applied boolean not null default false,
  estimated_delivery_from date not null,
  estimated_delivery_to date not null,
  created_at timestamptz not null default now(),
  constraint orders_valid_delivery_window
    check (estimated_delivery_to >= estimated_delivery_from)
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  product_slug text not null,
  image_url text,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  exterior_color text,
  vehicle_configuration jsonb,
  delivery_type text not null check (delivery_type in ('standard', 'express', 'vehicle')),
  estimated_delivery_from date not null,
  estimated_delivery_to date not null,
  created_at timestamptz not null default now(),
  constraint order_items_valid_delivery_window
    check (estimated_delivery_to >= estimated_delivery_from)
);

create index if not exists orders_user_created_at_idx
  on public.orders (user_id, created_at desc);

create index if not exists order_items_order_id_idx
  on public.order_items (order_id);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

revoke all on public.orders, public.order_items from anon, authenticated;
grant select on public.orders, public.order_items to authenticated;

drop policy if exists "Users can read their own orders" on public.orders;
create policy "Users can read their own orders"
  on public.orders for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can read their own order items" on public.order_items;
create policy "Users can read their own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = auth.uid()
    )
  );

create or replace function public.place_demo_order(
  p_shipping_address jsonb,
  p_shipping_method text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_is_premium boolean;
  v_has_vehicle boolean;
  v_subtotal numeric(10, 2) := 0;
  v_shipping_amount numeric(10, 2);
  v_order_id uuid;
  v_line_count integer := 0;
  v_item record;
  v_base_price numeric(10, 2);
  v_deal_price numeric(10, 2);
  v_unit_price numeric(10, 2);
  v_item_delivery_type text;
  v_item_delivery_from date;
  v_item_delivery_to date;
  v_order_delivery_from date;
  v_order_delivery_to date;
begin
  if v_user_id is null then
    raise exception 'Sign in before placing an order.';
  end if;

  if p_shipping_method not in ('standard', 'express') then
    raise exception 'Choose a supported delivery method.';
  end if;

  if pg_catalog.jsonb_typeof(p_shipping_address) <> 'object'
    or nullif(pg_catalog.btrim(p_shipping_address ->> 'full_name'), '') is null
    or nullif(pg_catalog.btrim(p_shipping_address ->> 'email'), '') is null
    or nullif(pg_catalog.btrim(p_shipping_address ->> 'address1'), '') is null
    or nullif(pg_catalog.btrim(p_shipping_address ->> 'city'), '') is null
    or nullif(pg_catalog.btrim(p_shipping_address ->> 'region'), '') is null
    or nullif(pg_catalog.btrim(p_shipping_address ->> 'postal_code'), '') is null
    or nullif(pg_catalog.btrim(p_shipping_address ->> 'country'), '') is null then
    raise exception 'Complete the required delivery address fields.';
  end if;

  select exists (
    select 1
    from public.subscriptions
    where subscriptions.user_id = v_user_id
      and subscriptions.status in ('active', 'trialing')
      and subscriptions.current_period_end > pg_catalog.now()
  )
  into v_is_premium;

  select exists (
    select 1
    from public.cart_items
    join public.products on products.id = cart_items.product_id
    join public.categories on categories.id = products.category_id
    where cart_items.user_id = v_user_id
      and not cart_items.saved_for_later
      and categories.slug = 'vehicles'
  )
  into v_has_vehicle;

  if not exists (
    select 1
    from public.cart_items
    where cart_items.user_id = v_user_id
      and not cart_items.saved_for_later
  ) then
    raise exception 'Your cart is empty.';
  end if;

  for v_item in
    select
      cart_items.product_id,
      cart_items.quantity,
      cart_items.exterior_color,
      cart_items.vehicle_configuration,
      products.name as product_name,
      products.slug as product_slug,
      products.image_url,
      products.price,
      products.inventory_count,
      products.is_active,
      products.premium_discount_percent,
      categories.slug as category_slug,
      active_deal_prices.deal_price
    from public.cart_items
    join public.products on products.id = cart_items.product_id
    left join public.categories on categories.id = products.category_id
    left join public.active_deal_prices
      on active_deal_prices.product_id = products.id
    where cart_items.user_id = v_user_id
      and not cart_items.saved_for_later
    order by cart_items.created_at
    for update of cart_items
  loop
    if not v_item.is_active then
      raise exception 'A product in your cart is no longer available.';
    end if;

    if v_item.inventory_count < v_item.quantity then
      raise exception 'There is not enough stock to place this order.';
    end if;

    v_base_price := v_item.price;
    if v_item.vehicle_configuration is not null then
      v_base_price :=
        case v_item.vehicle_configuration ->> 'trimId'
          when 'model-3-rwd' then 38990
          when 'premium-rwd' then 42990
          when 'premium-awd' then 47990
          when 'performance-awd' then 55990
          else null
        end
        + case v_item.vehicle_configuration ->> 'exteriorColor'
          when 'pearl-white' then 0
          when 'solid-black' then 1500
          when 'ultra-red' then 2000
          when 'marine-blue' then 1500
          else null
        end
        + case v_item.vehicle_configuration ->> 'interiorId'
          when 'all-black' then 0
          when 'black-and-white' then 1200
          else null
        end
        + case v_item.vehicle_configuration ->> 'wheelId'
          when '18-photon' then 0
          when '19-nova' then 1800
          else null
        end;

      if v_base_price is null then
        raise exception 'A vehicle in your cart has an unsupported configuration.';
      end if;
      v_deal_price := null;
    else
      v_deal_price := v_item.deal_price;
    end if;

    v_unit_price := pg_catalog.round(
      least(
        v_base_price,
        coalesce(v_deal_price, v_base_price),
        case
          when v_is_premium and v_item.premium_discount_percent > 0
            then v_base_price * (1 - v_item.premium_discount_percent / 100)
          else v_base_price
        end
      ),
      2
    );
    v_subtotal := v_subtotal + (v_unit_price * v_item.quantity);
    v_line_count := v_line_count + 1;
  end loop;

  if v_line_count = 0 then
    raise exception 'Your cart is empty.';
  end if;

  v_shipping_amount :=
    case
      when v_is_premium and p_shipping_method = 'standard' then 0
      when p_shipping_method = 'express' then 19.99
      else 7.99
    end
    + case when v_has_vehicle and not v_is_premium then 499 else 0 end;

  v_order_delivery_from := current_date
    + case when v_has_vehicle then 21 when p_shipping_method = 'express' then 2 else 5 end;
  v_order_delivery_to := current_date
    + case when v_has_vehicle then 42 when p_shipping_method = 'express' then 3 else 8 end;

  insert into public.orders (
    user_id,
    shipping_method,
    shipping_address,
    subtotal,
    shipping_amount,
    total,
    premium_shipping_applied,
    estimated_delivery_from,
    estimated_delivery_to
  )
  values (
    v_user_id,
    p_shipping_method,
    p_shipping_address,
    v_subtotal,
    v_shipping_amount,
    v_subtotal + v_shipping_amount,
    v_is_premium and (p_shipping_method = 'standard' or v_has_vehicle),
    v_order_delivery_from,
    v_order_delivery_to
  )
  returning id into v_order_id;

  for v_item in
    select
      cart_items.product_id,
      cart_items.quantity,
      cart_items.exterior_color,
      cart_items.vehicle_configuration,
      products.name as product_name,
      products.slug as product_slug,
      products.image_url,
      products.price,
      products.is_active,
      products.premium_discount_percent,
      categories.slug as category_slug,
      active_deal_prices.deal_price
    from public.cart_items
    join public.products on products.id = cart_items.product_id
    left join public.categories on categories.id = products.category_id
    left join public.active_deal_prices
      on active_deal_prices.product_id = products.id
    where cart_items.user_id = v_user_id
      and not cart_items.saved_for_later
    order by cart_items.created_at
  loop
    v_base_price := v_item.price;
    if v_item.vehicle_configuration is not null then
      v_base_price :=
        case v_item.vehicle_configuration ->> 'trimId'
          when 'model-3-rwd' then 38990
          when 'premium-rwd' then 42990
          when 'premium-awd' then 47990
          when 'performance-awd' then 55990
        end
        + case v_item.vehicle_configuration ->> 'exteriorColor'
          when 'pearl-white' then 0
          when 'solid-black' then 1500
          when 'ultra-red' then 2000
          when 'marine-blue' then 1500
        end
        + case v_item.vehicle_configuration ->> 'interiorId'
          when 'all-black' then 0
          when 'black-and-white' then 1200
        end
        + case v_item.vehicle_configuration ->> 'wheelId'
          when '18-photon' then 0
          when '19-nova' then 1800
        end;
      v_deal_price := null;
    else
      v_deal_price := v_item.deal_price;
    end if;

    v_unit_price := pg_catalog.round(
      least(
        v_base_price,
        coalesce(v_deal_price, v_base_price),
        case
          when v_is_premium and v_item.premium_discount_percent > 0
            then v_base_price * (1 - v_item.premium_discount_percent / 100)
          else v_base_price
        end
      ),
      2
    );

    if v_item.category_slug = 'vehicles' then
      v_item_delivery_type := 'vehicle';
      v_item_delivery_from := current_date + 21;
      v_item_delivery_to := current_date + 42;
    else
      v_item_delivery_type := p_shipping_method;
      v_item_delivery_from := current_date
        + case when p_shipping_method = 'express' then 2 else 5 end;
      v_item_delivery_to := current_date
        + case when p_shipping_method = 'express' then 3 else 8 end;
    end if;

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      product_slug,
      image_url,
      quantity,
      unit_price,
      exterior_color,
      vehicle_configuration,
      delivery_type,
      estimated_delivery_from,
      estimated_delivery_to
    )
    values (
      v_order_id,
      v_item.product_id,
      v_item.product_name,
      v_item.product_slug,
      v_item.image_url,
      v_item.quantity,
      v_unit_price,
      v_item.exterior_color,
      v_item.vehicle_configuration,
      v_item_delivery_type,
      v_item_delivery_from,
      v_item_delivery_to
    );
  end loop;

  delete from public.cart_items
  where user_id = v_user_id
    and not saved_for_later;

  return v_order_id;
end;
$$;

revoke all on function public.place_demo_order(jsonb, text) from public, anon;
grant execute on function public.place_demo_order(jsonb, text) to authenticated;

notify pgrst, 'reload schema';
