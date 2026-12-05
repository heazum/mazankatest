import { useEffect, useRef, useState } from "react";
import { EMBROIDERY_CUTOUTS } from "~/lib/cart";
import { MILK_COLOR_HEX } from "~/lib/pajama-colors";
import { cn } from "~/lib/utils";

const IMG_W = 696;
const IMG_H = 1196;
const REF_LUM = 225;

type PajamaVariant = "drawstring" | "plain";

const VARIANT_CONFIG: Record<
	PajamaVariant,
	{
		baseSrc: string;
		topMaskSrc: string;
		bottomMaskSrc: string;
		pocketPosClass: string;
	}
> = {
	drawstring: {
		baseSrc: "/images/product-pajama-milk-plain.png",
		topMaskSrc: "/images/pajama-mask-top.png",
		bottomMaskSrc: "/images/pajama-mask-bottom.png",
		pocketPosClass: "top-[41.3%] left-[37.8%]",
	},
	plain: {
		baseSrc: "/images/product-pajama-milk-no-drawstring-plain.png",
		topMaskSrc: "/images/pajama-no-drawstring-mask-top.png",
		bottomMaskSrc: "/images/pajama-no-drawstring-mask-bottom.png",
		pocketPosClass: "top-[43.5%] left-[33.4%]",
	},
};

interface CachedAssets {
	base: Uint8ClampedArray;
	topAlpha: Uint8Array;
	bottomAlpha: Uint8Array;
}

const assetsCache: Partial<Record<PajamaVariant, Promise<CachedAssets>>> = {};

function loadImage(src: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.decoding = "async";
		img.onload = () => resolve(img);
		img.onerror = reject;
		img.src = src;
	});
}

function getAssets(variant: PajamaVariant): Promise<CachedAssets> {
	const existing = assetsCache[variant];
	if (existing) return existing;

	const cfg = VARIANT_CONFIG[variant];
	const promise = Promise.all([
		loadImage(cfg.baseSrc),
		loadImage(cfg.topMaskSrc),
		loadImage(cfg.bottomMaskSrc),
	]).then(([baseImg, topImg, botImg]) => {
		const canvas = document.createElement("canvas");
		canvas.width = IMG_W;
		canvas.height = IMG_H;
		const ctx = canvas.getContext("2d", { willReadFrequently: true });
		if (!ctx) throw new Error("2D canvas context unavailable");

		ctx.drawImage(baseImg, 0, 0, IMG_W, IMG_H);
		const base = new Uint8ClampedArray(
			ctx.getImageData(0, 0, IMG_W, IMG_H).data,
		);

		ctx.clearRect(0, 0, IMG_W, IMG_H);
		ctx.drawImage(topImg, 0, 0, IMG_W, IMG_H);
		const topData = ctx.getImageData(0, 0, IMG_W, IMG_H).data;

		ctx.clearRect(0, 0, IMG_W, IMG_H);
		ctx.drawImage(botImg, 0, 0, IMG_W, IMG_H);
		const botData = ctx.getImageData(0, 0, IMG_W, IMG_H).data;

		const total = IMG_W * IMG_H;
		const topAlpha = new Uint8Array(total);
		const bottomAlpha = new Uint8Array(total);
		for (let p = 0; p < total; p++) {
			const aIdx = p * 4 + 3;
			topAlpha[p] = topData[aIdx];
			bottomAlpha[p] = botData[aIdx];
		}

		return { base, topAlpha, bottomAlpha };
	});

	assetsCache[variant] = promise;
	return promise;
}

function parseHex(hex: string): [number, number, number] {
	const clean = hex.replace("#", "");
	return [
		Number.parseInt(clean.slice(0, 2), 16),
		Number.parseInt(clean.slice(2, 4), 16),
		Number.parseInt(clean.slice(4, 6), 16),
	];
}

function applyTint(
	r: number,
	g: number,
	b: number,
	tr: number,
	tg: number,
	tb: number,
	alpha: number,
): [number, number, number] {
	const lum = (0.299 * r + 0.587 * g + 0.114 * b) / REF_LUM;
	let nr: number;
	let ng: number;
	let nb: number;
	if (lum <= 1) {
		nr = tr * lum;
		ng = tg * lum;
		nb = tb * lum;
	} else {
		const k = Math.min(1, (lum - 1) * 0.6);
		nr = tr + (255 - tr) * k;
		ng = tg + (255 - tg) * k;
		nb = tb + (255 - tb) * k;
	}
	return [
		Math.round(r * (1 - alpha) + nr * alpha),
		Math.round(g * (1 - alpha) + ng * alpha),
		Math.round(b * (1 - alpha) + nb * alpha),
	];
}

interface PajamaPreviewProps {
	topHex: string;
	bottomHex: string;
	embroideryId: string | null;
	hasDrawstring?: boolean;
	alt?: string;
	className?: string;
}

/** Real-time pajama preview supporting drawstring/straight cut, optional recoloring, and pocket embroidery. */
export function PajamaPreview({
	topHex,
	bottomHex,
	embroideryId,
	hasDrawstring = true,
	alt = "Дитяча лляна піжама",
	className,
}: PajamaPreviewProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const [canvasReady, setCanvasReady] = useState(false);

	const variant: PajamaVariant = hasDrawstring ? "drawstring" : "plain";
	const cfg = VARIANT_CONFIG[variant];

	const isOriginalMilk =
		topHex.toLowerCase() === MILK_COLOR_HEX &&
		bottomHex.toLowerCase() === MILK_COLOR_HEX;

	useEffect(() => {
		if (isOriginalMilk) {
			setCanvasReady(false);
			return;
		}

		let cancelled = false;
		getAssets(variant)
			.then(({ base, topAlpha, bottomAlpha }) => {
				if (cancelled || !canvasRef.current) return;
				const canvas = canvasRef.current;
				const ctx = canvas.getContext("2d");
				if (!ctx) return;

				const out = new Uint8ClampedArray(base);
				const recolorTop = topHex.toLowerCase() !== MILK_COLOR_HEX;
				const recolorBottom = bottomHex.toLowerCase() !== MILK_COLOR_HEX;
				const [tr, tg, tb] = parseHex(topHex);
				const [br, bg, bb] = parseHex(bottomHex);

				const total = IMG_W * IMG_H;
				for (let p = 0; p < total; p++) {
					const i = p * 4;
					const ta = recolorTop ? topAlpha[p] : 0;
					const ba = recolorBottom ? bottomAlpha[p] : 0;

					if (ta > 4) {
						const [nr, ng, nb] = applyTint(
							out[i],
							out[i + 1],
							out[i + 2],
							tr,
							tg,
							tb,
							ta / 255,
						);
						out[i] = nr;
						out[i + 1] = ng;
						out[i + 2] = nb;
					} else if (ba > 4) {
						const [nr, ng, nb] = applyTint(
							out[i],
							out[i + 1],
							out[i + 2],
							br,
							bg,
							bb,
							ba / 255,
						);
						out[i] = nr;
						out[i + 1] = ng;
						out[i + 2] = nb;
					}
				}

				ctx.putImageData(new ImageData(out, IMG_W, IMG_H), 0, 0);
				setCanvasReady(true);
			})
			.catch(() => {
				if (!cancelled) setCanvasReady(false);
			});

		return () => {
			cancelled = true;
		};
	}, [topHex, bottomHex, isOriginalMilk, variant]);

	const cutout = embroideryId ? EMBROIDERY_CUTOUTS[embroideryId] : null;

	return (
		<div className={cn("relative overflow-hidden bg-[#f5f5f4]", className)}>
			<img
				src={cfg.baseSrc}
				alt={alt}
				width={IMG_W}
				height={IMG_H}
				className="h-full w-full object-cover"
			/>
			<canvas
				ref={canvasRef}
				width={IMG_W}
				height={IMG_H}
				aria-hidden="true"
				className={cn(
					"pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-150",
					canvasReady && !isOriginalMilk ? "opacity-100" : "opacity-0",
				)}
			/>
			{cutout ? (
				<img
					src={cutout.cutoutSrc}
					alt=""
					aria-hidden="true"
					className={cn(
						"pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_1px_1.5px_rgba(60,45,25,0.28)] transition-all duration-200 select-none",
						cfg.pocketPosClass,
						cutout.pocketWidthClass,
					)}
				/>
			) : null}
		</div>
	);
}
