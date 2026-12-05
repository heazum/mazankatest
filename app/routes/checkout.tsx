import { RoutePlaceholder } from "~/components/route-placeholder";
import type { Route } from "./+types/checkout";

export function meta({}: Route.MetaArgs) {
	return [{ title: "Оформлення замовлення — Mazanka" }];
}

export default function CheckoutPage() {
	return (
		<RoutePlaceholder
			path="/checkout"
			title="Оформлення замовлення"
			description="Сторінка-заглушка оформлення замовлення (доставка та перехід до оплати LiqPay)."
		/>
	);
}
