create or replace function public.get_order_item_variant_image(
  p_product_id uuid,
  p_exterior_color text,
  p_interior_color text,
  p_fallback_image_url text
)
returns text
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (
      select images.image_url
      from public.product_images as images
      where images.product_id = p_product_id
        and images.exterior_color = nullif(pg_catalog.btrim(p_exterior_color), '')
        and (
          images.interior_color is null
          or p_interior_color is null
          or images.interior_color = p_interior_color
        )
      order by
        case
          when p_interior_color is not null
            and images.interior_color = p_interior_color then 0
          else 1
        end,
        images.sort_order,
        images.created_at
      limit 1
    ),
    p_fallback_image_url
  );
$$;

revoke all on function public.get_order_item_variant_image(uuid, text, text, text)
  from public, anon, authenticated;

create or replace function public.set_order_item_variant_image()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.product_id is not null then
    new.image_url := public.get_order_item_variant_image(
      new.product_id,
      coalesce(
        nullif(pg_catalog.btrim(new.vehicle_configuration ->> 'exteriorColor'), ''),
        nullif(pg_catalog.btrim(new.exterior_color), '')
      ),
      nullif(pg_catalog.btrim(new.vehicle_configuration ->> 'interiorId'), ''),
      new.image_url
    );
  end if;

  return new;
end;
$$;

revoke all on function public.set_order_item_variant_image()
  from public, anon, authenticated;

drop trigger if exists order_items_set_variant_image on public.order_items;
create trigger order_items_set_variant_image
  before insert or update on public.order_items
  for each row execute function public.set_order_item_variant_image();

update public.order_items as items
set image_url = public.get_order_item_variant_image(
  items.product_id,
  coalesce(
    nullif(pg_catalog.btrim(items.vehicle_configuration ->> 'exteriorColor'), ''),
    nullif(pg_catalog.btrim(items.exterior_color), '')
  ),
  nullif(pg_catalog.btrim(items.vehicle_configuration ->> 'interiorId'), ''),
  items.image_url
)
where items.product_id is not null
  and items.image_url is distinct from public.get_order_item_variant_image(
    items.product_id,
    coalesce(
      nullif(pg_catalog.btrim(items.vehicle_configuration ->> 'exteriorColor'), ''),
      nullif(pg_catalog.btrim(items.exterior_color), '')
    ),
    nullif(pg_catalog.btrim(items.vehicle_configuration ->> 'interiorId'), ''),
    items.image_url
  );
