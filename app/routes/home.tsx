import { data, Link } from "react-router";
import { CircleArrowIcon } from "~/components/circle-arrow-icon";
import { SiteHeader } from "~/components/site-header";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "MAZANKA — Лляний одяг та домашній текстиль" },
		{
			name: "description",
			content:
				"Натуральні тканини і домашній затишок. Лляний одяг для жінок і дітей, домашній текстиль та індивідуальна вишивка.",
		},
		{
			property: "og:title",
			content: "MAZANKA — Натуральні тканини і домашній затишок",
		},
		{
			property: "og:description",
			content:
				"Лляний одяг та домашній текстиль з натурального льону з індивідуальною вишивкою.",
		},
		{ property: "og:image", content: "/images/hero-linen.png" },
		{ property: "og:type", content: "website" },
	];
}

export async function loader({ request, context }: Route.LoaderArgs) {
	const { supabase, headers } = createSupabaseServerClient(request, context);
	await supabase.auth.getSession();

	return data({ ok: true }, { headers });
}

export default function Home() {
	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader />

			<main className="mx-auto w-full max-w-[430px] px-[18px] pb-14 md:max-w-none md:px-10 lg:px-14">
				{/* Hero */}
				<section className="pt-2 md:grid md:grid-cols-12 md:items-center md:gap-10 md:py-8">
					<div className="md:col-span-6">
						<div className="overflow-hidden bg-[#f5f5f4]">
							<img
								src="/images/hero-linen.png"
								alt="Натуральна лляна подушка з вишивкою ялинки"
								width={710}
								height={1200}
								className="aspect-[353/596] w-full object-cover md:aspect-[4/4.5] md:max-h-[78vh]"
							/>
						</div>
					</div>

					<div className="mt-4 flex flex-col items-center text-center md:col-span-6 md:mt-0">
						<h1 className="font-serif text-[37px] leading-[1.16] font-normal tracking-[-0.01em] text-[#0f172a] md:text-5xl">
							Натуральні тканини{" "}
							<span className="block">
								і <em className="italic">домашній затишок</em>
							</span>
						</h1>

						<Link
							to="/group/all"
							className="mt-4 inline-flex h-[49px] w-[212px] items-center justify-center bg-[#b1b2b5] text-[18px] font-normal tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
						>
							ДО КАТАЛОГУ
						</Link>
					</div>
				</section>

				{/* Sections */}
				<section id="sections" className="mt-6 md:mt-12">
					<h2 className="text-center text-[16px] font-normal tracking-[0.04em] text-[#737373] uppercase">
						РОЗДІЛИ
					</h2>

					<div className="mt-4 grid grid-cols-2 gap-[18px] md:grid-cols-3 md:gap-6">
						<Link to="/group/women" className="group block">
							<div className="overflow-hidden bg-[#f7f4ef]">
								<img
									src="/images/category-women.png"
									alt="Жіночий одяг"
									width={386}
									height={490}
									className="aspect-[163/207] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
								/>
							</div>
							<div className="mt-2 flex items-center gap-2">
								<span className="font-serif text-[16px] leading-[1.2] text-black">
									Жіночий одяг
								</span>
								<CircleArrowIcon className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
							</div>
						</Link>

						<Link to="/group/kids" className="group block">
							<div className="overflow-hidden bg-[#f7f4ef]">
								<img
									src="/images/category-kids.png"
									alt="Дитячий одяг"
									width={374}
									height={476}
									className="aspect-[163/207] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
								/>
							</div>
							<div className="mt-2 flex items-center gap-2">
								<span className="font-serif text-[16px] leading-[1.2] text-black">
									Дитячий одяг
								</span>
								<CircleArrowIcon className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
							</div>
						</Link>

						<Link
							to="/group/textile"
							className="group col-span-2 block md:col-span-1"
						>
							<div className="overflow-hidden bg-[#f7f4ef]">
								<img
									src="/images/category-textile.png"
									alt="Домашній текстиль"
									width={798}
									height={292}
									className="aspect-[350/128] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] md:aspect-[163/207]"
								/>
							</div>
							<div className="mt-2 flex items-center justify-center gap-2 md:justify-start">
								<span className="font-serif text-[16px] leading-[1.2] text-black">
									Домашній текстиль
								</span>
								<CircleArrowIcon className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
							</div>
						</Link>
					</div>
				</section>
			</main>
		</div>
	);
}
