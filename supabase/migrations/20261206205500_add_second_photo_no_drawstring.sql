-- Add second studio photo (brown colorway with goose embroidery, cleaned caption)
-- to the straight-cut pajama product `lnyana-pizhama`.

UPDATE public.products
SET images = ARRAY[
	'/images/product-pajama-milk-no-drawstring-plain.png',
	'/images/product-pajama-brown-no-drawstring.jpg'
]
WHERE slug = 'lnyana-pizhama';
