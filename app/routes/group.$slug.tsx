import { data, Link } from "react-router";
import { PajamaPreview } from "~/components/pajama-preview";
import { SiteHeader } from "~/components/site-header";
import { formatPriceUah } from "~/lib/cart";
import { fetchGroupCatalog } from "~/lib/catalog.server";
import { MILK_COLOR_HEX } from "~/lib/pajama-colors";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import type { Route } from "./+types/group.$slug";

const GROUP_TITLES: Record<string, string> = {
	all: "Увесь каталог",
	women: "Жіночий одяг",
	"women-dresses": "Жіночі сукні",
	"women-shirts": "Жіночі сорочки",
	kids: "Дитячий одяг",
	"kids-pajamas": "Дитячі піжами",
	"kids-shirts": "Дитячі сорочки",
	"kids-pants": "Дитячі штани",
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

export async function loader({ request, params, context }: Route.LoaderArgs) {
	const { supabase, headers } = createSupabaseServerClient(request, context);
	const catalog = await fetchGroupCatalog(supabase, params.slug);
	return data(
		{
			slug: params.slug,
			groupTitle: catalog.groupTitle,
			products: catalog.products,
		},
		{ headers },
	);
}

export default function GroupCatalog({ loaderData }: Route.ComponentProps) {
	const title =
		loaderData.groupTitle ??
		GROUP_TITLES[loaderData.slug] ??
		`Каталог: ${loaderData.slug}`;
	const products = loaderData.products;

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader />

			<main className="mx-auto w-full max-w-[430px] px-[18px] pb-14 md:max-w-none md:px-10 lg:px-14">
				<nav className="pt-1 pb-4 text-[12px] text-[#737373]">
					<Link to="/" className="hover:text-[#0f172a]">
						Головна
					</Link>
					{" / "}
					<span>{title}</span>
				</nav>

				<h1 className="font-serif text-3xl font-normal">{title}</h1>

				{products.length > 0 ? (
					<div className="mt-6 grid grid-cols-2 gap-[18px] md:grid-cols-4 md:gap-6">
						{products.map((product) => (
							<Link
								key={product.id}
								to={`/product/${product.slug}`}
								className="group block"
							>
								<div className="overflow-hidden bg-[#f5f5f4]">
									<PajamaPreview
										topHex={MILK_COLOR_HEX}
										bottomHex={MILK_COLOR_HEX}
										embroideryId="tree"
										hasDrawstring={product.hasDrawstring}
										alt={product.name}
										className="aspect-[354/608] w-full transition-transform duration-300 group-hover:scale-[1.02]"
									/>
								</div>
								<p className="mt-2 text-[11px] text-[#737373] uppercase">
									{product.groupName}
								</p>
								<h2 className="font-serif text-[18px] leading-snug text-[#0f172a]">
									{product.name}
								</h2>
								<p className="mt-0.5 font-serif text-[15px] text-black">
									{formatPriceUah(product.price)}
								</p>
							</Link>
						))}
					</div>
				) : (
					<div className="mt-6 border border-neutral-200 bg-neutral-50 p-6 text-center">
						<p className="font-serif text-xl text-[#0f172a]">
							У цьому розділі скоро зʼявляться вироби
						</p>
						<p className="mt-1 text-[12px] text-[#737373]">
							Зараз у каталозі доступна дитяча лляна піжама з індивідуальною
							вишивкою.
						</p>
						<Link
							to="/product/lnyana-pizhama-z-kantom"
							className="mt-4 inline-flex h-[44px] items-center justify-center bg-[#b1b2b5] px-5 text-[12px] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
						>
							Дитяча лляна піжама
						</Link>
					</div>
				)}
			</main>
		</div>
	);
}
