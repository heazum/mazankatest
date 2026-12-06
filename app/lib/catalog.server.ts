import type { createSupabaseServerClient } from "./supabase.server";
import type { Json } from "./database.types";
import { FABRIC_COLORS } from "./pajama-colors";

type TypedSupabase = ReturnType<typeof createSupabaseServerClient>["supabase"];

export interface CatalogProductCard {
	id: string;
	slug: string;
	name: string;
	artikul: string | null;
	groupName: string;
	image: string;
	hasDrawstring: boolean;
	price: number;
	currency: string;
	stock: number;
}

export interface StorefrontColorOption {
	id: string;
	name: string;
	hex: string;
}

export interface StorefrontEmbroideryOption {
	id: string;
	label: string;
	src: string;
	cutoutSrc: string;
	pocketWidthClass: string;
	widthClass: string;
}

export interface StorefrontProductDetail {
	id: string;
	slug: string;
	name: string;
	description: string;
	artikul: string | null;
	groupName: string;
	images: string[];
	hasDrawstring: boolean;
	price: number;
	currency: string;
	stock: number;
	colors: StorefrontColorOption[];
	heights: string[];
	embroideries: StorefrontEmbroideryOption[];
}

const DEFAULT_EMBROIDERIES: StorefrontEmbroideryOption[] = [
	{
		id: "branch-silver",
		label: "Срібна гілочка",
		src: "/images/embroidery-branch-silver.png",
		cutoutSrc: "/images/embroidery-branch-silver-cutout.png",
		pocketWidthClass: "w-[10.5%]",
		widthClass: "w-[58px]",
	},
	{
		id: "goose",
		label: "Різдвяний гусак",
		src: "/images/embroidery-goose.png",
		cutoutSrc: "/images/embroidery-goose-cutout.png",
		pocketWidthClass: "w-[8.2%]",
		widthClass: "w-[48px]",
	},
	{
		id: "pine",
		label: "Хвойна гілка",
		src: "/images/embroidery-pine.png",
		cutoutSrc: "/images/embroidery-pine-cutout.png",
		pocketWidthClass: "w-[11%]",
		widthClass: "w-[64px]",
	},
	{
		id: "tree",
		label: "Ялинка",
		src: "/images/embroidery-tree.png",
		cutoutSrc: "/images/embroidery-tree-cutout.png",
		pocketWidthClass: "w-[8.5%]",
		widthClass: "w-[68px]",
	},
];

function hasDrawstringForProduct(slug: string, images: string[]) {
	return !(slug === "lnyana-pizhama" || images[0]?.includes("no-drawstring"));
}

function getFallbackProduct(slug: string): StorefrontProductDetail {
	const isStraight = slug === "lnyana-pizhama";
	return {
		id: isStraight ? "fallback-pajama-straight" : "fallback-pajama",
		slug: isStraight ? "lnyana-pizhama" : "lnyana-pizhama-z-kantom",
		name: isStraight
			? "Дитяча лляна піжама"
			: "Дитяча лляна піжама з куліскою",
		description: isStraight
			? "Дитяча лляна піжама ручної роботи прямого крою. Натуральний льон, вибір кольору, зросту та індивідуальної вишивки."
			: "Дитяча лляна піжама ручної роботи з куліскою на рукавах та штанах. Натуральний льон, вибір кольору, зросту та індивідуальної вишивки.",
		artikul: isStraight ? "MZK-PJ-002" : "MZK-PJ-001",
		groupName: "ПІЖАМИ",
		images: isStraight
			? [
					"/images/product-pajama-milk-no-drawstring-plain.png",
					"/images/product-pajama-brown-no-drawstring.jpg",
				]
			: ["/images/product-pajama-milk-plain.png"],
		hasDrawstring: !isStraight,
		price: 4600,
		currency: "UAH",
		stock: 12,
		colors: FABRIC_COLORS.map((c) => ({ id: c.id, name: c.name, hex: c.hex })),
		heights: ["76-88 см", "88-96 см", "96-104 см"],
		embroideries: DEFAULT_EMBROIDERIES,
	};
}

function asJsonRecord(value: Json | null | undefined): Record<string, Json | undefined> {
	if (value && typeof value === "object" && !Array.isArray(value)) {
		return value as Record<string, Json | undefined>;
	}
	return {};
}

function resolveActivePrice(
	rows: { price: number; currency: string; valid_from: string; valid_to: string | null }[] | null | undefined,
) {
	if (!rows?.length) return { price: 4600, currency: "UAH" };
	const now = Date.now();
	const active = rows
		.filter((row) => {
			const fromMs = Date.parse(row.valid_from);
			const toMs = row.valid_to ? Date.parse(row.valid_to) : Number.POSITIVE_INFINITY;
			return fromMs <= now && toMs > now;
		})
		.sort((a, b) => Date.parse(b.valid_from) - Date.parse(a.valid_from));

	const chosen = active[0] ?? rows[0];
	return {
		price: Number(chosen.price),
		currency: chosen.currency || "UAH",
	};
}

/**
 * Load active catalog groups and products for `/group/:slug` from Supabase.
 */
export async function fetchGroupCatalog(
	supabase: TypedSupabase,
	slug: string,
): Promise<{ groupTitle: string | null; products: CatalogProductCard[] }> {
	try {
		const { data: groups, error: groupErr } = await supabase
			.from("groups")
			.select("id, parent_id, slug, name")
			.eq("is_active", true)
			.order("sort", { ascending: true });

		if (groupErr || !groups?.length) {
			return { groupTitle: null, products: [] };
		}

		const targetGroup = groups.find((g) => g.slug === slug);
		const groupMap = new Map(groups.map((g) => [g.id, g]));

		let filterGroupIds: string[] | null = null;
		if (targetGroup && slug !== "all") {
			const collected = new Set<string>([targetGroup.id]);
			let added = true;
			while (added) {
				added = false;
				for (const g of groups) {
					if (g.parent_id && collected.has(g.parent_id) && !collected.has(g.id)) {
						collected.add(g.id);
						added = true;
					}
				}
			}
			filterGroupIds = Array.from(collected);
		}

		let query = supabase
			.from("products")
			.select(
				`
				id,
				slug,
				name,
				artikul,
				images,
				group_id,
				pricelist ( price, currency, valid_from, valid_to ),
				warehouse ( quantity )
			`,
			)
			.eq("is_active", true)
			.order("sort", { ascending: true });

		if (filterGroupIds) {
			query = query.in("group_id", filterGroupIds);
		}

		const { data: rows, error: prodErr } = await query;
		if (prodErr || !rows) {
			return { groupTitle: targetGroup?.name ?? null, products: [] };
		}

		const products: CatalogProductCard[] = rows.map((row) => {
			const { price, currency } = resolveActivePrice(
				Array.isArray(row.pricelist) ? row.pricelist : [],
			);
			const warehouseRows = Array.isArray(row.warehouse)
				? row.warehouse
				: row.warehouse
					? [row.warehouse]
					: [];
			const stock = warehouseRows[0]?.quantity ?? 0;

			return {
				id: row.id,
				slug: row.slug,
				name: row.name,
				artikul: row.artikul,
				groupName: groupMap.get(row.group_id)?.name ?? "ПІЖАМИ",
				image: row.images[0] || "/images/product-pajama-milk-plain.png",
				hasDrawstring: hasDrawstringForProduct(row.slug, row.images),
				price,
				currency,
				stock,
			};
		});

		return { groupTitle: targetGroup?.name ?? null, products };
	} catch {
		return { groupTitle: null, products: [] };
	}
}

/**
 * Load full product configuration (variants, prices, warehouse stock, embroidery) from Supabase.
 */
export async function fetchStorefrontProduct(
	supabase: TypedSupabase,
	slug: string,
): Promise<StorefrontProductDetail> {
	try {
		const { data: product, error } = await supabase
			.from("products")
			.select(
				`
				id,
				slug,
				name,
				description,
				images,
				artikul,
				groups ( name ),
				pricelist ( price, currency, valid_from, valid_to ),
				warehouse ( quantity )
			`,
			)
			.eq("slug", slug)
			.eq("is_active", true)
			.maybeSingle();

		if (error || !product) {
			return getFallbackProduct(slug);
		}

		const [{ data: extLinks }, { data: embLinks }] = await Promise.all([
			supabase
				.from("product_extension")
				.select(
					`
					extension_values (
						value,
						meta,
						sort,
						extension_categories ( code, is_active )
					)
				`,
				)
				.eq("id_products", product.id),
			supabase
				.from("product_embroidery")
				.select(
					`
					embroidery_types (
						code,
						name,
						photo,
						meta,
						sort,
						is_active
					)
				`,
				)
				.eq("id_products", product.id)
				.eq("is_active", true),
		]);

		const colors: StorefrontColorOption[] = [];
		const heightEntries: { value: string; sort: number }[] = [];

		const colorEntries: { id: string; name: string; hex: string; sort: number }[] = [];
		for (const link of extLinks ?? []) {
			const val = link.extension_values;
			const cat = val?.extension_categories;
			if (!val || !cat?.is_active) continue;
			const meta = asJsonRecord(val.meta);

			if (cat.code === "fabric_color") {
				colorEntries.push({
					id: typeof meta.id === "string" ? meta.id : val.value,
					name: val.value,
					hex: typeof meta.hex === "string" ? meta.hex : "#fbecdc",
					sort: val.sort,
				});
			} else if (cat.code === "height") {
				heightEntries.push({ value: val.value, sort: val.sort });
			}
		}

		colorEntries.sort((a, b) => a.sort - b.sort);
		for (const c of colorEntries) {
			colors.push({ id: c.id, name: c.name, hex: c.hex });
		}

		heightEntries.sort((a, b) => a.sort - b.sort);

		const embEntries: (StorefrontEmbroideryOption & { sort: number })[] = [];
		for (const link of embLinks ?? []) {
			const emb = link.embroidery_types;
			if (!emb?.is_active) continue;
			const meta = asJsonRecord(emb.meta);
			embEntries.push({
				id: emb.code,
				label: emb.name,
				src: emb.photo || `/images/embroidery-${emb.code}.png`,
				cutoutSrc:
					typeof meta.cutoutSrc === "string"
						? meta.cutoutSrc
						: `/images/embroidery-${emb.code}-cutout.png`,
				pocketWidthClass:
					typeof meta.pocketWidthClass === "string"
						? meta.pocketWidthClass
						: "w-[9%]",
				widthClass:
					typeof meta.widthClass === "string" ? meta.widthClass : "w-[58px]",
				sort: emb.sort,
			});
		}
		embEntries.sort((a, b) => a.sort - b.sort);

		const { price, currency } = resolveActivePrice(
			Array.isArray(product.pricelist) ? product.pricelist : [],
		);
		const warehouseRows = Array.isArray(product.warehouse)
			? product.warehouse
			: product.warehouse
				? [product.warehouse]
				: [];
		const stock = warehouseRows[0]?.quantity ?? 12;

		const groupObj = Array.isArray(product.groups)
			? product.groups[0]
			: product.groups;

		const fallback = getFallbackProduct(slug);

		return {
			id: product.id,
			slug: product.slug,
			name: product.name,
			description: product.description ?? fallback.description,
			artikul: product.artikul,
			groupName: (groupObj?.name || "ПІЖАМИ").toUpperCase(),
			images: product.images.length > 0 ? product.images : fallback.images,
			hasDrawstring: hasDrawstringForProduct(product.slug, product.images),
			price,
			currency,
			stock,
			colors: colors.length > 0 ? colors : fallback.colors,
			heights:
				heightEntries.length > 0
					? heightEntries.map((h) => h.value)
					: fallback.heights,
			embroideries:
				embEntries.length > 0
					? embEntries.map(({ sort: _sort, ...rest }) => rest)
					: DEFAULT_EMBROIDERIES,
		};
	} catch {
		return getFallbackProduct(slug);
	}
}
