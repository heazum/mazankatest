import type { CustomerProfile, OrderRecord } from "./account";
import type { CartItem } from "./cart";
import type { Json } from "./database.types";
import { getSupabaseBrowserClient } from "./supabase.client";

export interface SubmitCheckoutInput {
	firstName: string;
	lastName: string;
	email: string;
	phone: string;
	isRegistered: boolean;
	deliveryMethod: string;
	city: string;
	deliveryDetails: string;
	comment?: string;
	items: CartItem[];
}

export interface SupabaseOrderResponse {
	id: string;
	payment_id: string;
	ord_number: number;
	ord_date: string;
	user_id: string;
	total: number;
	purpose: string;
	status: string;
}

/**
 * Persist customer (`users`), order (`orders`), line items (`orders_items`),
 * and payment record (`payments` with `purpose = 'Оплата за одяг'`) in Supabase.
 */
export async function submitCheckoutOrderToSupabase(
	input: SubmitCheckoutInput,
): Promise<SupabaseOrderResponse | null> {
	try {
		const supabase = getSupabaseBrowserClient();
		const { data, error } = await supabase.rpc("create_checkout_order", {
			p_first_name: input.firstName,
			p_last_name: input.lastName,
			p_email: input.email,
			p_phone: input.phone,
			p_is_registered: input.isRegistered,
			p_delivery_method: input.deliveryMethod,
			p_city: input.city,
			p_delivery_details: input.deliveryDetails,
			p_comment: input.comment ?? "",
			p_items: input.items as unknown as Json,
		});

		if (error || !data || typeof data !== "object" || Array.isArray(data)) {
			return null;
		}
		return data as unknown as SupabaseOrderResponse;
	} catch {
		return null;
	}
}

/**
 * Save or update customer profile fields in `public.users`.
 */
export async function syncProfileToSupabase(profile: CustomerProfile) {
	if (!profile.email.trim()) return null;

	try {
		const supabase = getSupabaseBrowserClient();
		const { data, error } = await supabase.rpc("upsert_customer_profile", {
			p_first_name: profile.firstName,
			p_last_name: profile.lastName,
			p_email: profile.email,
			p_phone: profile.phone,
			p_delivery_method: profile.defaultDeliveryMethod,
			p_city: profile.defaultCity,
			p_delivery_details: profile.defaultDeliveryDetails,
			p_is_registered: true,
		});

		if (error) return null;
		return data;
	} catch {
		return null;
	}
}

/**
 * Load customer's persisted order history (`orders` + `orders_items`) by email.
 */
export async function fetchCustomerOrdersFromSupabase(
	email: string,
): Promise<OrderRecord[] | null> {
	const trimmed = email.trim();
	if (!trimmed) return null;

	try {
		const supabase = getSupabaseBrowserClient();
		const { data, error } = await supabase.rpc("get_customer_orders", {
			p_email: trimmed,
		});

		if (error || !Array.isArray(data)) {
			return null;
		}
		return data as unknown as OrderRecord[];
	} catch {
		return null;
	}
}
