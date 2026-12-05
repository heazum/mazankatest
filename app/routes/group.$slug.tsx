import { Link } from "react-router";
import { SiteHeader } from "~/components/site-header";
import type { Route } from "./+types/group.$slug";

const GROUP_TITLES: Record<string, string> = {
	all: "Увесь каталог",
	women: "Жіночий одяг",
	kids: "Дитячий одяг",
	textile: "Домашній текстиль",
};

export function meta({ params }: Route.MetaArgs) {
	const title = GROUP_TITLES[params.slug] ?? params.slug;
	return [
		{ title: `${title} — MAZANKA` },
		{ property: "og:title", content: `${title} — MAZANKA` },
		{ property: "og:type", content: "website" },
	];
}

export function loader({ params }: Route.LoaderArgs) {
	return { slug: params.slug };
}

export default function GroupCatalog({ loaderData }: Route.ComponentProps) {
	const title = GROUP_TITLES[loaderData.slug] ?? `Каталог: ${loaderData.slug}`;

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader />

			<main className="mx-auto max-w-[430px] px-[18px] pb-14 md:max-w-5xl md:px-6">
				<nav className="pt-1 pb-4 text-[12px] text-[#737373]">
					<Link to="/" className="hover:text-[#0f172a]">
						Головна
					</Link>
					{" / "}
					<span>{title}</span>
				</nav>

				<h1 className="font-serif text-3xl font-normal">{title}</h1>

				<div className="mt-6 grid grid-cols-2 gap-[18px] md:grid-cols-4 md:gap-6">
					<Link
						to="/product/lnyana-pizhama-z-kantom"
						className="group block"
					>
						<div className="overflow-hidden bg-[#f5f5f4]">
							<img
								src="/images/product-pajama-milk.png"
								alt="Лляна піжама з кантом"
								width={696}
								height={1196}
								className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
							/>
						</div>
						<p className="mt-2 text-[11px] text-[#737373] uppercase">ПІЖАМИ</p>
						<h2 className="font-serif text-[18px] leading-snug text-[#0f172a]">
							Лляна піжама з кантом
						</h2>
						<p className="mt-0.5 font-serif text-[15px] text-black">4 600 ₴</p>
					</Link>
				</div>
			</main>
		</div>
	);
}
