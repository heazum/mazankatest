import { RoutePlaceholder } from "~/components/route-placeholder";
import type { Route } from "./+types/admin";

export function meta({}: Route.MetaArgs) {
	return [{ title: "Адмін-панель — Mazanka" }];
}

export default function AdminPage() {
	return (
		<RoutePlaceholder
			path="/admin"
			title="Адмін-панель"
			description="Сторінка-заглушка адміністративного інтерфейсу керування каталогом і замовленнями."
		/>
	);
}
