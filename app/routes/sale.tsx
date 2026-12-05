import { RoutePlaceholder } from "~/components/route-placeholder";
import type { Route } from "./+types/sale";

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Акційні пропозиції — Mazanka" },
		{ property: "og:title", content: "Акційні пропозиції — Mazanka" },
	];
}

export default function SalePage() {
	return (
		<RoutePlaceholder
			path="/sale"
			title="Акційні пропозиції"
			description="Сторінка-заглушка для товарів зі знижками та спеціальними пропозиціями."
		/>
	);
}
