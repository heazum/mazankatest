import { RoutePlaceholder } from "~/components/route-placeholder";
import type { Route } from "./+types/info.$slug";

export function meta({ params }: Route.MetaArgs) {
	return [{ title: `Інформація: ${params.slug} — Mazanka` }];
}

export function loader({ params }: Route.LoaderArgs) {
	return { slug: params.slug };
}

export default function InfoPage({ loaderData }: Route.ComponentProps) {
	return (
		<RoutePlaceholder
			path={`/info/${loaderData.slug}`}
			title={`Інформаційна сторінка: ${loaderData.slug}`}
			description="Сторінка-заглушка довідкової інформації (доставка, заміри, догляд)."
		/>
	);
}
