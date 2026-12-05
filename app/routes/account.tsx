import { RoutePlaceholder } from "~/components/route-placeholder";
import type { Route } from "./+types/account";

export function meta({}: Route.MetaArgs) {
	return [{ title: "Особистий кабінет — Mazanka" }];
}

export default function AccountPage() {
	return (
		<RoutePlaceholder
			path="/account"
			title="Особистий кабінет клієнта"
			description="Сторінка-заглушка особистого кабінету та історії замовлень."
		/>
	);
}
