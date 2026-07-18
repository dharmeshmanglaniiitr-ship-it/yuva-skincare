update public.variants
set image_path = case sku
  when 'YUVA-MOIST-250' then '/images/yuva-250ml.jpg'
  when 'YUVA-MOIST-500' then '/images/yuva-500ml.jpg'
  when 'YUVA-MOIST-750' then '/images/yuva-750ml.jpg'
  else image_path
end,
updated_at = now()
where sku in ('YUVA-MOIST-250', 'YUVA-MOIST-500', 'YUVA-MOIST-750');
