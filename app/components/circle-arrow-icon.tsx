/** Minimalist circle-to-arrow icon exported from the Penpot category cards. */
export function CircleArrowIcon({ className }: { className?: string }) {
	return (
		<svg
			width="24"
			height="24"
			viewBox="0 0 24 24"
			fill="none"
			aria-hidden="true"
			className={className}
		>
			<circle cx="4" cy="12" r="2" stroke="#000000" strokeWidth="1.5" />
			<path
				d="M9 12H22L19 9M22 12L19 15"
				stroke="#000000"
				strokeWidth="1.5"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
		</svg>
	);
}
