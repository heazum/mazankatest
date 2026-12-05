export interface CartItem {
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
	quantity: number;
}

export const CART_STORAGE_KEY = "mazanka_cart_items";
const CART_UPDATED_EVENT = "mazanka:cart-updated";

export const EMBROIDERY_CUTOUTS: Record<
	string,
	{ cutoutSrc: string; pocketWidthClass: string }
> = {
	"branch-silver": {
		cutoutSrc: "/images/embroidery-branch-silver-cutout.png",
		pocketWidthClass: "w-[10.5%]",
	},
	goose: {
		cutoutSrc: "/images/embroidery-goose-cutout.png",
		pocketWidthClass: "w-[8.2%]",
	},
	pine: {
		cutoutSrc: "/images/embroidery-pine-cutout.png",
		pocketWidthClass: "w-[11%]",
	},
	tree: {
		cutoutSrc: "/images/embroidery-tree-cutout.png",
		pocketWidthClass: "w-[8.5%]",
	},
};

const LEGACY_COLOR_NAMES: Record<string, string> = {
	Шоколадний: "Какао",
	"Сіро-блакитний": "Димчасто-блакитний",
	Бордовий: "Бордо",
	Бежевий: "Натуральний льон",
	"Димчасто-синій": "Сталевий синій",
	Хвойний: "Хвойний зелений",
};

function normalizeColorName(name: unknown): string {
	if (typeof name !== "string") return "";
	return LEGACY_COLOR_NAMES[name] ?? name;
}

function buildCartItemId(
	item: Pick<
		CartItem,
		| "slug"
		| "colorMode"
		| "topColor"
		| "bottomColor"
		| "height"
		| "drawstring"
	> & { embroideryId?: string | null },
): string {
	return [
		item.slug ?? "item",
		item.colorMode ?? "single",
		item.topColor ?? "",
		item.bottomColor ?? "",
		item.height ?? "",
		item.drawstring ?? "",
		item.embroideryId ?? "none",
	].join("|");
}

function notifyCartUpdated() {
	if (typeof window !== "undefined") {
		window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT));
	}
}

export function readCart(): CartItem[] {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(CART_STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		const seen = new Set<string>();
		return parsed.map((item, idx) => {
			const normalizedTop = normalizeColorName(item.topColor);
			const normalizedBottom = normalizeColorName(item.bottomColor);
			const baseId =
				typeof item.id === "string" && item.id.length > 0
					? item.id
					: buildCartItemId({
							...item,
							topColor: normalizedTop,
							bottomColor: normalizedBottom,
						});
			const uniqueId = seen.has(baseId) ? `${baseId}#${idx}` : baseId;
			seen.add(uniqueId);
			return {
				...item,
				title:
					item.title === "Лляна піжама з кантом"
						? "Дитяча лляна піжама"
						: item.title,
				topColor: normalizedTop,
				bottomColor: normalizedBottom,
				id: uniqueId,
				embroideryId: item.embroideryId ?? null,
				quantity:
					typeof item.quantity === "number" && item.quantity > 0
						? item.quantity
						: 1,
			};
		});
	} catch {
		return [];
	}
}

function writeCart(items: CartItem[]): CartItem[] {
	if (typeof window !== "undefined") {
		try {
			window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
		} catch {
			// Ignore storage errors
		}
		notifyCartUpdated();
	}
	return items;
}

export function addToCart(
	input: Omit<CartItem, "id" | "quantity">,
): CartItem[] {
	const items = readCart();
	const id = buildCartItemId(input);

	const existing = items.find((item) => item.id === id);
	if (existing) {
		return writeCart(
			items.map((item) =>
				item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
			),
		);
	}

	return writeCart([...items, { ...input, id, quantity: 1 }]);
}

export function updateCartQuantity(id: string, delta: number): CartItem[] {
	const items = readCart()
		.map((item) =>
			item.id === id ? { ...item, quantity: item.quantity + delta } : item,
		)
		.filter((item) => item.quantity > 0);
	return writeCart(items);
}

export function clearCart(): CartItem[] {
	return writeCart([]);
}

export function getCartTotals(items: CartItem[]) {
	return items.reduce(
		(acc, item) => ({
			count: acc.count + item.quantity,
			subtotal: acc.subtotal + item.price * item.quantity,
		}),
		{ count: 0, subtotal: 0 },
	);
}

export function formatPriceUah(amount: number): string {
	return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ₴`;
}
