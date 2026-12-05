import { useEffect, useState } from "react";
import { Link } from "react-router";
import { SiteHeader } from "~/components/site-header";
import { cn } from "~/lib/utils";
import type { Route } from "./+types/product.$slug";

const FABRIC_COLORS = [
	{ id: "chocolate", name: "Шоколадний", hex: "#6e4c2e" },
	{ id: "mist", name: "Сіро-блакитний", hex: "#9198a9" },
	{ id: "bordeaux", name: "Бордовий", hex: "#6c292a" },
	{ id: "milk", name: "Молочний", hex: "#fbecdc" },
	{ id: "olive", name: "Оливковий", hex: "#76683e" },
	{ id: "sand", name: "Бежевий", hex: "#e9d5c0" },
	{ id: "denim", name: "Димчасто-синій", hex: "#838ba0" },
	{ id: "pine", name: "Хвойний", hex: "#303c2d" },
	{ id: "navy", name: "Темно-синій", hex: "#373d54" },
] as const;

const HEIGHT_OPTIONS = ["76-88 см", "88-96 см", "96-104 см"] as const;

const DRAWSTRING_OPTIONS = ["З кулискою", "Без кулиски"] as const;

const EMBROIDERY_OPTIONS = [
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
] as const;

const PRICE_UAH = 4600;
const CART_STORAGE_KEY = "mazanka_cart_items";

interface SwatchRowProps {
	label: string;
	selectedId: string;
	onSelect: (id: string) => void;
}

function ColorSwatchRow({ label, selectedId, onSelect }: SwatchRowProps) {
	const activeColor =
		FABRIC_COLORS.find((c) => c.id === selectedId) ?? FABRIC_COLORS[3];

	return (
		<div>
			<div className="flex items-center gap-3">
				<span className="text-[16px] leading-[1.2] text-[#737373] uppercase">
					{label}
				</span>
				<span className="inline-flex items-center gap-1.5 text-[12px] leading-[1.2] text-black">
					<span
						className="inline-block h-2.5 w-2.5 rounded-full border border-neutral-300"
						style={{ backgroundColor: activeColor.hex }}
					/>
					{activeColor.name}
				</span>
			</div>

			<div className="mt-2.5 flex flex-wrap items-center gap-[5px]">
				{FABRIC_COLORS.map((color) => {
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

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Лляна піжама з кантом — MAZANKA" },
		{
			name: "description",
			content:
				"Дитяча лляна піжама з кантом ручної роботи. Натуральний льон, вибір кольору, зросту та індивідуальної вишивки.",
		},
		{ property: "og:title", content: "Лляна піжама з кантом — 4 600 ₴" },
		{
			property: "og:description",
			content:
				"Обери колір тканини, зріст, кулиску та вишивку. Натуральний льон MAZANKA.",
		},
		{ property: "og:image", content: "/images/product-pajama-milk.png" },
		{ property: "og:type", content: "product" },
	];
}

export function loader({ params }: Route.LoaderArgs) {
	return { slug: params.slug };
}

export default function ProductDetail(_props: Route.ComponentProps) {
	const [colorMode, setColorMode] = useState<"single" | "mixed">("single");
	const [topColorId, setTopColorId] = useState<string>("milk");
	const [bottomColorId, setBottomColorId] = useState<string>("sand");
	const [selectedHeight, setSelectedHeight] = useState<string>("88-96 см");
	const [selectedDrawstring, setSelectedDrawstring] =
		useState<string>("З кулискою");
	const [selectedEmbroidery, setSelectedEmbroidery] = useState<string | null>(
		"tree",
	);
	const [cartCount, setCartCount] = useState<number>(0);
	const [addedNotice, setAddedNotice] = useState<string | null>(null);

	useEffect(() => {
		try {
			const raw = window.localStorage.getItem(CART_STORAGE_KEY);
			if (raw) {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) setCartCount(parsed.length);
			}
		} catch {
			// Ignore storage access issues
		}
	}, []);

	const topColor =
		FABRIC_COLORS.find((c) => c.id === topColorId) ?? FABRIC_COLORS[3];
	const bottomColor =
		FABRIC_COLORS.find((c) => c.id === bottomColorId) ?? FABRIC_COLORS[5];
	const activeEmbroidery = EMBROIDERY_OPTIONS.find(
		(e) => e.id === selectedEmbroidery,
	);

	function handleAddToCart() {
		const colorLabel =
			colorMode === "single"
				? topColor.name
				: `${topColor.name} / ${bottomColor.name}`;
		const embroideryLabel = activeEmbroidery
			? `вишивка «${activeEmbroidery.label}»`
			: "без вишивки";

		const item = {
			slug: "lnyana-pizhama-z-kantom",
			title: "Лляна піжама з кантом",
			price: PRICE_UAH,
			colorMode,
			topColor: topColor.name,
			bottomColor: colorMode === "mixed" ? bottomColor.name : topColor.name,
			height: selectedHeight,
			drawstring: selectedDrawstring,
			embroidery: activeEmbroidery?.label ?? "Без вишивки",
			addedAt: new Date().toISOString(),
		};

		try {
			const raw = window.localStorage.getItem(CART_STORAGE_KEY);
			const existing = raw ? JSON.parse(raw) : [];
			const next = Array.isArray(existing) ? [...existing, item] : [item];
			window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
			window.dispatchEvent(new CustomEvent("mazanka:cart-updated"));
			setCartCount(next.length);
		} catch {
			setCartCount((prev) => prev + 1);
		}

		setAddedNotice(
			`${colorLabel}, ${selectedHeight}, ${selectedDrawstring.toLowerCase()}, ${embroideryLabel}`,
		);
	}

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader cartCount={cartCount} />

			<main className="mx-auto max-w-[430px] px-[18px] pb-12 md:max-w-5xl md:px-6">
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
					<span>Піжама</span>
				</nav>

				<div className="md:grid md:grid-cols-12 md:items-start md:gap-10">
					{/* Product Image with live pocket embroidery preview */}
					<div className="md:col-span-6">
						<div className="relative overflow-hidden bg-[#f5f5f4]">
							<img
								src="/images/product-pajama-milk-plain.png"
								alt="Лляна піжама з кантом у молочному кольорі"
								width={696}
								height={1196}
								className="aspect-[354/608] w-full object-cover"
							/>
							{activeEmbroidery ? (
								<img
									src={activeEmbroidery.cutoutSrc}
									alt=""
									aria-hidden="true"
									className={cn(
										"pointer-events-none absolute top-[41.3%] left-[37.8%] -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_1px_1.5px_rgba(60,45,25,0.28)] transition-all duration-200 select-none",
										activeEmbroidery.pocketWidthClass,
									)}
								/>
							) : null}
						</div>
					</div>

					{/* Details & Configurator */}
					<div className="mt-4 md:col-span-6 md:mt-0">
						<p className="text-[16px] leading-[1.2] tracking-[0.02em] text-[#737373] uppercase">
							ПІЖАМИ
						</p>
						<h1 className="mt-1 font-serif text-[30px] leading-[1.18] font-normal text-[#0f172a]">
							Лляна піжама з кантом
						</h1>
						<p className="mt-1 font-serif text-[18px] leading-[1.2] text-black">
							4 600 ₴
						</p>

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
								selectedId={topColorId}
								onSelect={setTopColorId}
							/>

							{colorMode === "mixed" ? (
								<ColorSwatchRow
									label="КОЛІР НИЗУ"
									selectedId={bottomColorId}
									onSelect={setBottomColorId}
								/>
							) : null}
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
								{HEIGHT_OPTIONS.map((size) => {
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

						{/* Drawstring */}
						<div className="mt-5">
							<div className="flex items-baseline gap-3">
								<span className="text-[16px] leading-[1.2] text-[#737373] uppercase">
									КУЛИСКА
								</span>
								<span className="text-[12px] leading-[1.2] text-[#0f172a]">
									{selectedDrawstring}
								</span>
							</div>

							<div className="mt-2 grid grid-cols-2 gap-3">
								{DRAWSTRING_OPTIONS.map((option) => {
									const isSelected = option === selectedDrawstring;
									return (
										<button
											key={option}
											type="button"
											onClick={() => setSelectedDrawstring(option)}
											aria-pressed={isSelected}
											className={cn(
												"h-[44px] cursor-pointer text-[12px] font-normal text-[#0f172a] transition-colors",
												isSelected
													? "bg-[#b1b2b5]"
													: "border-2 border-[#b1b2b5] bg-white hover:bg-neutral-50",
											)}
										>
											{option}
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
								{EMBROIDERY_OPTIONS.map((item) => {
									const isSelected = item.id === selectedEmbroidery;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() =>
												setSelectedEmbroidery((prev) =>
													prev === item.id ? null : item.id,
												)
											}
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
							ДОДАТИ В КОШИК | {PRICE_UAH} ₴
						</button>

						{addedNotice ? (
							<div className="mt-3 flex items-center justify-between gap-2 border border-[#b1b2b5] bg-neutral-50 px-3 py-2 text-xs text-[#0f172a]">
								<span>Додано в кошик: {addedNotice}</span>
								<Link
									to="/checkout"
									className="shrink-0 font-medium underline underline-offset-2"
								>
									Оформити
								</Link>
							</div>
						) : null}
					</div>
				</div>
			</main>
		</div>
	);
}
