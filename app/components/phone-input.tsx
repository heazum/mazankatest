import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";

export interface CountryPhoneConfig {
	code: string;
	name: string;
	dialCode: string;
	placeholder: string;
	minDigits: number;
	maxDigits: number;
	flag: string;
	format: (digits: string) => string;
}

function groupDigits(digits: string, sizes: number[], sep = " "): string {
	const parts: string[] = [];
	let idx = 0;
	for (const size of sizes) {
		if (idx >= digits.length) break;
		parts.push(digits.slice(idx, idx + size));
		idx += size;
	}
	if (idx < digits.length) parts.push(digits.slice(idx));
	return parts.join(sep);
}

function formatUa(digits: string): string {
	if (digits.length === 0) return "";
	if (digits.length <= 2) return `(${digits}`;
	if (digits.length <= 5) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
	if (digits.length <= 7) {
		return `(${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5)}`;
	}
	return `(${digits.slice(0, 2)}) ${digits.slice(2, 5)}-${digits.slice(5, 7)}-${digits.slice(7, 9)}`;
}

function formatUs(digits: string): string {
	if (digits.length === 0) return "";
	if (digits.length <= 3) return `(${digits}`;
	if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
	return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
}

export const COUNTRY_PHONE_OPTIONS: CountryPhoneConfig[] = [
	{
		code: "UA",
		name: "Україна",
		dialCode: "+380",
		placeholder: "(67) 123-45-67",
		minDigits: 9,
		maxDigits: 9,
		flag: "🇺🇦",
		format: formatUa,
	},
	{
		code: "PL",
		name: "Польща",
		dialCode: "+48",
		placeholder: "501 234 567",
		minDigits: 9,
		maxDigits: 9,
		flag: "🇵🇱",
		format: (d) => groupDigits(d, [3, 3, 3]),
	},
	{
		code: "DE",
		name: "Німеччина",
		dialCode: "+49",
		placeholder: "151 23456789",
		minDigits: 10,
		maxDigits: 11,
		flag: "🇩🇪",
		format: (d) => groupDigits(d, [3, 8]),
	},
	{
		code: "GB",
		name: "Велика Британія",
		dialCode: "+44",
		placeholder: "7700 900123",
		minDigits: 10,
		maxDigits: 10,
		flag: "🇬🇧",
		format: (d) => groupDigits(d, [4, 6]),
	},
	{
		code: "US",
		name: "США / Канада",
		dialCode: "+1",
		placeholder: "(555) 123-4567",
		minDigits: 10,
		maxDigits: 10,
		flag: "🇺🇸",
		format: formatUs,
	},
	{
		code: "CZ",
		name: "Чехія",
		dialCode: "+420",
		placeholder: "601 123 456",
		minDigits: 9,
		maxDigits: 9,
		flag: "🇨🇿",
		format: (d) => groupDigits(d, [3, 3, 3]),
	},
	{
		code: "FR",
		name: "Франція",
		dialCode: "+33",
		placeholder: "6 12 34 56 78",
		minDigits: 9,
		maxDigits: 9,
		flag: "🇫🇷",
		format: (d) => groupDigits(d, [1, 2, 2, 2, 2]),
	},
	{
		code: "ES",
		name: "Іспанія",
		dialCode: "+34",
		placeholder: "612 345 678",
		minDigits: 9,
		maxDigits: 9,
		flag: "🇪🇸",
		format: (d) => groupDigits(d, [3, 3, 3]),
	},
	{
		code: "IT",
		name: "Італія",
		dialCode: "+39",
		placeholder: "312 345 6789",
		minDigits: 9,
		maxDigits: 10,
		flag: "🇮🇹",
		format: (d) => groupDigits(d, [3, 3, 4]),
	},
	{
		code: "NL",
		name: "Нідерланди",
		dialCode: "+31",
		placeholder: "6 1234 5678",
		minDigits: 9,
		maxDigits: 9,
		flag: "🇳🇱",
		format: (d) => groupDigits(d, [1, 4, 4]),
	},
	{
		code: "LT",
		name: "Литва",
		dialCode: "+370",
		placeholder: "612 34567",
		minDigits: 8,
		maxDigits: 8,
		flag: "🇱🇹",
		format: (d) => groupDigits(d, [3, 5]),
	},
	{
		code: "MD",
		name: "Молдова",
		dialCode: "+373",
		placeholder: "69 123 456",
		minDigits: 8,
		maxDigits: 8,
		flag: "🇲🇩",
		format: (d) => groupDigits(d, [2, 3, 3]),
	},
	{
		code: "OTHER",
		name: "Інша країна",
		dialCode: "+",
		placeholder: "48 501 234 567",
		minDigits: 7,
		maxDigits: 15,
		flag: "🌍",
		format: (d) => groupDigits(d, [3, 3, 3, 3, 3]),
	},
];

export function getCountryPhoneConfig(code: string): CountryPhoneConfig {
	return (
		COUNTRY_PHONE_OPTIONS.find((c) => c.code === code) ??
		COUNTRY_PHONE_OPTIONS[0]
	);
}

export function extractLocalPhoneDigits(
	raw: string,
	country: CountryPhoneConfig,
): string {
	let digits = raw.replace(/\D/g, "");
	const dialDigits = country.dialCode.replace(/\D/g, "");
	if (dialDigits && digits.startsWith(dialDigits) && digits.length > dialDigits.length) {
		digits = digits.slice(dialDigits.length);
	}
	if (country.code === "UA" && digits.startsWith("0")) {
		digits = digits.slice(1);
	}
	return digits.slice(0, country.maxDigits);
}

export function formatPhoneForCountry(
	raw: string,
	countryCode: string,
): string {
	const country = getCountryPhoneConfig(countryCode);
	const digits = extractLocalPhoneDigits(raw, country);
	return country.format(digits);
}

function CountryFlag({ code, emoji }: { code: string; emoji: string }) {
	if (code === "UA") {
		return (
			<svg
				width="20"
				height="14"
				viewBox="0 0 20 14"
				aria-hidden="true"
				className="shrink-0 rounded-[2px] border border-black/10"
			>
				<rect width="20" height="7" fill="#0057B7" />
				<rect y="7" width="20" height="7" fill="#FFD700" />
			</svg>
		);
	}
	return (
		<span className="text-[15px] leading-none" aria-hidden="true">
			{emoji}
		</span>
	);
}

interface PhoneInputProps {
	countryCode: string;
	value: string;
	onCountryChange: (code: string) => void;
	onValueChange: (formatted: string) => void;
	onBlur?: () => void;
}

/** International phone input with switchable country flag/prefix and per-country mask. */
export function PhoneInput({
	countryCode,
	value,
	onCountryChange,
	onValueChange,
	onBlur,
}: PhoneInputProps) {
	const [open, setOpen] = useState(false);
	const wrapperRef = useRef<HTMLDivElement>(null);
	const activeCountry = getCountryPhoneConfig(countryCode);

	useEffect(() => {
		if (!open) return;
		const handleOutside = (e: MouseEvent) => {
			if (
				wrapperRef.current &&
				!wrapperRef.current.contains(e.target as Node)
			) {
				setOpen(false);
			}
		};
		const handleEscape = (e: KeyboardEvent) => {
			if (e.key === "Escape") setOpen(false);
		};
		document.addEventListener("mousedown", handleOutside);
		document.addEventListener("keydown", handleEscape);
		return () => {
			document.removeEventListener("mousedown", handleOutside);
			document.removeEventListener("keydown", handleEscape);
		};
	}, [open]);

	return (
		<div ref={wrapperRef} className="relative">
			<div className="flex h-[42px] w-full items-center border-[1.5px] border-[#b1b2b5] bg-white focus-within:border-[#0f172a]">
				<button
					type="button"
					onClick={() => setOpen((prev) => !prev)}
					aria-label={`Країна телефону: ${activeCountry.name} (${activeCountry.dialCode})`}
					aria-expanded={open}
					className="flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-r border-neutral-200 px-2.5 text-[12px] text-[#0f172a] transition-colors hover:bg-neutral-50"
				>
					<CountryFlag code={activeCountry.code} emoji={activeCountry.flag} />
					<span>{activeCountry.dialCode}</span>
					<ChevronDown className="h-3.5 w-3.5 text-[#737373]" strokeWidth={1.5} />
				</button>

				<input
					type="tel"
					inputMode="numeric"
					placeholder={activeCountry.placeholder}
					aria-label="Номер телефону"
					value={value}
					onChange={(e) =>
						onValueChange(
							formatPhoneForCountry(e.target.value, activeCountry.code),
						)
					}
					onBlur={onBlur}
					className="h-full w-full bg-transparent px-3 text-[12px] text-[#0f172a] placeholder:text-[#737373] focus:outline-none"
				/>
			</div>

			{open ? (
				<ul
					role="listbox"
					aria-label="Оберіть країну"
					className="absolute top-[44px] left-0 z-40 max-h-60 w-64 overflow-y-auto border border-[#b1b2b5] bg-white py-1 shadow-md"
				>
					{COUNTRY_PHONE_OPTIONS.map((country) => {
						const isSelected = country.code === activeCountry.code;
						return (
							<li key={country.code}>
								<button
									type="button"
									onClick={() => {
										onCountryChange(country.code);
										onValueChange(
											formatPhoneForCountry(value, country.code),
										);
										setOpen(false);
									}}
									className={cn(
										"flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-[12px] text-[#0f172a] transition-colors",
										isSelected ? "bg-[#b1b2b5]/50 font-medium" : "hover:bg-neutral-50",
									)}
								>
									<span className="flex items-center gap-2">
										<CountryFlag code={country.code} emoji={country.flag} />
										<span>{country.name}</span>
									</span>
									<span className="text-[#737373]">{country.dialCode}</span>
								</button>
							</li>
						);
					})}
				</ul>
			) : null}
		</div>
	);
}
