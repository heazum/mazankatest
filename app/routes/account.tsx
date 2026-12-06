import { zodResolver } from "@hookform/resolvers/zod";
import { Heart, Package, Trash2, User } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router";
import { z } from "zod";
import { PajamaPreview } from "~/components/pajama-preview";
import {
	extractLocalPhoneDigits,
	getCountryPhoneConfig,
	PhoneInput,
} from "~/components/phone-input";
import { SiteHeader } from "~/components/site-header";
import {
	type FavoriteItem,
	type OrderRecord,
	readFavorites,
	readOrders,
	readProfile,
	removeFavorite,
	saveProfile,
	toggleFavorite,
} from "~/lib/account";
import { addToCart, formatPriceUah } from "~/lib/cart";
import { MILK_COLOR_HEX } from "~/lib/pajama-colors";
import {
	fetchCustomerOrdersFromSupabase,
	syncProfileToSupabase,
} from "~/lib/supabase-orders";
import { cn } from "~/lib/utils";
import type { Route } from "./+types/account";

type AccountTab = "profile" | "orders" | "favorites";

const DELIVERY_LABELS: Record<string, string> = {
	"nova-poshta-branch": "Нова Пошта — відділення / поштомат",
	"nova-poshta-courier": "Нова Пошта — курʼєром",
	ukrposhta: "Укрпошта — у відділення",
};

const profileSchema = z
	.object({
		firstName: z.string().trim().min(2, "Вкажіть імʼя"),
		lastName: z.string().trim().min(2, "Вкажіть прізвище"),
		phoneCountry: z.string(),
		phone: z.string(),
		email: z.string().trim().email("Вкажіть коректну електронну пошту"),
		defaultDeliveryMethod: z
			.enum(["nova-poshta-branch", "nova-poshta-courier", "ukrposhta"])
			.optional(),
		defaultCity: z.string().trim().optional(),
		defaultDeliveryDetails: z.string().trim().optional(),
	})
	.superRefine((val, ctx) => {
		if (val.phone.trim().length > 0) {
			const country = getCountryPhoneConfig(val.phoneCountry);
			const digits = extractLocalPhoneDigits(val.phone, country);
			if (
				digits.length < country.minDigits ||
				digits.length > country.maxDigits
			) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ["phone"],
					message: `Вкажіть коректний номер (${country.dialCode} ${country.placeholder})`,
				});
			}
		}
	});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Особистий кабінет — MAZANKA" },
		{
			name: "description",
			content:
				"Особисті дані, історія замовлень та обрані товари клієнта MAZANKA.",
		},
	];
}

export default function AccountPage() {
	const [activeTab, setActiveTab] = useState<AccountTab>("profile");
	const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
	const [orders, setOrders] = useState<OrderRecord[]>([]);
	const [savedMessage, setSavedMessage] = useState(false);
	const [notice, setNotice] = useState<string | null>(null);

	const {
		register,
		control,
		handleSubmit,
		reset,
		watch,
		setValue,
		formState: { errors },
	} = useForm<ProfileFormValues>({
		resolver: zodResolver(profileSchema),
		defaultValues: {
			firstName: "",
			lastName: "",
			phoneCountry: "UA",
			phone: "",
			email: "",
			defaultDeliveryMethod: undefined,
			defaultCity: "",
			defaultDeliveryDetails: "",
		},
	});

	useEffect(() => {
		const loadAll = () => {
			const prof = readProfile();
			reset(prof);
			setFavorites(readFavorites());
			const localOrders = readOrders();
			setOrders(localOrders);

			if (prof.email.trim()) {
				void fetchCustomerOrdersFromSupabase(prof.email).then((dbOrders) => {
					if (dbOrders && dbOrders.length > 0) {
						setOrders(dbOrders);
					}
				});
			}
		};
		loadAll();

		window.addEventListener("mazanka:favorites-updated", loadAll);
		window.addEventListener("mazanka:orders-updated", loadAll);
		return () => {
			window.removeEventListener("mazanka:favorites-updated", loadAll);
			window.removeEventListener("mazanka:orders-updated", loadAll);
		};
	}, [reset]);

	const phoneCountry = watch("phoneCountry");
	const defaultDeliveryMethod = watch("defaultDeliveryMethod");

	function onSaveProfile(values: ProfileFormValues) {
		const saved = saveProfile({
			firstName: values.firstName,
			lastName: values.lastName,
			phoneCountry: values.phoneCountry,
			phone: values.phone,
			email: values.email,
			defaultDeliveryMethod: values.defaultDeliveryMethod,
			defaultCity: values.defaultCity ?? "",
			defaultDeliveryDetails: values.defaultDeliveryDetails ?? "",
		});
		void syncProfileToSupabase(saved);
		setSavedMessage(true);
		setTimeout(() => setSavedMessage(false), 3000);
	}

	function handleAddFavoriteToCart(item: FavoriteItem) {
		addToCart({
			slug: item.slug,
			title: item.title,
			price: item.price,
			colorMode: item.colorMode,
			topColor: item.topColor,
			bottomColor: item.bottomColor,
			height: item.height,
			drawstring: item.drawstring,
			embroidery: item.embroidery,
			embroideryId: item.embroideryId,
		});
		setNotice(`«${item.title}» додано в кошик`);
		setTimeout(() => setNotice(null), 3000);
	}

	function handleQuickSaveSampleFavorite() {
		const { items } = toggleFavorite({
			slug: "lnyana-pizhama-z-kantom",
			title: "Дитяча лляна піжама",
			price: 4600,
			colorMode: "single",
			topColor: "Молочний",
			bottomColor: "Молочний",
			height: "88-96 см",
			drawstring: "З кулискою",
			embroidery: "Ялинка",
			embroideryId: "tree",
		});
		setFavorites(items);
	}

	function handleRepeatOrder(order: OrderRecord) {
		for (const item of order.items) {
			for (let i = 0; i < item.quantity; i++) {
				addToCart({
					slug: item.slug,
					title: item.title,
					price: item.price,
					colorMode: item.colorMode,
					topColor: item.topColor,
					bottomColor: item.bottomColor,
					height: item.height,
					drawstring: item.drawstring,
					embroidery: item.embroidery,
					embroideryId: item.embroideryId,
				});
			}
		}
		setNotice(`Товари із замовлення ${order.id} додано в кошик`);
		setTimeout(() => setNotice(null), 3000);
	}

	const inputClass =
		"h-[42px] w-full border-[1.5px] border-[#b1b2b5] bg-white px-3 text-[12px] text-[#0f172a] placeholder:text-[#737373] focus:border-[#0f172a] focus:outline-none";

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader />

			<main className="mx-auto w-full max-w-[430px] px-[16px] pt-1 pb-14 md:max-w-none md:px-10 md:py-8 lg:px-14">
				<nav
					aria-label="Хлібні крихти"
					className="text-[11px] leading-[1.2] text-[#737373]"
				>
					<Link to="/" className="hover:text-[#0f172a]">
						Головна
					</Link>
					{" / "}
					<span>Особистий кабінет</span>
				</nav>

				<h1 className="mt-1 font-serif text-[30px] leading-[1.2] font-normal">
					Особистий кабінет
				</h1>

				{/* Navigation Tabs */}
				<div className="mt-4 grid grid-cols-3 gap-2">
					<button
						type="button"
						onClick={() => setActiveTab("profile")}
						aria-pressed={activeTab === "profile"}
						className={cn(
							"flex h-[42px] cursor-pointer items-center justify-center gap-1.5 px-2 text-[12px] transition-colors",
							activeTab === "profile"
								? "border-[1.5px] border-[#0f172a] bg-[#b1b2b5] font-medium"
								: "border-[1.5px] border-[#b1b2b5] bg-white hover:bg-neutral-50",
						)}
					>
						<User className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
						<span>Профіль</span>
					</button>

					<button
						type="button"
						onClick={() => setActiveTab("orders")}
						aria-pressed={activeTab === "orders"}
						className={cn(
							"flex h-[42px] cursor-pointer items-center justify-center gap-1.5 px-2 text-[12px] transition-colors",
							activeTab === "orders"
								? "border-[1.5px] border-[#0f172a] bg-[#b1b2b5] font-medium"
								: "border-[1.5px] border-[#b1b2b5] bg-white hover:bg-neutral-50",
						)}
					>
						<Package className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
						<span>Замовлення ({orders.length})</span>
					</button>

					<button
						type="button"
						onClick={() => setActiveTab("favorites")}
						aria-pressed={activeTab === "favorites"}
						className={cn(
							"flex h-[42px] cursor-pointer items-center justify-center gap-1.5 px-2 text-[12px] transition-colors",
							activeTab === "favorites"
								? "border-[1.5px] border-[#0f172a] bg-[#b1b2b5] font-medium"
								: "border-[1.5px] border-[#b1b2b5] bg-white hover:bg-neutral-50",
						)}
					>
						<Heart className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
						<span>Обране ({favorites.length})</span>
					</button>
				</div>

				{notice ? (
					<div className="mt-4 flex items-center justify-between border border-[#b1b2b5] bg-neutral-50 px-3 py-2 text-[12px]">
						<span>{notice}</span>
						<Link to="/cart" className="font-medium underline underline-offset-2">
							У кошик
						</Link>
					</div>
				) : null}

				{/* Tab 1: Personal Info */}
				{activeTab === "profile" ? (
					<form
						onSubmit={handleSubmit(onSaveProfile)}
						noValidate
						className="mt-6 space-y-5"
					>
						<section>
							<h2 className="text-[14px] text-[#737373] uppercase">
								ОСОБИСТІ ДАНІ
							</h2>

							<div className="mt-2.5 grid grid-cols-2 gap-3">
								<div>
									<input
										type="text"
										placeholder="Імʼя"
										aria-label="Імʼя"
										{...register("firstName")}
										className={inputClass}
									/>
									{errors.firstName ? (
										<p className="mt-1 text-[11px] text-[#991b1b]">
											{errors.firstName.message}
										</p>
									) : null}
								</div>

								<div>
									<input
										type="text"
										placeholder="Прізвище"
										aria-label="Прізвище"
										{...register("lastName")}
										className={inputClass}
									/>
									{errors.lastName ? (
										<p className="mt-1 text-[11px] text-[#991b1b]">
											{errors.lastName.message}
										</p>
									) : null}
								</div>
							</div>

							<div className="mt-2.5">
								<Controller
									name="phone"
									control={control}
									render={({ field }) => (
										<PhoneInput
											countryCode={phoneCountry}
											value={field.value}
											onCountryChange={(code) =>
												setValue("phoneCountry", code)
											}
											onValueChange={field.onChange}
											onBlur={field.onBlur}
										/>
									)}
								/>
								{errors.phone ? (
									<p className="mt-1 text-[11px] text-[#991b1b]">
										{errors.phone.message}
									</p>
								) : null}
							</div>

							<div className="mt-2.5">
								<input
									type="email"
									placeholder="Електронна пошта"
									aria-label="Електронна пошта"
									{...register("email")}
									className={inputClass}
								/>
								{errors.email ? (
									<p className="mt-1 text-[11px] text-[#991b1b]">
										{errors.email.message}
									</p>
								) : null}
							</div>
						</section>

						<section>
							<h2 className="text-[14px] text-[#737373] uppercase">
								АДРЕСА ДОСТАВКИ ЗА ЗАМОВЧУВАННЯМ
							</h2>

							<div className="mt-2.5 space-y-2">
								{(
									[
										"nova-poshta-branch",
										"nova-poshta-courier",
										"ukrposhta",
									] as const
								).map((methodId) => {
									const isSelected = defaultDeliveryMethod === methodId;
									return (
										<button
											key={methodId}
											type="button"
											onClick={() =>
												setValue("defaultDeliveryMethod", methodId)
											}
											className={cn(
												"flex h-[42px] w-full cursor-pointer items-center gap-2 px-3 text-left text-[12px] transition-colors",
												isSelected
													? "border-[1.5px] border-[#0f172a] bg-[#b1b2b5] font-medium"
													: "border-[1.5px] border-[#b1b2b5] bg-white hover:bg-neutral-50",
											)}
										>
											<span
												className={cn(
													"inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-full border",
													isSelected ? "border-[#0f172a]" : "border-[#737373]",
												)}
											>
												{isSelected ? (
													<span className="h-1.5 w-1.5 rounded-full bg-[#0f172a]" />
												) : null}
											</span>
											<span>{DELIVERY_LABELS[methodId]}</span>
										</button>
									);
								})}
							</div>

							<div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
								<input
									type="text"
									placeholder="Місто / населений пункт"
									aria-label="Місто"
									{...register("defaultCity")}
									className={inputClass}
								/>
								<input
									type="text"
									placeholder="Номер відділення або адреса"
									aria-label="Відділення або адреса"
									{...register("defaultDeliveryDetails")}
									className={inputClass}
								/>
							</div>
						</section>

						<button
							type="submit"
							className="flex h-[49px] w-full cursor-pointer items-center justify-center bg-[#b1b2b5] text-[16px] tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
						>
							ЗБЕРЕГТИ ЗМІНИ
						</button>

						{savedMessage ? (
							<p className="border border-[#b1b2b5] bg-neutral-50 px-3 py-2 text-[12px] text-[#0f172a]">
								Особисті дані збережено. Тепер вони автоматично підставлятимуться
								під час оформлення замовлення.
							</p>
						) : null}
					</form>
				) : null}

				{/* Tab 2: Order History */}
				{activeTab === "orders" ? (
					<section className="mt-6 space-y-4">
						{orders.length === 0 ? (
							<div className="border border-neutral-200 bg-neutral-50 p-6 text-center">
								<p className="font-serif text-xl">
									У вас ще немає замовлень
								</p>
								<p className="mt-1 text-[12px] text-[#737373]">
									Оформлені замовлення автоматично зʼявляться в цьому розділі.
								</p>
								<Link
									to="/product/lnyana-pizhama-z-kantom"
									className="mt-4 inline-flex h-[44px] items-center justify-center bg-[#b1b2b5] px-5 text-[12px] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
								>
									Перейти до каталогу
								</Link>
							</div>
						) : (
							orders.map((order) => (
								<article
									key={order.id}
									className="border border-neutral-200 p-4"
								>
									<div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
										<div>
											<p className="font-mono text-[12px] font-medium text-[#0f172a]">
												{order.id}
											</p>
											<p className="text-[11px] text-[#737373]">
												{new Date(order.createdAt).toLocaleDateString("uk-UA", {
													day: "2-digit",
													month: "long",
													year: "numeric",
												})}
											</p>
										</div>
										<span className="bg-neutral-100 px-2.5 py-1 text-[11px] text-[#0f172a]">
											{order.status}
										</span>
									</div>

									{order.items.length > 0 ? (
										<ul className="mt-3 space-y-2.5">
											{order.items.map((item) => (
												<li
													key={item.id}
													className="flex items-start gap-2.5"
												>
													<PajamaPreview
														topHex={MILK_COLOR_HEX}
														bottomHex={MILK_COLOR_HEX}
														embroideryId={item.embroideryId}
														hasDrawstring={item.drawstring !== "Без кулиски"}
														alt={item.title}
														className="h-[64px] w-[38px] shrink-0"
													/>
													<div className="min-w-0 flex-1">
														<p className="font-serif text-[16px] leading-tight">
															{item.title}
														</p>
														<p className="mt-0.5 text-[11px] text-[#737373]">
															{item.colorMode === "mixed"
																? `${item.topColor} / ${item.bottomColor}`
																: item.topColor}{" "}
															· {item.height} · {item.drawstring.toLowerCase()}{" "}
															·{" "}
															{item.embroideryId
																? `Вишивка ${item.embroidery}`
																: "Без вишивки"}
														</p>
														<p className="mt-0.5 text-[11px] text-[#737373]">
															Кількість: {item.quantity}
														</p>
													</div>
													<span className="shrink-0 text-[12px] text-black">
														{formatPriceUah(item.price * item.quantity)}
													</span>
												</li>
											))}
										</ul>
									) : null}

									<div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-100 pt-3 text-[12px]">
										<div className="text-[#737373]">
											<span>
												{DELIVERY_LABELS[order.deliveryMethod] ??
													order.deliveryMethod}
											</span>
											{order.city ? (
												<span>
													{" "}
													· {order.city}, {order.deliveryDetails}
												</span>
											) : null}
										</div>
										<div className="flex items-center gap-3">
											<span className="font-serif text-[18px] text-black">
												{formatPriceUah(order.total)}
											</span>
											{order.items.length > 0 ? (
												<button
													type="button"
													onClick={() => handleRepeatOrder(order)}
													className="cursor-pointer border border-[#b1b2b5] bg-white px-3 py-1.5 text-[11px] text-[#0f172a] uppercase hover:bg-neutral-50"
												>
													Повторити
												</button>
											) : null}
										</div>
									</div>
								</article>
							))
						)}
					</section>
				) : null}

				{/* Tab 3: Favorites */}
				{activeTab === "favorites" ? (
					<section className="mt-6 space-y-4">
						{favorites.length === 0 ? (
							<div className="border border-neutral-200 bg-neutral-50 p-6 text-center">
								<p className="font-serif text-xl">Список обраного порожній</p>
								<p className="mt-1 text-[12px] text-[#737373]">
									Натискайте сердечко на картці товару, щоб зберегти улюблені
									поєднання кольорів і вишивки.
								</p>
								<div className="mt-4 flex flex-wrap justify-center gap-3">
									<Link
										to="/product/lnyana-pizhama-z-kantom"
										className="inline-flex h-[44px] items-center justify-center bg-[#b1b2b5] px-5 text-[12px] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
									>
										Перейти до піжами
									</Link>
									<button
										type="button"
										onClick={handleQuickSaveSampleFavorite}
										className="inline-flex h-[44px] cursor-pointer items-center justify-center border-[1.5px] border-[#b1b2b5] bg-white px-5 text-[12px] text-[#0f172a] uppercase transition-colors hover:bg-neutral-50"
									>
										Додати піжаму в обране
									</button>
								</div>
							</div>
						) : (
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
								{favorites.map((item) => (
									<article
										key={item.id}
										className="flex gap-3 border border-neutral-200 p-3"
									>
										<Link
											to={`/product/${item.slug}`}
											className="block shrink-0"
										>
											<PajamaPreview
												topHex={MILK_COLOR_HEX}
												bottomHex={MILK_COLOR_HEX}
												embroideryId={item.embroideryId}
												hasDrawstring={item.drawstring !== "Без кулиски"}
												alt={item.title}
												className="h-[120px] w-[70px]"
											/>
										</Link>

										<div className="flex min-w-0 flex-1 flex-col justify-between">
											<div>
												<div className="flex items-start justify-between gap-2">
													<Link
														to={`/product/${item.slug}`}
														className="font-serif text-[18px] leading-tight hover:underline"
													>
														{item.title}
													</Link>
													<button
														type="button"
														onClick={() =>
															setFavorites(removeFavorite(item.id))
														}
														aria-label="Видалити з обраного"
														className="cursor-pointer p-1 text-[#737373] hover:text-[#991b1b]"
													>
														<Trash2 className="h-4 w-4" strokeWidth={1.5} />
													</button>
												</div>

												<p className="mt-1 text-[11px] text-[#737373]">
													{item.colorMode === "mixed"
														? `${item.topColor} / ${item.bottomColor}`
														: item.topColor}{" "}
													· {item.height} · {item.drawstring.toLowerCase()}
												</p>
												<p className="mt-0.5 text-[11px] text-[#737373]">
													{item.embroideryId
														? `Вишивка ${item.embroidery}`
														: "Без вишивки"}
												</p>
												<p className="mt-1 font-serif text-[16px] text-black">
													{formatPriceUah(item.price)}
												</p>
											</div>

											<button
												type="button"
												onClick={() => handleAddFavoriteToCart(item)}
												className="mt-2 flex h-[36px] w-full cursor-pointer items-center justify-center bg-[#b1b2b5] text-[11px] tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90"
											>
												Додати в кошик
											</button>
										</div>
									</article>
								))}
							</div>
						)}
					</section>
				) : null}
			</main>
		</div>
	);
}
