import { useEffect, useState } from "react";
import { Link } from "react-router";
import { PajamaPreview } from "~/components/pajama-preview";
import { SiteHeader } from "~/components/site-header";
import {
	type CartItem,
	formatPriceUah,
	getCartTotals,
	readCart,
	updateCartQuantity,
} from "~/lib/cart";
import { MILK_COLOR_HEX } from "~/lib/pajama-colors";
import type { Route } from "./+types/cart";

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Кошик — MAZANKA" },
		{
			name: "description",
			content: "Кошик замовлення MAZANKA.",
		},
	];
}

export default function CartPage() {
	const [items, setItems] = useState<CartItem[]>([]);
	const [hydrated, setHydrated] = useState(false);

	useEffect(() => {
		const sync = () => setItems(readCart());
		sync();
		setHydrated(true);
		window.addEventListener("mazanka:cart-updated", sync);
		return () => window.removeEventListener("mazanka:cart-updated", sync);
	}, []);

	const { count, subtotal } = getCartTotals(items);

	function handleQuantityChange(id: string, delta: number) {
		setItems(updateCartQuantity(id, delta));
	}

	return (
		<div className="flex min-h-screen flex-col bg-white text-[#0f172a]">
			<SiteHeader cartCount={count} />

			<main className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-between px-[15px] pt-1 pb-6 md:max-w-none md:px-10 md:py-8 lg:px-14">
				<div>
					{/* Title: Кошик (N) */}
					<h1 className="flex items-baseline gap-1.5 font-serif text-[30px] leading-[1.2] font-normal text-[#0f172a]">
						<span>Кошик</span>
						<span className="text-[20px] text-[#737373]">({count})</span>
					</h1>

					{!hydrated ? null : items.length === 0 ? (
						<div className="mt-10 border border-neutral-200 bg-neutral-50 p-6 text-center">
							<p className="font-serif text-xl text-[#0f172a]">
								У кошику поки немає товарів
							</p>
							<p className="mt-1 text-xs text-[#737373]">
								Оберіть виріб у каталозі або налаштуйте лляну піжаму.
							</p>
							<div className="mt-5 flex flex-wrap justify-center gap-3">
								<Link
									to="/product/lnyana-pizhama-z-kantom"
									className="inline-flex h-[44px] items-center justify-center bg-[#b1b2b5] px-5 text-[12px] tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
								>
									Дитяча лляна піжама
								</Link>
								<Link
									to="/group/all"
									className="inline-flex h-[44px] items-center justify-center border-2 border-[#b1b2b5] bg-white px-5 text-[12px] text-[#0f172a] uppercase transition-colors hover:bg-neutral-50"
								>
									До каталогу
								</Link>
							</div>
						</div>
					) : (
						<ul className="mt-3 divide-y divide-neutral-100">
							{items.map((item) => {
								const colorSummary =
									item.colorMode === "mixed"
										? `${item.topColor} / ${item.bottomColor}`
										: item.topColor;
								const embroiderySummary = item.embroideryId
									? `Вишивка ${item.embroidery}`
									: "Без вишивки";
								/* Thumbnail recoloring kept for future re-enabling:
								const topHex = getFabricColorHexByName(item.topColor);
								const bottomHex = getFabricColorHexByName(
									item.colorMode === "mixed" ? item.bottomColor : item.topColor,
								);
								*/

								return (
									<li key={item.id} className="flex items-start gap-3 py-3">
										{/* Item thumbnail */}
										<Link
											to={`/product/${item.slug}`}
											className="block shrink-0"
										>
											<PajamaPreview
												topHex={MILK_COLOR_HEX}
												bottomHex={MILK_COLOR_HEX}
												embroideryId={item.embroideryId}
												hasDrawstring={item.drawstring !== "Без кулиски"}
												alt={item.title}
												className="h-[100px] w-[58px]"
											/>
										</Link>

										{/* Item details + stepper */}
										<div className="min-w-0 flex-1">
											<div className="flex items-start justify-between gap-2">
												<Link
													to={`/product/${item.slug}`}
													className="font-serif text-[18px] leading-[1.2] font-normal text-[#0f172a] hover:underline"
												>
													{item.title}
												</Link>
												<span className="shrink-0 text-[12px] leading-[1.2] text-black">
													{formatPriceUah(item.price * item.quantity)}
												</span>
											</div>

											<p className="mt-1 text-[10px] leading-[1.3] text-[#737373]">
												{colorSummary} · {item.height} ·{" "}
												{item.drawstring.toLowerCase()}
											</p>
											<p className="mt-0.5 text-[10px] leading-[1.3] text-[#737373]">
												{embroiderySummary}
											</p>

											{/* Quantity stepper */}
											<div className="mt-2.5 inline-flex h-[31px] w-[79px] items-center justify-between border border-[#b1b2b5] bg-white px-2">
												<button
													type="button"
													onClick={() => handleQuantityChange(item.id, -1)}
													aria-label="Зменшити кількість"
													className="cursor-pointer px-1 text-[18px] leading-none text-[#0f172a] transition-opacity hover:opacity-60"
												>
													-
												</button>
												<span className="text-[18px] leading-none text-[#0f172a]">
													{item.quantity}
												</span>
												<button
													type="button"
													onClick={() => handleQuantityChange(item.id, 1)}
													aria-label="Збільшити кількість"
													className="cursor-pointer px-1 text-[18px] leading-none text-[#0f172a] transition-opacity hover:opacity-60"
												>
													+
												</button>
											</div>
										</div>
									</li>
								);
							})}
						</ul>
					)}
				</div>

				{/* Footer summary + CTA */}
				{items.length > 0 ? (
					<div className="mt-10 pt-4">
						<div className="flex items-baseline justify-between">
							<span className="text-[14px] leading-[1.2] text-[#737373]">
								Разом до сплати
							</span>
							<span className="text-[20px] leading-[1.2] text-black">
								{formatPriceUah(subtotal)}
							</span>
						</div>

						<Link
							to="/checkout"
							className="mt-3 flex h-[49px] w-full items-center justify-center bg-[#b1b2b5] text-[18px] font-normal tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
						>
							ОФОРМИТИ ЗАМОВЛЕННЯ
						</Link>
					</div>
				) : null}
			</main>
		</div>
	);
}
