import { Link } from "react-router";
import { SiteHeader } from "./site-header";

const NAV_LINKS = [
	{ to: "/", label: "Вітрина" },
	{ to: "/group/kids", label: "Дитячий одяг" },
	{ to: "/product/lnyana-pizhama-z-kantom", label: "Дитяча лляна піжама" },
	{ to: "/sale", label: "Акції" },
	{ to: "/embroidery", label: "Індивідуальна вишивка" },
	{ to: "/checkout", label: "Оформлення" },
	{ to: "/order/success", label: "Статус оплати" },
	{ to: "/account", label: "Кабінет" },
	{ to: "/info/delivery", label: "Інфо" },
	{ to: "/admin", label: "Адмінка" },
];

interface RoutePlaceholderProps {
	title: string;
	description: string;
	path: string;
	details?: React.ReactNode;
}

/** Shared placeholder layout for storefront routes under construction. */
export function RoutePlaceholder({
	title,
	description,
	path,
	details,
}: RoutePlaceholderProps) {
	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader />

			<main className="mx-auto flex w-full max-w-[430px] flex-col gap-6 px-[18px] py-8 md:max-w-none md:px-10 lg:px-14">
				<header className="space-y-2 border-b border-neutral-200 pb-6">
					<p className="font-mono text-xs uppercase tracking-wider text-[#737373]">
						{path}
					</p>
					<h1 className="font-serif text-3xl font-normal">{title}</h1>
					<p className="text-sm text-[#737373]">{description}</p>
				</header>

				{details ? (
					<section className="border border-neutral-200 bg-neutral-50 p-5">
						{details}
					</section>
				) : null}

				<nav aria-label="Маршрути вітрини" className="space-y-3">
					<h2 className="text-xs font-medium tracking-wider text-[#737373] uppercase">
						Навігація по маршрутах
					</h2>
					<ul className="flex flex-wrap gap-2">
						{NAV_LINKS.map((item) => (
							<li key={item.to}>
								<Link
									to={item.to}
									className="inline-flex items-center border border-[#b1b2b5] bg-white px-3 py-1.5 text-xs text-[#0f172a] transition-colors hover:bg-neutral-100"
								>
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			</main>
		</div>
	);
}
