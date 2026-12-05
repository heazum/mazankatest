import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";

const MENU_LINKS = [
	{ to: "/", label: "Головна" },
	{ to: "/group/women", label: "Жіночий одяг" },
	{ to: "/group/kids", label: "Дитячий одяг" },
	{ to: "/group/textile", label: "Домашній текстиль" },
	{ to: "/product/lnyana-pizhama-z-kantom", label: "Лляна піжама з кантом" },
	{ to: "/sale", label: "Акції" },
	{ to: "/embroidery", label: "Індивідуальна вишивка" },
	{ to: "/info/delivery", label: "Доставка і догляд" },
];

const CART_STORAGE_KEY = "mazanka_cart_items";

/** Storefront header matching the Mazanka Penpot mockup. */
export function SiteHeader({ cartCount }: { cartCount?: number }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [storedCount, setStoredCount] = useState(0);

	useEffect(() => {
		const readCount = () => {
			try {
				const raw = window.localStorage.getItem(CART_STORAGE_KEY);
				if (raw) {
					const parsed = JSON.parse(raw);
					if (Array.isArray(parsed)) setStoredCount(parsed.length);
				}
			} catch {
				// Ignore storage access issues
			}
		};

		readCount();
		window.addEventListener("mazanka:cart-updated", readCount);
		return () => window.removeEventListener("mazanka:cart-updated", readCount);
	}, []);

	const badgeCount = cartCount ?? storedCount;

	return (
		<header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs">
			<div className="mx-auto flex max-w-[430px] items-center justify-between px-3 pt-3 pb-2 md:max-w-5xl md:px-6">
				<button
					type="button"
					onClick={() => setMenuOpen((prev) => !prev)}
					aria-label={menuOpen ? "Закрити меню" : "Відкрити меню"}
					aria-expanded={menuOpen}
					className="flex h-8 w-8 cursor-pointer items-center justify-center text-black transition-opacity hover:opacity-70"
				>
					{menuOpen ? (
						<X className="h-5 w-5" strokeWidth={1.5} />
					) : (
						<svg
							width="22"
							height="14"
							viewBox="0 0 22 14"
							fill="none"
							aria-hidden="true"
						>
							<path
								d="M1 2H21M1 5.5H21M1 9H21M1 12.5H21"
								stroke="#000000"
								strokeWidth="1.2"
								strokeLinecap="round"
							/>
						</svg>
					)}
				</button>

				<Link
					to="/"
					className="flex flex-col items-center text-center"
					aria-label="Mazanka — на головну"
				>
					<img
						src="/images/mazanka-logo.png"
						alt="MAZANKA"
						width={160}
						height={33}
						className="h-[33px] w-auto object-contain"
					/>
					<span className="mt-0.5 text-[12px] leading-[1.2] tracking-[0.01em] text-[#737373]">
						лляний одяг &nbsp;|&nbsp; домашній текстиль
					</span>
				</Link>

				<div className="flex items-center gap-2">
					<Link
						to="/group/all"
						aria-label="Пошук по каталогу"
						className="flex h-7 w-7 items-center justify-center text-black transition-opacity hover:opacity-70"
					>
						<svg
							width="22"
							height="22"
							viewBox="0 0 24 24"
							fill="none"
							aria-hidden="true"
						>
							<circle
								cx="11"
								cy="11"
								r="7.5"
								stroke="#000000"
								strokeWidth="1.5"
							/>
							<path
								d="M16.8 16.8L20.8 20.8"
								stroke="#000000"
								strokeWidth="1.5"
								strokeLinecap="round"
							/>
						</svg>
					</Link>

					<Link
						to="/account"
						aria-label="Особистий кабінет"
						className="flex h-7 w-7 items-center justify-center text-black transition-opacity hover:opacity-70"
					>
						<svg
							width="23"
							height="23"
							viewBox="0 0 26 26"
							fill="none"
							aria-hidden="true"
						>
							<path
								d="M5.5 22V20.9C5.5 16.8 8.9 13.5 13 13.5C17.1 13.5 20.5 16.8 20.5 20.9V22"
								stroke="#000000"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<circle
								cx="13"
								cy="8.8"
								r="4.3"
								stroke="#000000"
								strokeWidth="1.5"
							/>
						</svg>
					</Link>

					<Link
						to="/checkout"
						aria-label="Кошик"
						className="relative flex h-7 w-7 items-center justify-center text-black transition-opacity hover:opacity-70"
					>
						<svg
							width="22"
							height="22"
							viewBox="0 0 24 24"
							fill="none"
							aria-hidden="true"
						>
							<path
								d="M19.3 10.7L20.6 19.7C20.8 20.9 19.9 22 18.7 22H5.3C4.1 22 3.2 20.9 3.4 19.7L4.7 10.7C4.9 9.7 5.7 9 6.7 9H17.3C18.3 9 19.1 9.7 19.3 10.7Z"
								stroke="#000000"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							/>
							<path
								d="M14 6C14 4.9 13.1 4 12 4C10.9 4 10 4.9 10 6"
								stroke="#000000"
								strokeWidth="1.5"
								strokeLinecap="round"
							/>
						</svg>
						{badgeCount > 0 ? (
							<span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0f172a] px-1 text-[10px] leading-none text-white">
								{badgeCount}
							</span>
						) : null}
					</Link>
				</div>
			</div>

			{menuOpen ? (
				<nav
					aria-label="Головне меню"
					className="border-y border-neutral-200 bg-white"
				>
					<ul className="mx-auto grid max-w-[430px] gap-1 px-4 py-3 md:max-w-5xl md:grid-cols-4 md:px-6">
						{MENU_LINKS.map((item) => (
							<li key={item.to}>
								<Link
									to={item.to}
									onClick={() => setMenuOpen(false)}
									className="block py-1.5 text-sm text-[#0f172a] transition-colors hover:text-[#737373]"
								>
									{item.label}
								</Link>
							</li>
						))}
					</ul>
				</nav>
			) : null}
		</header>
	);
}
