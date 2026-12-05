-- Instant order confirmation without LiqPay redirect:
-- Sets default status on `orders` to 'Оформлено', records `payments` as 'Оформлено'
-- with purpose 'Оплата за одяг', and returns both order and payment IDs.

ALTER TABLE public.orders
	ALTER COLUMN status SET DEFAULT 'Оформлено';

ALTER TABLE public.payments
	ALTER COLUMN status SET DEFAULT 'Оформлено';

CREATE OR REPLACE FUNCTION public.create_checkout_order(
	p_first_name text,
	p_last_name text,
	p_email text,
	p_phone text,
	p_is_registered boolean,
	p_delivery_method text,
	p_city text,
	p_delivery_details text,
	p_comment text DEFAULT NULL,
	p_items jsonb DEFAULT '[]'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
	v_user_id uuid;
	v_order_id uuid;
	v_payment_id uuid;
	v_ord_number integer;
	v_ord_date timestamptz;
	v_total numeric(12, 2) := 0;
	v_item jsonb;
	v_product_id uuid;
	v_price_id uuid;
	v_unit_price numeric(12, 2);
	v_qty integer;
	v_slug text;
BEGIN
	v_user_id := public.upsert_customer_profile(
		p_first_name,
		p_last_name,
		p_email,
		p_phone,
		p_delivery_method,
		p_city,
		p_delivery_details,
		p_is_registered
	);

	INSERT INTO public.orders (
		id_user,
		status,
		delivery_method,
		city,
		delivery_details,
		comment,
		total
	)
	VALUES (
		v_user_id,
		'Оформлено',
		p_delivery_method,
		p_city,
		p_delivery_details,
		nullif(trim(p_comment), ''),
		0
	)
	RETURNING id, ord_number, ord_date INTO v_order_id, v_ord_number, v_ord_date;

	FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(p_items, '[]'::jsonb))
	LOOP
		v_slug := COALESCE(v_item->>'slug', 'lnyana-pizhama-z-kantom');
		v_qty := GREATEST(1, COALESCE((v_item->>'quantity')::integer, 1));

		SELECT p.id INTO v_product_id
		FROM public.products p
		WHERE p.slug = v_slug
		LIMIT 1;

		IF v_product_id IS NULL THEN
			SELECT p.id INTO v_product_id
			FROM public.products p
			ORDER BY p.sort ASC
			LIMIT 1;
		END IF;

		IF v_product_id IS NOT NULL THEN
			SELECT pr.id, pr.price
			INTO v_price_id, v_unit_price
			FROM public.pricelist pr
			WHERE pr.id_products = v_product_id
			  AND pr.valid_from <= now()
			  AND (pr.valid_to IS NULL OR pr.valid_to > now())
			ORDER BY pr.valid_from DESC
			LIMIT 1;

			v_unit_price := COALESCE(v_unit_price, COALESCE((v_item->>'price')::numeric, 4600));
			v_total := v_total + (v_unit_price * v_qty);

			INSERT INTO public.orders_items (
				id_orders,
				id_products,
				id_price,
				quantity,
				meta
			)
			VALUES (
				v_order_id,
				v_product_id,
				v_price_id,
				v_qty,
				v_item
			);

			UPDATE public.warehouse
			SET quantity = GREATEST(0, quantity - v_qty),
				updated_at = now()
			WHERE id_products = v_product_id;
		END IF;
	END LOOP;

	IF v_total = 0 THEN
		v_total := 4600;
	END IF;

	UPDATE public.orders
	SET total = v_total
	WHERE id = v_order_id;

	INSERT INTO public.payments (
		id_orders,
		amount,
		currency,
		purpose,
		status
	)
	VALUES (
		v_order_id,
		v_total,
		'UAH',
		'Оплата за одяг',
		'Оформлено'
	)
	RETURNING id INTO v_payment_id;

	RETURN jsonb_build_object(
		'id', v_order_id,
		'payment_id', v_payment_id,
		'ord_number', v_ord_number,
		'ord_date', v_ord_date,
		'user_id', v_user_id,
		'total', v_total,
		'purpose', 'Оплата за одяг',
		'status', 'Оформлено'
	);
END;
$$;
