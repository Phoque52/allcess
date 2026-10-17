/**
 * The Allcess lockup: the skewed bar from the favicon, then the wordmark.
 * One component so the header, footer, app shell and letterheads all draw
 * the same mark at the same proportions instead of each approximating it
 * with its own skewed span.
 */
export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const mark = size === "lg" ? "h-7 w-7" : "h-6 w-6";
  const word = size === "lg" ? "text-xl" : "text-lg";
  return (
    <span className="inline-flex items-center gap-1 text-ink">
      <svg viewBox="0 0 32 32" aria-hidden="true" className={`${mark} -ml-1.5 shrink-0`}>
        <polygon points="14,3 24,3 18,29 8,29" className="fill-rust" />
      </svg>
      <span className={`${word} font-semibold tracking-[-0.02em]`}>Allcess</span>
    </span>
  );
}
