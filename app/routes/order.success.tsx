import { useEffect, useState } from "react";
import { Link } from "react-router";
import { SiteHeader } from "~/components/site-header";
import { formatPriceUah } from "~/lib/cart";
import type { Route } from "./+types/order.success";

interface LastOrderSummary {
	orderNumber?: string;
	orderId?: string;
	paymentId?: string;
	status?: string;
	firstName: string;
	lastName: string;
	phone: string;
	email: string;
	createAccount: boolean;
	deliveryMethod: string;
	city: string;
	deliveryDetails: string;
	paymentPurpose?: string;
	comment?: string;
	total: number;
}

export function meta({}: Route.MetaArgs) {
	return [{ title: "Замовлення оформлено — MAZANKA" }];
}

export default function OrderSuccessPage() {
	const [order, setOrder] = useState<LastOrderSummary | null>(null);

	useEffect(() => {
		try {
			const raw = window.sessionStorage.getItem("mazanka_last_order");
			if (raw) {
				setOrder(JSON.parse(raw));
			}
		} catch {
			// Ignore sessionStorage restrictions
		}
	}, []);

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader />

			<main className="mx-auto w-full max-w-[430px] px-[16px] py-8 md:max-w-none md:px-10 lg:px-14">
				<p className="text-[12px] tracking-wider text-[#737373] uppercase">
					СТАТУС: {order?.status ?? "ОФОРМЛЕНО"}
				</p>
				<h1 className="mt-1 font-serif text-[30px] leading-[1.2] font-normal">
					Замовлення оформлено
				</h1>
				<p className="mt-2 text-[13px] text-[#737373]">
					Дякуємо! Замовлення та платіж збережено зі статусом «Оформлено».
				</p>

				{order ? (
					<div className="mt-6 space-y-2 border border-neutral-200 bg-neutral-50 p-4 text-[12px]">
						{order.orderNumber ? (
							<p>
								<span className="text-[#737373]">Номер замовлення:</span>{" "}
								<span className="font-mono font-medium">
									{order.orderNumber}
								</span>
							</p>
						) : null}
						<p>
							<span className="text-[#737373]">Статус:</span>{" "}
							{order.status ?? "Оформлено"}
						</p>
						<p>
							<span className="text-[#737373]">Отримувач:</span>{" "}
							{order.firstName} {order.lastName}
						</p>
						<p>
							<span className="text-[#737373]">Телефон:</span> {order.phone}
						</p>
						<p>
							<span className="text-[#737373]">Email:</span> {order.email}
						</p>
						<p>
							<span className="text-[#737373]">Тип оформлення:</span>{" "}
							{order.createAccount ? "Із реєстрацією акаунту" : "Як гість"}
						</p>
						<p>
							<span className="text-[#737373]">Доставка:</span> {order.city},{" "}
							{order.deliveryDetails}
						</p>
						<p>
							<span className="text-[#737373]">Призначення:</span>{" "}
							{order.paymentPurpose ?? "Оплата за одяг"}
						</p>
						{order.orderId ? (
							<p className="text-[11px] text-[#737373]">
								ID замовлення (orders):{" "}
								<span className="font-mono">{order.orderId}</span>
							</p>
						) : null}
						{order.paymentId ? (
							<p className="text-[11px] text-[#737373]">
								ID платежу (payments):{" "}
								<span className="font-mono">{order.paymentId}</span>
							</p>
						) : null}
						{order.comment ? (
							<p>
								<span className="text-[#737373]">Коментар:</span>{" "}
								{order.comment}
							</p>
						) : null}
						<p className="pt-1 font-serif text-[18px] text-black">
							Сума: {formatPriceUah(order.total)}
						</p>
					</div>
				) : null}

				<div className="mt-6 flex flex-wrap gap-3">
					<Link
						to="/account"
						className="inline-flex h-[44px] items-center justify-center bg-[#b1b2b5] px-5 text-[12px] tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
					>
						Особистий кабінет
					</Link>
					<Link
						to="/"
						className="inline-flex h-[44px] items-center justify-center border-[1.5px] border-[#b1b2b5] bg-white px-5 text-[12px] text-[#0f172a] uppercase transition-colors hover:bg-neutral-50"
					>
						На головну
					</Link>
				</div>
			</main>
		</div>
	);
}
