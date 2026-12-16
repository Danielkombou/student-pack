// Unpack mark: an open box with an upward arrow, redrawn as a vector from the
// recolored Unpack logo preview. Box outline is currentColor, arrow is emerald.
// The tile and its outline follow the theme via CSS variables (app/globals.css):
// near-black on light backgrounds, slightly lifted with a faint light outline in
// dark mode so the tile stays visible on the near-black page.
export function UnpackLogo({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect
        x="0.75"
        y="0.75"
        width="62.5"
        height="62.5"
        rx="14.5"
        fill="var(--logo-tile, #0a0a0a)"
        stroke="var(--logo-tile-stroke, transparent)"
        strokeWidth="1.5"
      />
      <g stroke="currentColor" strokeWidth="2.4">
        <path d="M14 27.5 24 22l10 5.5-10 5.5z" />
        <path d="M30 27.5 40 22l10 5.5-10 5.5z" />
        <path d="M18 33v13l14 7V40" />
        <path d="M46 33v13l-14 7" />
        <path d="M18 46 14 43.5" />
        <path d="M46 46l4-2.5" />
      </g>
      <path
        d="M32 9v25"
        stroke="#34d399"
        strokeWidth="4.2"
      />
      <path d="M24.5 17 32 8.5 39.5 17" stroke="#34d399" strokeWidth="4.2" />
    </svg>
  );
}
