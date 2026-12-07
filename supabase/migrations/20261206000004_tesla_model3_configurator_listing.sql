update public.products
set name = 'Tesla Model 3 | Build Demo',
    description = 'Configure a Model 3 demo with different trims, exterior colors, interiors, wheels, and optional driver assistance. All prices and availability are illustrative; no vehicle is sold or ordered.',
    price = 38990,
    list_price = null,
    inventory_count = 5,
    image_url = coalesce(
      (
        select images.image_url
        from public.product_images as images
        where images.product_id = products.id
          and images.exterior_color = 'pearl-white'
        order by images.sort_order, images.created_at
        limit 1
      ),
      image_url
    ),
    features = array[
      'Choose a demo trim and drivetrain',
      'Configure exterior color and interior',
      'Select wheel options',
      'Optional driver-assistance subscription',
      'Illustrative demo pricing only'
    ]::text[],
    specs = '{
      "Make": "Tesla",
      "Model": "Model 3",
      "Trim": "Choose a configuration",
      "Drivetrain": "Varies by trim",
      "Exterior": "Choose a color",
      "Interior": "Choose an interior",
      "Wheels": "Choose wheels",
      "Configuration": "Demo only"
    }'::jsonb,
    updated_at = now()
where slug = 'tesla-model-3-long-range';
