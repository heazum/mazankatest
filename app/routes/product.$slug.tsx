import { useState } from "react";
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
		widthClass: "w-[58px]",
	},
	{
		id: "goose",
		label: "Різдвяний гусак",
		src: "/images/embroidery-goose.png",
		widthClass: "w-[48px]",
	},
	{
		id: "pine",
		label: "Хвойна гілка",
		src: "/images/embroidery-pine.png",
		widthClass: "w-[64px]",
	},
	{
		id: "tree",
		label: "З вишивкою",
		src: "/images/embroidery-tree.png",
		widthClass: "w-[68px]",
	},
] as const;

const PRICE_UAH = 4600;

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
	const [selectedColor, setSelectedColor] = useState<string>("milk");
	const [selectedHeight, setSelectedHeight] = useState<string>("88-96 см");
	const [selectedDrawstring, setSelectedDrawstring] =
		useState<string>("З кулискою");
	const [selectedEmbroidery, setSelectedEmbroidery] = useState<string>("tree");
	const [addedNotice, setAddedNotice] = useState(false);

	const activeColor =
		FABRIC_COLORS.find((c) => c.id === selectedColor) ?? FABRIC_COLORS[3];
	const activeEmbroidery =
		EMBROIDERY_OPTIONS.find((e) => e.id === selectedEmbroidery) ??
		EMBROIDERY_OPTIONS[3];

	function handleAddToCart() {
		setAddedNotice(true);
	}

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader />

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
					{/* Product Image */}
					<div className="md:col-span-6">
						<div className="overflow-hidden bg-[#f5f5f4]">
							<img
								src="/images/product-pajama-milk.png"
								alt="Лляна піжама з кантом у молочному кольорі"
								width={696}
								height={1196}
								className="aspect-[354/608] w-full object-cover"
							/>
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
								className={cn(
									"h-[44px] text-[12px] font-normal transition-colors",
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
								className={cn(
									"h-[44px] text-[12px] font-normal transition-colors",
									colorMode === "mixed"
										? "bg-[#b1b2b5] text-[#0f172a]"
										: "border-2 border-[#b1b2b5] bg-white text-[#0f172a] hover:bg-neutral-50",
								)}
							>
								Різних кольорів
							</button>
						</div>

						{/* Fabric color */}
						<div className="mt-5">
							<div className="flex items-baseline gap-3">
								<span className="text-[16px] leading-[1.2] text-[#737373] uppercase">
									КОЛІР ТКАНИНИ
								</span>
								<span className="text-[12px] leading-[1.2] text-black">
									{activeColor.name}
								</span>
							</div>

							<div className="mt-2.5 flex flex-wrap items-center gap-[5px]">
								{FABRIC_COLORS.map((color) => {
									const isSelected = color.id === selectedColor;
									return (
										<button
											key={color.id}
											type="button"
											onClick={() => setSelectedColor(color.id)}
											aria-label={color.name}
											aria-pressed={isSelected}
											style={{ backgroundColor: color.hex }}
											className={cn(
												"h-[27px] w-[27px] rounded-full transition-transform",
												isSelected
													? "ring-2 ring-black ring-offset-1"
													: "hover:scale-105",
											)}
										/>
									);
								})}
							</div>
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
											className={cn(
												"h-[33px] w-[85px] text-[12px] font-normal text-[#0f172a] transition-colors",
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
											className={cn(
												"h-[44px] text-[12px] font-normal text-[#0f172a] transition-colors",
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
							<div className="flex items-baseline gap-3">
								<span className="text-[16px] leading-[1.2] text-[#737373] uppercase">
									ВИШИВКА
								</span>
								<span className="text-[12px] leading-[1.2] text-[#0f172a]">
									{activeEmbroidery.label}
								</span>
							</div>

							<div className="mt-2 flex items-center gap-2">
								{EMBROIDERY_OPTIONS.map((item) => {
									const isSelected = item.id === selectedEmbroidery;
									return (
										<button
											key={item.id}
											type="button"
											onClick={() => setSelectedEmbroidery(item.id)}
											aria-label={item.label}
											aria-pressed={isSelected}
											className={cn(
												"flex h-[90px] items-center justify-center bg-white p-1 transition-all",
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
							className="mt-5 flex h-[49px] w-full items-center justify-center bg-[#b1b2b5] text-[18px] font-normal tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
						>
							ДОДАТИ В КОШИК | {PRICE_UAH} ₴
						</button>

						{addedNotice ? (
							<div className="mt-3 flex items-center justify-between border border-[#b1b2b5] bg-neutral-50 px-3 py-2 text-xs text-[#0f172a]">
								<span>
									Додано: {activeColor.name}, {selectedHeight},{" "}
									{selectedDrawstring.toLowerCase()}
								</span>
								<Link
									to="/checkout"
									className="font-medium underline underline-offset-2"
								>
									До кошика
								</Link>
							</div>
						) : null}
					</div>
				</div>
			</main>
		</div>
	);
}
