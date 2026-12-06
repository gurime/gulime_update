create unique index if not exists cart_items_user_product_unique_idx
  on public.cart_items (user_id, product_id);
