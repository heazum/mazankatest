import { ArrowRight, ChevronDown, ChevronUp, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getCartTotals, readCart } from "~/lib/cart";
import { cn } from "~/lib/utils";

interface CatalogNode {
	id: string;
	label: string;
	to?: string;
	children?: CatalogNode[];
}

const CATALOG_TREE: CatalogNode[] = [
	{
		id: "clothing",
		label: "Одяг",
		children: [
			{
				id: "women",
				label: "Жіночий",
				children: [
					{ id: "women-dresses", label: "Сукні", to: "/group/women-dresses" },
					{ id: "women-shirts", label: "Сорочки", to: "/group/women-shirts" },
					{ id: "women-pajamas", label: "Піжами", to: "/group/women" },
				],
			},
			{
				id: "kids",
				label: "Дитячий",
				children: [
					{
						id: "kids-pajamas",
						label: "Піжами",
						children: [
							{
								id: "kids-pajama-drawstring",
								label: "Піжама з куліскою",
								to: "/product/lnyana-pizhama-z-kantom",
							},
							{
								id: "kids-pajama-straight",
								label: "Лляна піжама",
								to: "/product/lnyana-pizhama",
							},
							{
								id: "kids-shirts",
								label: "Сорочки",
								to: "/group/kids-shirts",
							},
							{
								id: "kids-pants",
								label: "Штани",
								to: "/group/kids-pants",
							},
						],
					},
				],
			},
		],
	},
	{
		id: "textile",
		label: "Домашній текстиль",
		children: [
			{ id: "textile-all", label: "Увесь текстиль", to: "/group/textile" },
			{ id: "textile-table", label: "Скатертини та серветки", to: "/group/textile" },
		],
	},
];

const DRAWER_FOOTER_LINKS = [
	{ to: "/sale", label: "Акції" },
	{ to: "/embroidery", label: "Індивідуальна вишивка" },
	{ to: "/account", label: "Особистий кабінет" },
	{ to: "/cart", label: "Кошик" },
];

const INITIAL_EXPANDED_IDS = ["clothing", "kids", "kids-pajamas"];

function CatalogBranch({
	nodes,
	depth,
	expandedIds,
	onToggle,
	onNavigate,
}: {
	nodes: CatalogNode[];
	depth: number;
	expandedIds: Set<string>;
	onToggle: (id: string) => void;
	onNavigate: () => void;
}) {
	return (
		<ul
			className={cn(
				depth === 0
					? "space-y-4"
					: "mt-3 ml-1 space-y-3 border-l border-[#e7e2da] pl-5",
			)}
		>
			{nodes.map((node) => {
				const hasChildren = Boolean(node.children?.length);
				const isExpanded = expandedIds.has(node.id);

				const labelStyle =
					depth === 0
						? "font-serif text-[26px] leading-[1.2] text-[#0f172a]"
						: depth === 1
							? "font-serif text-[21px] leading-[1.2] text-[#0f172a]"
							: depth === 2
								? "text-[15px] font-medium leading-[1.3] text-[#0f172a]"
								: "text-[14px] leading-[1.3] text-[#4a4a4a]";

				if (hasChildren) {
					return (
						<li key={node.id}>
							<button
								type="button"
								onClick={() => onToggle(node.id)}
								aria-expanded={isExpanded}
								className="flex w-full cursor-pointer items-center justify-between py-0.5 text-left transition-opacity hover:opacity-75"
							>
								<span className={labelStyle}>{node.label}</span>
								{isExpanded ? (
									<ChevronUp
										className="h-4 w-4 shrink-0 text-[#0f172a]"
										strokeWidth={1.3}
									/>
								) : (
									<ChevronDown
										className="h-4 w-4 shrink-0 text-[#0f172a]"
										strokeWidth={1.3}
									/>
								)}
							</button>

							{isExpanded && node.children ? (
								<CatalogBranch
									nodes={node.children}
									depth={depth + 1}
									expandedIds={expandedIds}
									onToggle={onToggle}
									onNavigate={onNavigate}
								/>
							) : null}
						</li>
					);
				}

				return (
					<li key={node.id}>
						<Link
							to={node.to ?? "/group/all"}
							onClick={onNavigate}
							className="flex items-center justify-between py-0.5 transition-opacity hover:opacity-75"
						>
							<span className={labelStyle}>{node.label}</span>
							<ArrowRight
								className="h-3.5 w-3.5 shrink-0 text-[#9ca3af]"
								strokeWidth={1.4}
							/>
						</Link>
					</li>
				);
			})}
		</ul>
	);
}

/** Storefront header matching the Mazanka Penpot mockup. */
export function SiteHeader({ cartCount }: { cartCount?: number }) {
	const [menuOpen, setMenuOpen] = useState(false);
	const [expandedIds, setExpandedIds] = useState<Set<string>>(
		() => new Set(INITIAL_EXPANDED_IDS),
	);
	const [storedCount, setStoredCount] = useState(0);

	useEffect(() => {
		const syncCount = () => {
			setStoredCount(getCartTotals(readCart()).count);
		};

		syncCount();
		window.addEventListener("mazanka:cart-updated", syncCount);
		return () => window.removeEventListener("mazanka:cart-updated", syncCount);
	}, []);

	useEffect(() => {
		if (!menuOpen) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				setMenuOpen(false);
			}
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", handleKeyDown);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, [menuOpen]);

	function toggleNode(id: string) {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) {
				next.delete(id);
			} else {
				next.add(id);
			}
			return next;
		});
	}

	const badgeCount = cartCount ?? storedCount;

	return (
		<>
			<header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs">
			<div className="mx-auto flex w-full max-w-[430px] items-center justify-between px-3 pt-3 pb-2 md:max-w-none md:px-10 lg:px-14">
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
						to="/cart"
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

			</header>

			{menuOpen ? (
				<div className="fixed inset-0 z-50 flex">
					<aside
						role="dialog"
						aria-modal="true"
						aria-label="Каталог"
						className="flex h-full w-[310px] max-w-[88vw] flex-col bg-white shadow-xl sm:w-[340px]"
					>
						<div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4">
							<span className="text-[11px] tracking-[0.2em] text-[#737373] uppercase">
								КАТАЛОГ
							</span>
							<button
								type="button"
								onClick={() => setMenuOpen(false)}
								aria-label="Закрити каталог"
								className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#0f172a] transition-opacity hover:opacity-70"
							>
								<X className="h-5 w-5" strokeWidth={1.25} />
							</button>
						</div>

						<nav
							aria-label="Головне меню каталогу"
							className="flex-1 overflow-y-auto px-6 py-5"
						>
							<CatalogBranch
								nodes={CATALOG_TREE}
								depth={0}
								expandedIds={expandedIds}
								onToggle={toggleNode}
								onNavigate={() => setMenuOpen(false)}
							/>

							<div className="mt-7 border-t border-neutral-200 pt-4">
								<ul className="space-y-2.5">
									{DRAWER_FOOTER_LINKS.map((item) => (
										<li key={item.to}>
											<Link
												to={item.to}
												onClick={() => setMenuOpen(false)}
												className="block text-[13px] text-[#737373] transition-colors hover:text-[#0f172a]"
											>
												{item.label}
											</Link>
										</li>
									))}
								</ul>
							</div>
						</nav>
					</aside>

					<button
						type="button"
						aria-label="Закрити меню"
						onClick={() => setMenuOpen(false)}
						className="flex-1 cursor-default bg-black/25"
					/>
				</div>
			) : null}
		</>
	);
}
