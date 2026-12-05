import { RoutePlaceholder } from "~/components/route-placeholder";
import type { Route } from "./+types/embroidery";

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Індивідуальна вишивка — Mazanka" },
		{ property: "og:title", content: "Індивідуальна вишивка — Mazanka" },
	];
}

export default function EmbroideryPage() {
	return (
		<RoutePlaceholder
			path="/embroidery"
			title="Індивідуальна вишивка"
			description="Сторінка-заглушка про замовлення індивідуальної вишивки."
		/>
	);
}
