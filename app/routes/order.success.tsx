import { RoutePlaceholder } from "~/components/route-placeholder";
import type { Route } from "./+types/order.success";

export function meta({}: Route.MetaArgs) {
	return [{ title: "Статус оплати замовлення — Mazanka" }];
}

export default function OrderSuccessPage() {
	return (
		<RoutePlaceholder
			path="/order/success"
			title="Статус замовлення після оплати"
			description="Сторінка-заглушка результату оплати LiqPay."
		/>
	);
}
