import type { CartItem } from "./cart";

export interface CustomerProfile {
	firstName: string;
	lastName: string;
	phoneCountry: string;
	phone: string;
	email: string;
	defaultDeliveryMethod?:
		| "nova-poshta-branch"
		| "nova-poshta-courier"
		| "ukrposhta";
	defaultCity?: string;
	defaultDeliveryDetails?: string;
}

export interface FavoriteItem {
	id: string;
	slug: string;
	title: string;
	price: number;
	colorMode: "single" | "mixed";
	topColor: string;
	bottomColor: string;
	height: string;
	drawstring: string;
	embroidery: string;
	embroideryId: string | null;
	savedAt: string;
}

export interface OrderRecord {
	id: string;
	createdAt: string;
	status: string;
	firstName: string;
	lastName: string;
	phone: string;
	email: string;
	deliveryMethod: string;
	city: string;
	deliveryDetails: string;
	comment?: string;
	items: CartItem[];
	total: number;
}

const PROFILE_STORAGE_KEY = "mazanka_profile";
const FAVORITES_STORAGE_KEY = "mazanka_favorites";
const ORDERS_STORAGE_KEY = "mazanka_orders";

const DEFAULT_PROFILE: CustomerProfile = {
	firstName: "",
	lastName: "",
	phoneCountry: "UA",
	phone: "",
	email: "",
	defaultDeliveryMethod: undefined,
	defaultCity: "",
	defaultDeliveryDetails: "",
};

export function readProfile(): CustomerProfile {
	if (typeof window === "undefined") return DEFAULT_PROFILE;
	try {
		const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
		if (!raw) return DEFAULT_PROFILE;
		return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
	} catch {
		return DEFAULT_PROFILE;
	}
}

export function saveProfile(profile: CustomerProfile): CustomerProfile {
	if (typeof window !== "undefined") {
		try {
			window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
			window.dispatchEvent(new CustomEvent("mazanka:account-updated"));
		} catch {
			// Ignore storage errors
		}
	}
	return profile;
}

export function buildFavoriteId(
	input: Pick<
		FavoriteItem,
		| "slug"
		| "colorMode"
		| "topColor"
		| "bottomColor"
		| "height"
		| "drawstring"
	> & { embroideryId: string | null },
): string {
	return [
		input.slug,
		input.colorMode,
		input.topColor,
		input.bottomColor,
		input.height,
		input.drawstring,
		input.embroideryId ?? "none",
	].join("|");
}

export function readFavorites(): FavoriteItem[] {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

function writeFavorites(items: FavoriteItem[]): FavoriteItem[] {
	if (typeof window !== "undefined") {
		try {
			window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(items));
			window.dispatchEvent(new CustomEvent("mazanka:favorites-updated"));
		} catch {
			// Ignore storage errors
		}
	}
	return items;
}

export function toggleFavorite(
	input: Omit<FavoriteItem, "id" | "savedAt">,
): { items: FavoriteItem[]; added: boolean } {
	const items = readFavorites();
	const id = buildFavoriteId(input);
	const exists = items.some((item) => item.id === id);

	if (exists) {
		return {
			items: writeFavorites(items.filter((item) => item.id !== id)),
			added: false,
		};
	}

	const nextItem: FavoriteItem = {
		...input,
		id,
		savedAt: new Date().toISOString(),
	};
	return {
		items: writeFavorites([nextItem, ...items]),
		added: true,
	};
}

export function removeFavorite(id: string): FavoriteItem[] {
	return writeFavorites(readFavorites().filter((item) => item.id !== id));
}

export function readOrders(): OrderRecord[] {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}

export function appendOrder(
	order: Omit<OrderRecord, "id" | "createdAt" | "status"> & {
		id?: string;
		status?: string;
	},
): OrderRecord {
	const existing = readOrders();
	const record: OrderRecord = {
		...order,
		id:
			order.id ??
			`MZ-${new Date().getFullYear()}-${String(1001 + existing.length)}`,
		createdAt: new Date().toISOString(),
		status: order.status ?? "Оформлено",
	};
	if (typeof window !== "undefined") {
		try {
			window.localStorage.setItem(
				ORDERS_STORAGE_KEY,
				JSON.stringify([record, ...existing]),
			);
			window.dispatchEvent(new CustomEvent("mazanka:orders-updated"));
		} catch {
			// Ignore storage errors
		}
	}
	return record;
}
