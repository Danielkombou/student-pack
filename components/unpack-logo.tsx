// Unpack mark: Designer's monochrome glyph redesign, the open box and upward
// arrow with no tile. Drawn with currentColor so it follows the text colour:
// near-black #0a0a0a in light mode and #fafafa in dark mode.
export function UnpackLogo({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={`text-[#0a0a0a] dark:text-[#fafafa] ${className}`}
      fill="none"
    >
      <g
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M14 27.5 24 22l10 5.5-10 5.5z" />
        <path d="M30 27.5 40 22l10 5.5-10 5.5z" />
        <path d="M18 33v13l14 7V40" />
        <path d="M46 33v13l-14 7" />
        <path d="M18 46 14 43.5" />
        <path d="M46 46l4-2.5" />
      </g>
      <path
        d="M32 9v25"
        stroke="currentColor"
        strokeWidth="4.0"
        strokeLinecap="round"
      />
      <path
        d="M24.5 17 32 8.5 39.5 17"
        stroke="currentColor"
        strokeWidth="4.0"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
