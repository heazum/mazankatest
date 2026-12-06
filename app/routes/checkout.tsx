import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { z } from "zod";
import { PajamaPreview } from "~/components/pajama-preview";
import {
	extractLocalPhoneDigits,
	formatPhoneForCountry,
	getCountryPhoneConfig,
	PhoneInput,
} from "~/components/phone-input";
import { SiteHeader } from "~/components/site-header";
import { appendOrder, readProfile, saveProfile } from "~/lib/account";
import {
	type CartItem,
	clearCart,
	formatPriceUah,
	getCartTotals,
	readCart,
} from "~/lib/cart";
import { MILK_COLOR_HEX } from "~/lib/pajama-colors";
import { submitCheckoutOrderToSupabase } from "~/lib/supabase-orders";
import { cn } from "~/lib/utils";
import type { Route } from "./+types/checkout";

const DELIVERY_OPTIONS = [
	{
		id: "nova-poshta-branch",
		label: "Нова Пошта — відділення або поштомат",
		detailPlaceholder: "Номер відділення або поштомату",
	},
	{
		id: "nova-poshta-courier",
		label: "Нова Пошта — курʼєром за адресою",
		detailPlaceholder: "Вулиця, будинок, квартира",
	},
	{
		id: "ukrposhta",
		label: "Укрпошта — у відділення",
		detailPlaceholder: "Поштовий індекс та номер відділення",
	},
] as const;

type DeliveryMethodId = (typeof DELIVERY_OPTIONS)[number]["id"];

const checkoutSchema = z
	.object({
		firstName: z.string().trim().min(2, "Вкажіть імʼя"),
		lastName: z.string().trim().min(2, "Вкажіть прізвище"),
		phoneCountry: z.string(),
		phone: z.string(),
		email: z.string().trim().email("Вкажіть коректну електронну пошту"),
		createAccount: z.boolean(),
		password: z.string().optional(),
		deliveryMethod: z
			.enum(["nova-poshta-branch", "nova-poshta-courier", "ukrposhta"])
			.optional(),
		city: z.string().trim().optional(),
		deliveryDetails: z.string().trim().optional(),
		comment: z.string().optional(),
	})
	.superRefine((val, ctx) => {
		const country = getCountryPhoneConfig(val.phoneCountry);
		const digits = extractLocalPhoneDigits(val.phone, country);
		if (digits.length < country.minDigits || digits.length > country.maxDigits) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["phone"],
				message: `Вкажіть коректний номер телефону (${country.dialCode} ${country.placeholder})`,
			});
		}

		if (val.createAccount && (!val.password || val.password.length < 6)) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["password"],
				message: "Пароль має містити щонайменше 6 символів",
			});
		}
		if (!val.deliveryMethod) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["deliveryMethod"],
				message: "Оберіть спосіб доставки",
			});
			return;
		}
		if (!val.city || val.city.trim().length < 2) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["city"],
				message: "Вкажіть місто",
			});
		}
		if (!val.deliveryDetails || val.deliveryDetails.trim().length < 1) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				path: ["deliveryDetails"],
				message: "Заповніть номер відділення або адресу",
			});
		}
	});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export function meta({}: Route.MetaArgs) {
	return [
		{ title: "Оформлення замовлення — MAZANKA" },
		{
			name: "description",
			content:
				"Оформлення замовлення, вибір доставки та онлайн передоплата MAZANKA.",
		},
	];
}

export default function CheckoutPage() {
	const navigate = useNavigate();
	const [items, setItems] = useState<CartItem[]>([]);
	const [hydrated, setHydrated] = useState(false);
	const [submitError, setSubmitError] = useState<string | null>(null);

	useEffect(() => {
		const sync = () => setItems(readCart());
		sync();
		setHydrated(true);
		window.addEventListener("mazanka:cart-updated", sync);
		return () => window.removeEventListener("mazanka:cart-updated", sync);
	}, []);

	const {
		register,
		control,
		handleSubmit,
		watch,
		setValue,
		formState: { errors, isSubmitting },
	} = useForm<CheckoutFormValues>({
		resolver: zodResolver(checkoutSchema),
		defaultValues: {
			firstName: "",
			lastName: "",
			phoneCountry: "UA",
			phone: "",
			email: "",
			createAccount: false,
			password: "",
			deliveryMethod: undefined,
			city: "",
			deliveryDetails: "",
			comment: "",
		},
	});

	const phoneCountry = watch("phoneCountry");
	const createAccount = watch("createAccount");
	const deliveryMethod = watch("deliveryMethod");
	const cityValue = watch("city") ?? "";
	const activeDelivery = DELIVERY_OPTIONS.find(
		(opt) => opt.id === deliveryMethod,
	);
	const showDeliveryDetails = Boolean(
		activeDelivery && cityValue.trim().length >= 2,
	);

	useEffect(() => {
		const profile = readProfile();
		if (profile.firstName) setValue("firstName", profile.firstName);
		if (profile.lastName) setValue("lastName", profile.lastName);
		if (profile.phoneCountry) setValue("phoneCountry", profile.phoneCountry);
		if (profile.phone) setValue("phone", profile.phone);
		if (profile.email) setValue("email", profile.email);
		if (profile.defaultDeliveryMethod) {
			setValue("deliveryMethod", profile.defaultDeliveryMethod);
		}
		if (profile.defaultCity) setValue("city", profile.defaultCity);
		if (profile.defaultDeliveryDetails) {
			setValue("deliveryDetails", profile.defaultDeliveryDetails);
		}
	}, [setValue]);

	const { count, subtotal } = getCartTotals(items);
	const displayTotal = subtotal > 0 ? subtotal : 4600;

	function handleSelectDelivery(methodId: DeliveryMethodId) {
		if (deliveryMethod !== methodId) {
			setValue("deliveryMethod", methodId, { shouldValidate: true });
			setValue("deliveryDetails", "", { shouldValidate: false });
		}
	}

	async function onSubmit(values: CheckoutFormValues) {
		setSubmitError(null);
		const country = getCountryPhoneConfig(values.phoneCountry);
		const formatted = formatPhoneForCountry(values.phone, country.code);
		const fullPhone =
			country.dialCode === "+"
				? `+${formatted.replace(/\s+/g, "")}`
				: `${country.dialCode} ${formatted}`;

		if (values.createAccount) {
			saveProfile({
				firstName: values.firstName,
				lastName: values.lastName,
				phoneCountry: values.phoneCountry,
				phone: formatted,
				email: values.email,
				defaultDeliveryMethod: values.deliveryMethod,
				defaultCity: values.city ?? "",
				defaultDeliveryDetails: values.deliveryDetails ?? "",
			});
		}

		const dbOrder = await submitCheckoutOrderToSupabase({
			firstName: values.firstName,
			lastName: values.lastName,
			email: values.email,
			phone: fullPhone,
			isRegistered: values.createAccount,
			deliveryMethod: values.deliveryMethod ?? "nova-poshta-branch",
			city: values.city ?? "",
			deliveryDetails: values.deliveryDetails ?? "",
			comment: values.comment,
			items,
		});

		if (!dbOrder) {
			setSubmitError(
				"Не вдалося зберегти замовлення в базі даних. Перевірте підключення й спробуйте ще раз.",
			);
			return;
		}

		const orderNumber = `MZK-${dbOrder.ord_number}`;
		appendOrder({
			id: orderNumber,
			status: dbOrder.status || "Оформлено",
			firstName: values.firstName,
			lastName: values.lastName,
			phone: fullPhone,
			email: values.email,
			deliveryMethod: values.deliveryMethod ?? "nova-poshta-branch",
			city: values.city ?? "",
			deliveryDetails: values.deliveryDetails ?? "",
			comment: values.comment,
			items,
			total: dbOrder.total,
		});

		clearCart();

		try {
			window.sessionStorage.setItem(
				"mazanka_last_order",
				JSON.stringify({
					...values,
					orderNumber,
					orderId: dbOrder.id,
					paymentId: dbOrder.payment_id,
					status: dbOrder.status || "Оформлено",
					phone: fullPhone,
					paymentMethod: "online-prepayment",
					paymentPurpose: dbOrder.purpose ?? "Оплата за одяг",
					items,
					total: dbOrder.total,
					createdAt: dbOrder.ord_date ?? new Date().toISOString(),
				}),
			);
		} catch {
			// Ignore sessionStorage restrictions
		}
		navigate("/order/success");
	}

	const inputClass =
		"h-[42px] w-full border-[1.5px] border-[#b1b2b5] bg-white px-3 text-[12px] text-[#0f172a] placeholder:text-[#737373] focus:border-[#0f172a] focus:outline-none";

	return (
		<div className="min-h-screen bg-white text-[#0f172a]">
			<SiteHeader cartCount={count} />

			<main className="mx-auto w-full max-w-[430px] px-[16px] pt-1 pb-12 md:max-w-none md:px-10 md:py-8 lg:px-14">
				{/* Breadcrumbs */}
				<nav
					aria-label="Хлібні крихти"
					className="text-[11px] leading-[1.2] text-[#737373]"
				>
					<Link to="/" className="hover:text-[#0f172a]">
						Головна
					</Link>
					{" / "}
					<Link to="/cart" className="hover:text-[#0f172a]">
						Кошик
					</Link>
					{" / "}
					<span>Оформлення</span>
				</nav>

				<h1 className="mt-1 font-serif text-[28px] leading-[1.2] font-normal text-[#0f172a] md:text-3xl">
					Оформлення замовлення
				</h1>

				<form
					onSubmit={handleSubmit(onSubmit)}
					noValidate
					className="mt-4 md:grid md:grid-cols-12 md:items-start md:gap-10"
				>
					<div className="space-y-6 md:col-span-7">
						{/* Contact info */}
						<section>
							<h2 className="text-[14px] leading-[1.2] text-[#737373] uppercase">
								КОНТАКТНІ ДАНІ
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

							{/* International phone with switchable flag & mask */}
							<div className="mt-2.5">
								<Controller
									name="phone"
									control={control}
									render={({ field }) => (
										<PhoneInput
											countryCode={phoneCountry}
											value={field.value}
											onCountryChange={(code) =>
												setValue("phoneCountry", code, {
													shouldValidate: false,
												})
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

							{/* Guest or Register */}
							<div className="mt-3">
								<label className="flex cursor-pointer items-start gap-2.5 select-none">
									<input
										type="checkbox"
										{...register("createAccount")}
										className="mt-0.5 h-4 w-4 cursor-pointer accent-[#0f172a]"
									/>
									<span>
										<span className="block text-[12px] leading-[1.3] text-[#0f172a]">
											Зареєструватись для відстеження замовлень
										</span>
										<span className="block text-[10px] leading-[1.3] text-[#737373]">
											Без галочки оформлення відбувається як гість
										</span>
									</span>
								</label>

								{createAccount ? (
									<div className="mt-2.5">
										<input
											type="password"
											placeholder="Придумайте пароль (мінімум 6 символів)"
											aria-label="Пароль для реєстрації"
											{...register("password")}
											className={inputClass}
										/>
										{errors.password ? (
											<p className="mt-1 text-[11px] text-[#991b1b]">
												{errors.password.message}
											</p>
										) : null}
									</div>
								) : null}
							</div>
						</section>

						{/* Delivery (step-by-step: method -> city -> branch/address) */}
						<section>
							<h2 className="text-[14px] leading-[1.2] text-[#737373] uppercase">
								ДОСТАВКА
							</h2>

							<div className="mt-2.5 space-y-2">
								{DELIVERY_OPTIONS.map((option) => {
									const isSelected = deliveryMethod === option.id;
									return (
										<button
											key={option.id}
											type="button"
											onClick={() => handleSelectDelivery(option.id)}
											aria-pressed={isSelected}
											className={cn(
												"flex h-[44px] w-full cursor-pointer items-center gap-2.5 px-3 text-left text-[12px] text-[#0f172a] transition-colors",
												isSelected
													? "border-[1.5px] border-[#0f172a] bg-[#b1b2b5] font-medium"
													: "border-[1.5px] border-[#b1b2b5] bg-white hover:bg-neutral-50",
											)}
										>
											<span
												className={cn(
													"inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border",
													isSelected
														? "border-[#0f172a]"
														: "border-[#737373]",
												)}
												aria-hidden="true"
											>
												{isSelected ? (
													<span className="h-1.5 w-1.5 rounded-full bg-[#0f172a]" />
												) : null}
											</span>
											<span>{option.label}</span>
										</button>
									);
								})}
							</div>
							{errors.deliveryMethod ? (
								<p className="mt-1 text-[11px] text-[#991b1b]">
									{errors.deliveryMethod.message}
								</p>
							) : null}

							{activeDelivery ? (
								<div className="mt-3 space-y-2.5">
									<div>
										<input
											type="text"
											placeholder="Місто / населений пункт"
											aria-label="Місто"
											{...register("city")}
											className={inputClass}
										/>
										{errors.city ? (
											<p className="mt-1 text-[11px] text-[#991b1b]">
												{errors.city.message}
											</p>
										) : null}
									</div>

									{showDeliveryDetails ? (
										<div>
											<input
												type="text"
												placeholder={activeDelivery.detailPlaceholder}
												aria-label={activeDelivery.detailPlaceholder}
												{...register("deliveryDetails")}
												className={inputClass}
											/>
											{errors.deliveryDetails ? (
												<p className="mt-1 text-[11px] text-[#991b1b]">
													{errors.deliveryDetails.message}
												</p>
											) : null}
										</div>
									) : null}
								</div>
							) : null}
						</section>

						{/* Payment (single option) */}
						<section>
							<h2 className="text-[14px] leading-[1.2] text-[#737373] uppercase">
								ОПЛАТА
							</h2>

							<div className="mt-2.5 flex h-[46px] items-center gap-2 border-[1.5px] border-[#0f172a] bg-[#b1b2b5] px-3 text-[12px] font-medium text-[#0f172a]">
								<span
									className="inline-block h-2 w-2 rounded-full bg-[#0f172a]"
									aria-hidden="true"
								/>
								<span>Призначення: Оплата за одяг</span>
							</div>
						</section>

						{/* Comment */}
						<section>
							<h2 className="text-[14px] leading-[1.2] text-[#737373] uppercase">
								КОМЕНТАР ДО ЗАМОВЛЕННЯ
							</h2>

							<textarea
								rows={3}
								placeholder="Побажання щодо замовлення, пакування чи вишивки..."
								aria-label="Коментар до замовлення"
								{...register("comment")}
								className="mt-2.5 w-full resize-none border-[1.5px] border-[#b1b2b5] bg-white p-3 text-[12px] text-[#0f172a] placeholder:text-[#737373] focus:border-[#0f172a] focus:outline-none"
							/>
						</section>
					</div>

					{/* Order summary + CTA */}
					<aside className="mt-6 md:col-span-5 md:mt-0 md:border md:border-neutral-200 md:p-5">
						{hydrated && items.length > 0 ? (
							<div className="mb-4 space-y-2.5 border-b border-neutral-200 pb-4">
								<p className="text-[14px] text-[#737373] uppercase">
									ВАШЕ ЗАМОВЛЕННЯ ({count})
								</p>
								{items.map((item) => (
									<div key={item.id} className="flex items-start gap-2.5">
										<PajamaPreview
											topHex={MILK_COLOR_HEX}
											bottomHex={MILK_COLOR_HEX}
											embroideryId={item.embroideryId}
											hasDrawstring={item.drawstring !== "Без кулиски"}
											alt={item.title}
											className="h-[64px] w-[38px] shrink-0"
										/>
										<div className="min-w-0 flex-1">
											<p className="font-serif text-[15px] leading-tight text-[#0f172a]">
												{item.title}
											</p>
											<p className="mt-0.5 text-[10px] text-[#737373]">
												{item.colorMode === "mixed"
													? `${item.topColor} / ${item.bottomColor}`
													: item.topColor}{" "}
												· {item.height} · {item.quantity} шт.
											</p>
										</div>
										<span className="shrink-0 text-[12px] text-black">
											{formatPriceUah(item.price * item.quantity)}
										</span>
									</div>
								))}
							</div>
						) : null}

						<div className="border-t border-neutral-200 pt-4 md:border-t-0 md:pt-0">
							<div className="flex items-baseline justify-between">
								<span className="text-[14px] text-[#737373]">
									Разом до сплати
								</span>
								<span className="font-serif text-[20px] text-black">
									{formatPriceUah(displayTotal)}
								</span>
							</div>

							<button
								type="submit"
								disabled={isSubmitting}
								className="mt-3 flex h-[49px] w-full cursor-pointer items-center justify-center bg-[#b1b2b5] text-[18px] font-normal tracking-[0.02em] text-[#0f172a] uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
							>
								{isSubmitting ? "ОФОРМЛЮЄМО..." : "ОФОРМИТИ ЗАМОВЛЕННЯ"}
							</button>

							{submitError ? (
								<p className="mt-2 text-[11px] text-[#991b1b]">{submitError}</p>
							) : null}
						</div>
					</aside>
				</form>
			</main>
		</div>
	);
}
