-- Split children's linen pajama into two distinct products:
-- 1) Дитяча лляна піжама з куліскою (slug: lnyana-pizhama-z-kantom)
-- 2) Дитяча лляна піжама (slug: lnyana-pizhama)
-- And disable drawstring as a per-product extension option.

-- 1. Update existing drawstring product
UPDATE public.products
SET
	name = 'Дитяча лляна піжама з куліскою',
	description = 'Дитяча лляна піжама ручної роботи з куліскою на рукавах та штанах. Натуральний льон, вибір кольору, зросту та індивідуальної вишивки.',
	images = ARRAY['/images/product-pajama-milk-plain.png'],
	sort = 1
WHERE slug = 'lnyana-pizhama-z-kantom';

-- 2. Insert second product (straight cut, no drawstring)
INSERT INTO public.products (group_id, slug, name, description, images, artikul, sort, is_active)
SELECT
	g.id,
	'lnyana-pizhama',
	'Дитяча лляна піжама',
	'Дитяча лляна піжама ручної роботи прямого крою. Натуральний льон, вибір кольору, зросту та індивідуальної вишивки.',
	ARRAY['/images/product-pajama-milk-no-drawstring-plain.png'],
	'MZK-PJ-002',
	2,
	true
FROM public.groups g
WHERE g.slug = 'kids-pajamas'
ON CONFLICT (slug) DO UPDATE SET
	name = EXCLUDED.name,
	description = EXCLUDED.description,
	images = EXCLUDED.images,
	artikul = EXCLUDED.artikul,
	sort = EXCLUDED.sort,
	is_active = true;

-- 3. Pricelist & warehouse for straight-cut pajama
INSERT INTO public.pricelist (id_products, price, currency, valid_from)
SELECT p.id, 4600.00, 'UAH', now()
FROM public.products p
WHERE p.slug = 'lnyana-pizhama'
  AND NOT EXISTS (
		SELECT 1 FROM public.pricelist pr WHERE pr.id_products = p.id
  );

INSERT INTO public.warehouse (id_products, quantity)
SELECT p.id, 12
FROM public.products p
WHERE p.slug = 'lnyana-pizhama'
ON CONFLICT (id_products) DO NOTHING;

-- 4. Disable drawstring extension category and unlink it from products
UPDATE public.extension_categories
SET is_active = false
WHERE code = 'drawstring';

DELETE FROM public.product_extension pe
USING public.extension_values ev, public.extension_categories ec
WHERE pe.id_extension_values = ev.id
  AND ev.category_id = ec.id
  AND ec.code = 'drawstring';

-- 5. Link straight-cut pajama to fabric_color & height extension values + embroideries
INSERT INTO public.product_extension (id_products, id_extension_values)
SELECT p.id, ev.id
FROM public.products p
JOIN public.extension_values ev ON true
JOIN public.extension_categories ec ON ec.id = ev.category_id
WHERE p.slug = 'lnyana-pizhama'
  AND ec.code IN ('fabric_color', 'height')
  AND ec.is_active = true
ON CONFLICT (id_products, id_extension_values) DO NOTHING;

INSERT INTO public.product_embroidery (id_products, id_embroidery_types, is_active)
SELECT p.id, et.id, true
FROM public.products p
CROSS JOIN public.embroidery_types et
WHERE p.slug = 'lnyana-pizhama'
ON CONFLICT (id_products, id_embroidery_types) DO NOTHING;
