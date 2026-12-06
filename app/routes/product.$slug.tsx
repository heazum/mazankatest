import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import { useEffect, useState } from "react";
import { data, Link } from "react-router";
import { PajamaPreview } from "~/components/pajama-preview";
import { SiteHeader } from "~/components/site-header";
import {
	buildFavoriteId,
	readFavorites,
	toggleFavorite,
} from "~/lib/account";
import { addToCart, formatPriceUah, getCartTotals, readCart } from "~/lib/cart";
import {
	fetchStorefrontProduct,
	type StorefrontColorOption,
} from "~/lib/catalog.server";
import { MILK_COLOR_HEX } from "~/lib/pajama-colors";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import { cn } from "~/lib/utils";
import type { Route } from "./+types/product.$slug";

interface SwatchRowProps {
	label: string;
	colors: StorefrontColorOption[];
	selectedId: string;
	onSelect: (id: string) => void;
}

function ColorSwatchRow({
	label,
	colors,
	selectedId,
	onSelect,
}: SwatchRowProps) {
	const activeColor = colors.find((c) => c.id === selectedId) ?? colors[0];

	return (
		<div>
			<div className="flex items-center gap-3">
				<span className="text-[16px] leading-[1.2] text-[#737373] uppercase">
					{label}
				</span>
				{activeColor ? (
					<span className="inline-flex items-center gap-1.5 text-[12px] leading-[1.2] text-black">
						<span
							className="inline-block h-2.5 w-2.5 rounded-full border border-neutral-300"
							style={{ backgroundColor: activeColor.hex }}
						/>
						{activeColor.name}
					</span>
				) : null}
			</div>

			<div className="mt-2.5 flex flex-wrap items-center gap-[5px]">
				{colors.map((color) => {
					const isSelected = color.id === selectedId;
					return (
						<button
							key={color.id}
							type="button"
							onClick={() => onSelect(color.id)}
							title={color.name}
							aria-label={`${label}: ${color.name}`}
							aria-pressed={isSelected}
							style={{ backgroundColor: color.hex }}
							className={cn(
								"h-[27px] w-[27px] cursor-pointer rounded-full transition-transform",
								isSelected
									? "ring-2 ring-black ring-offset-1"
									: "hover:scale-105",
							)}
						/>
					);
				})}
			</div>
		</div>
	);
}

export function meta({ data: loaderData }: Route.MetaArgs) {
	const name = loaderData?.product?.name ?? "Дитяча лляна піжама";
	const price = loaderData?.product?.price ?? 4600;
	const description =
		loaderData?.product?.description ??
		"Дитяча лляна піжама ручної роботи. Натуральний льон, вибір кольору, зросту та індивідуальної вишивки.";

	return [
		{ title: `${name} — MAZANKA` },
		{
			name: "description",
			content: description,
		},
		{ property: "og:title", content: `${name} — ${formatPriceUah(price)}` },
		{
			property: "og:description",
			content:
				"Обери колір тканини, зріст, кулиску та вишивку. Натуральний льон MAZANKA.",
		},
		{ property: "og:image", content: "/images/product-pajama-milk.png" },
		{ property: "og:type", content: "product" },
	];
}

export async function loader({ request, params, context }: Route.LoaderArgs) {
	const { supabase, headers } = createSupabaseServerClient(request, context);
	const product = await fetchStorefrontProduct(supabase, params.slug);
	return data({ product }, { headers });
}

export default function ProductDetail({ loaderData }: Route.ComponentProps) {
	const { product } = loaderData;
	const [colorMode, setColorMode] = useState<"single" | "mixed">("single");
	const [topColorId, setTopColorId] = useState<string>("milk");
	const [bottomColorId, setBottomColorId] = useState<string>("sand");
	const [selectedHeight, setSelectedHeight] = useState<string>(
		product.heights[1] ?? product.heights[0] ?? "88-96 см",
	);
	const drawstringLabel = product.hasDrawstring
		? "З кулискою"
		: "Без кулиски";
	const [selectedEmbroidery, setSelectedEmbroidery] = useState<string | null>(
		product.embroideries[3]?.id ?? product.embroideries[0]?.id ?? "tree",
	);
	// Color try-on on the product photo (temporarily hidden from UI)
	// const [aiRecolorEnabled, setAiRecolorEnabled] = useState(false);
	const [cartCount, setCartCount] = useState<number>(0);
	const [addedNotice, setAddedNotice] = useState<string | null>(null);
	const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
	const [activeImageIndex, setActiveImageIndex] = useState<number>(0);

	useEffect(() => {
		setAddedNotice(null);
		setActiveImageIndex(0);
	}, [product.slug]);

	useEffect(() => {
		setCartCount(getCartTotals(readCart()).count);
		const syncFavs = () =>
			setFavoriteIds(new Set(readFavorites().map((f) => f.id)));
		syncFavs();
		window.addEventListener("mazanka:favorites-updated", syncFavs);
		return () =>
			window.removeEventListener("mazanka:favorites-updated", syncFavs);
	}, []);

	const topColor =
		product.colors.find((c) => c.id === topColorId) ?? product.colors[0];
	const bottomColor =
		product.colors.find((c) => c.id === bottomColorId) ?? product.colors[0];
	// const previewBottomHex =
	// 	colorMode === "single" ? topColor.hex : bottomColor.hex;
	const activeEmbroidery = product.embroideries.find(
		(e) => e.id === selectedEmbroidery,
	);

	const currentFavoriteConfig = {
		slug: product.slug,
		title: product.name,
		price: product.price,
		colorMode,
		topColor: topColor.name,
		bottomColor: colorMode === "mixed" ? bottomColor.name : topColor.name,
		height: selectedHeight,
		drawstring: drawstringLabel,
		embroidery: activeEmbroidery?.label ?? "Без вишивки",
		embroideryId: activeEmbroidery?.id ?? null,
	};
	const isFavorited = favoriteIds.has(buildFavoriteId(currentFavoriteConfig));

	function handleToggleFavorite() {
		const { items } = toggleFavorite(currentFavoriteConfig);
		setFavoriteIds(new Set(items.map((f) => f.id)));
	}

	function handleAddToCart() {
		const colorLabel =
			colorMode === "single"
				? topColor.name
				: `${topColor.name} / ${bottomColor.name}`;
		const embroideryLabel = activeEmbroidery
			? `вишивка «${activeEmbroidery.label}»`
			: "без вишивки";

		const nextItems = addToCart({
			slug: product.slug,
			title: product.name,
			price: product.price,
			colorMode,
			topColor: topColor.name,
			bottomColor: colorMode === "mixed" ? bottomColor.name : topColor.name,
			height: selectedHeight,
			drawstring: drawstringLabel,
			embroidery: activeEmbroidery?.label ?? "Без вишивки",
			embroideryId: activeEmbroidery?.id ?? null,
		});

		setCartCount(getCartTotals(nextItems).count);
		setAddedNotice(`${colorLabel}, ${selectedHeight}, ${embroideryLabel}`);
	}

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader cartCount={cartCount} />

			<main className="mx-auto w-full max-w-[430px] px-[18px] pb-12 md:max-w-none md:px-10 lg:px-14">
				{/* Breadcrumbs */}
				<nav
					aria-label="Хлібні крихти"
					className="pt-1 pb-2 text-[12px] leading-[1.2] text-[#737373]"
				>
					<Link to="/" className="hover:text-[#0f172a]">
						Головна
					</Link>
					{" / "}
					<Link to="/group/all" className="hover:text-[#0f172a]">
						Одяг
					</Link>
					{" / "}
					<Link to="/group/kids" className="hover:text-[#0f172a]">
						Дитячий
					</Link>
					{" / "}
					<span>{product.name}</span>
				</nav>

				<div className="md:grid md:grid-cols-12 md:items-start md:gap-10 lg:gap-14">
					{/* Product Image Gallery with live pocket embroidery preview */}
					<div className="md:col-span-6 lg:col-span-5">
						<div className="relative">
							{activeImageIndex === 0 ? (
								/* Recoloring logic kept ready when checkbox is re-enabled:
									topHex={aiRecolorEnabled ? topColor.hex : MILK_COLOR_HEX}
									bottomHex={aiRecolorEnabled ? previewBottomHex : MILK_COLOR_HEX}
								*/
								<PajamaPreview
									topHex={MILK_COLOR_HEX}
									bottomHex={MILK_COLOR_HEX}
									embroideryId={selectedEmbroidery}
									hasDrawstring={product.hasDrawstring}
									alt={`${product.name} (${topColor.name})`}
									className="aspect-[354/608] w-full"
								/>
							) : (
								<div className="aspect-[354/608] w-full overflow-hidden bg-[#f5f5f4]">
									<img
										src={
											product.images[activeImageIndex] ?? product.images[0]
										}
										alt={`${product.name} — фото ${activeImageIndex + 1}`}
										className="h-full w-full object-cover"
									/>
								</div>
							)}

							{product.images.length > 1 ? (
								<>
									<button
										type="button"
										onClick={() =>
											setActiveImageIndex((prev) =>
												prev === 0 ? product.images.length - 1 : prev - 1,
											)
										}
										aria-label="Попереднє фото"
										className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#0f172a] shadow-sm transition-colors hover:bg-white"
									>
										<ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
									</button>
									<button
										type="button"
										onClick={() =>
											setActiveImageIndex((prev) =>
												(prev + 1) % product.images.length,
											)
										}
										aria-label="Наступне фото"
										className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-[#0f172a] shadow-sm transition-colors hover:bg-white"
									>
										<ChevronRight className="h-4 w-4" strokeWidth={1.6} />
									</button>
								</>
							) : null}
						</div>

						{product.images.length > 1 ? (
							<div className="mt-2.5 flex items-center gap-2">
								{product.images.map((imgSrc, idx) => {
									const isActive = idx === activeImageIndex;
									return (
										<button
											key={imgSrc}
											type="button"
											onClick={() => setActiveImageIndex(idx)}
											aria-label={`Фото ${idx + 1}`}
											aria-pressed={isActive}
											className={cn(
												"w-[54px] cursor-pointer overflow-hidden border transition-all",
												isActive
													? "border-black ring-1 ring-black"
													: "border-neutral-200 opacity-75 hover:opacity-100",
											)}
										>
											{idx === 0 ? (
												<PajamaPreview
													topHex={MILK_COLOR_HEX}
													bottomHex={MILK_COLOR_HEX}
													embroideryId={selectedEmbroidery}
													hasDrawstring={product.hasDrawstring}
													alt={`${product.name} — мініатюра 1`}
													className="aspect-[354/608] w-full"
												/>
											) : (
												<img
													src={imgSrc}
													alt={`${product.name} — мініатюра ${idx + 1}`}
													className="aspect-[354/608] w-full object-cover"
												/>
											)}
										</button>
									);
								})}
							</div>
						) : null}
					</div>

					{/* Details & Configurator */}
					<div className="mt-4 md:col-span-6 md:mt-0 lg:col-span-7">
						<div className="flex items-center justify-between gap-2">
							<p className="text-[16px] leading-[1.2] tracking-[0.02em] text-[#737373] uppercase">
								{product.groupName}
							</p>
							<button
								type="button"
								onClick={handleToggleFavorite}
								aria-pressed={isFavorited}
								className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-[#0f172a] transition-opacity hover:opacity-75"
							>
								<Heart
									className={cn(
										"h-4 w-4 transition-colors",
										isFavorited
											? "fill-[#6c292a] text-[#6c292a]"
											: "text-[#0f172a]",
									)}
									strokeWidth={1.5}
								/>
								<span>{isFavorited ? "В обраному" : "Додати в обране"}</span>
							</button>
						</div>
						<h1 className="mt-1 font-serif text-[30px] leading-[1.18] font-normal text-[#0f172a]">
							{product.name}
						</h1>
						<div className="mt-1 flex items-baseline gap-3">
							<p className="font-serif text-[18px] leading-[1.2] text-black">
								{formatPriceUah(product.price)}
							</p>
							{product.artikul ? (
								<span className="text-[11px] text-[#737373]">
									Арт. {product.artikul}
								</span>
							) : null}
						</div>

						{/* Color mode */}
						<div className="mt-4 grid grid-cols-2 gap-3">
							<button
								type="button"
								onClick={() => setColorMode("single")}
								aria-pressed={colorMode === "single"}
								className={cn(
									"h-[44px] cursor-pointer text-[12px] font-normal transition-colors",
									colorMode === "single"
										? "bg-[#b1b2b5] text-[#0f172a]"
										: "border-2 border-[#b1b2b5] bg-white text-[#0f172a] hover:bg-neutral-50",
								)}
							>
								Одного кольору
							</button>
							<button
								type="button"
								onClick={() => setColorMode("mixed")}
								aria-pressed={colorMode === "mixed"}
								className={cn(
									"h-[44px] cursor-pointer text-[12px] font-normal transition-colors",
									colorMode === "mixed"
										? "bg-[#b1b2b5] text-[#0f172a]"
										: "border-2 border-[#b1b2b5] bg-white text-[#0f172a] hover:bg-neutral-50",
								)}
							>
								Різних кольорів
							</button>
						</div>

						{/* Fabric color(s) */}
						<div className="mt-5 space-y-4">
							<ColorSwatchRow
								label={
									colorMode === "single" ? "КОЛІР ТКАНИНИ" : "КОЛІР ВЕРХУ"
								}
								colors={product.colors}
								selectedId={topColorId}
								onSelect={setTopColorId}
							/>

							{colorMode === "mixed" ? (
								<ColorSwatchRow
									label="КОЛІР НИЗУ"
									colors={product.colors}
									selectedId={bottomColorId}
									onSelect={setBottomColorId}
								/>
							) : null}

							{/* Color try-on checkbox kept in code for future re-enabling:
							<label className="inline-flex cursor-pointer items-center gap-2 pt-0.5 text-[12px] text-[#737373] select-none hover:text-[#0f172a]">
								<input
									type="checkbox"
									checked={aiRecolorEnabled}
									onChange={(e) => setAiRecolorEnabled(e.target.checked)}
									className="h-4 w-4 cursor-pointer accent-[#0f172a]"
								/>
								<span>Приміряти колір на фото</span>
							</label>
							*/}
						</div>

						{/* Height */}
						<div className="mt-5">
							<div className="flex items-baseline gap-3">
								<span className="text-[16px] leading-[1.2] text-[#737373] uppercase">
									ЗРІСТ
								</span>
								<span className="text-[12px] leading-[1.2] text-[#0f172a]">
									{selectedHeight}
								</span>
							</div>

							<div className="mt-2 flex flex-wrap gap-[5px]">
								{product.heights.map((size) => {
									const isSelected = size === selectedHeight;
									return (
										<button
											key={size}
											type="button"
											onClick={() => setSelectedHeight(size)}
											aria-pressed={isSelected}
											className={cn(
												"h-[33px] w-[85px] cursor-pointer text-[12px] font-normal text-[#0f172a] transition-colors",
												isSelected
													? "border-2 border-[#b1b2b5] bg-[#b1b2b5]"
													: "border-2 border-[#b1b2b5] bg-white hover:bg-neutral-50",
											)}
										>
											{size}
										</button>
									);
								})}
							</div>
						</div>

						{/* Embroidery */}
						<div className="mt-5">
							<div className="flex items-baseline justify-between gap-3">
								<div className="flex items-baseline gap-3">
									<span className="text-[16px] leading-[1.2] text-[#737373] uppercase">
										ВИШИВКА
									</span>
									<span className="text-[12px] leading-[1.2] text-[#0f172a]">
										{activeEmbroidery
											? `З вишивкою · ${activeEmbroidery.label}`
											: "Без вишивки"}
									</span>
								</div>

								{selectedEmbroidery !== null ? (
									<button
										type="button"
										onClick={() => setSelectedEmbroidery(null)}
										className="cursor-pointer text-[11px] text-[#737373] underline underline-offset-2 hover:text-[#0f172a]"
									>
										Без вишивки
									</button>
								) : null}
							</div>

							<div className="mt-2 flex items-center gap-2">
								{product.embroideries.map((item) => {
									const isSelected = item.id === selectedEmbroidery;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() => {
												setSelectedEmbroidery((prev) =>
													prev === item.id ? null : item.id,
												);
												setActiveImageIndex(0);
											}}
											title={item.label}
											aria-label={item.label}
											aria-pressed={isSelected}
											className={cn(
												"flex h-[90px] cursor-pointer items-center justify-center bg-white p-1 transition-all",
												item.widthClass,
												isSelected
													? "border border-black"
													: "border border-transparent hover:border-neutral-300",
											)}
										>
											<img
												src={item.src}
												alt={item.label}
												className="max-h-full max-w-full object-contain"
											/>
										</button>
									);
								})}
							</div>
						</div>

						{/* Add to cart CTA */}
						<button
							type="button"
							onClick={handleAddToCart}
							className="mt-5 flex h-[49px] w-full cursor-pointer items-center justify-center bg-[#b1b2b5] text-[18px] font-normal tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
						>
							ДОДАТИ В КОШИК | {formatPriceUah(product.price)}
						</button>

						{addedNotice ? (
							<div className="mt-3 flex items-center justify-between gap-2 border border-[#b1b2b5] bg-neutral-50 px-3 py-2 text-xs text-[#0f172a]">
								<span>Додано в кошик: {addedNotice}</span>
								<Link
									to="/cart"
									className="shrink-0 font-medium underline underline-offset-2"
								>
									Перейти в кошик
								</Link>
							</div>
						) : null}
					</div>
				</div>
			</main>
		</div>
	);
}
