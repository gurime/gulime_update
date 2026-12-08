update public.categories
set description = 'Browse cars and other vehicles.'
where slug = 'vehicles'
  and description ilike '%demo%';

update public.products
set name = 'Tesla Model 3',
    description = 'Explore Model 3 trims, exterior colors, interiors, wheels, and optional driver assistance. Pricing varies by configuration.',
    image_url = case
      when image_url ilike '%peral_white_1.jpg%'
        then replace(image_url, 'peral_white_1.jpg', 'ultra_red_1.jpg')
      else image_url
    end,
    features = array[
      'Choose a trim and drivetrain',
      'Configure exterior color and interior',
      'Select wheel options',
      'Optional driver-assistance subscription',
      'Pricing varies by configuration'
    ]::text[],
    specs = jsonb_set(
      coalesce(specs, '{}'::jsonb),
      '{Configuration}',
      '"Select options"'::jsonb
    )
where slug = 'tesla-model-3-long-range'
  and (
    name ilike '%demo%'
    or description ilike '%demo%'
    or coalesce(features::text, '') ilike '%demo%'
    or coalesce(specs::text, '') ilike '%demo%'
    or image_url ilike '%peral_white_1.jpg%'
  );
