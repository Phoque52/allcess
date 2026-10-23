/**
 * An article's thumbnail and cover.
 *
 * With an `image` in the article's frontmatter, that picture is used. Without
 * one, a cover is drawn here: a row of bars sheared twelve degrees, the same
 * parallelogram as the logo, standing on a baseline like a scan's results
 * chart. The heights and the highlighted bars come from the article's slug,
 * so every article gets its own cover and keeps it on every build, with no
 * image files to make or store.
 *
 * Generated covers are decorative (they say nothing the title doesn't), so
 * they're hidden from screen readers. A real image carries its `imageAlt`.
 */

const WIDTH = 1600;
const HEIGHT = 1000;

// Fixed colours rather than theme tokens: the cover is a dark panel in both
// themes, the way a photo would be.
const BG = "#15181C";
const BAR_MUTED = "#2A3038";
const BAR_SOFT = "#3A424C";
const BRAND = "#FF5A1F";

/** A small deterministic generator, seeded from the slug. */
function seededRandom(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function GeneratedCover({ seed }: { seed: string }) {
  const random = seededRandom(seed);
  const count = 9 + Math.floor(random() * 4); // 9 to 12 bars
  const baseline = HEIGHT - 200;
  const maxHeight = baseline - 120;
  const gap = 36;
  const shear = Math.tan((12 * Math.PI) / 180);
  // The tallest bar leans furthest right, so leave room for its top edge:
  // the chart (bases plus that lean) is centred in the frame.
  const lean = maxHeight * shear;
  const margin = 160;
  const barWidth = (WIDTH - margin * 2 - lean - gap * (count - 1)) / count;
  const highlight = new Set([Math.floor(random() * count)]);
  if (random() > 0.5) highlight.add(Math.floor(random() * count));

  const bars = Array.from({ length: count }, (_, i) => {
    const height = 140 + random() * (maxHeight - 140);
    const x = margin + i * (barWidth + gap);
    const top = baseline - height;
    const offset = height * shear;
    // Parallelogram: the top edge is shifted right, like the logo mark.
    const points = [
      [x + offset, top],
      [x + offset + barWidth, top],
      [x + barWidth, baseline],
      [x, baseline],
    ]
      .map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`)
      .join(" ");
    const fill = highlight.has(i) ? BRAND : i % 3 === 0 ? BAR_SOFT : BAR_MUTED;
    return <polygon key={i} points={points} fill={fill} />;
  });

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <rect width={WIDTH} height={HEIGHT} fill={BG} />
      {bars}
      <rect x={margin - 40} y={baseline} width={WIDTH - margin * 2 + 80} height={4} fill={BAR_SOFT} />
    </svg>
  );
}

/**
 * Wikimedia Commons serves any photo at set widths by changing the "1920px-"
 * part of a thumbnail URL. Offering several lets a 22rem thumbnail in the
 * article list load a 500px file instead of the full 1920px one.
 */
const WIKIMEDIA_WIDTHS = [500, 960, 1280, 1920];

function wikimediaSrcSet(image: string): string | undefined {
  if (!/wikimedia\.org\/.*\/1920px-/.test(image)) return undefined;
  return WIKIMEDIA_WIDTHS.map((w) => `${image.replace("/1920px-", `/${w}px-`)} ${w}w`).join(", ");
}

export function ArticleCover({
  slug,
  image,
  imageAlt,
  className = "",
  priority = false,
  sizes = "(min-width: 1024px) 44rem, 100vw",
}: {
  slug: string;
  image?: string;
  imageAlt?: string;
  className?: string;
  /** Load eagerly: for the cover at the top of an article. */
  priority?: boolean;
  /** How wide the cover is drawn, so the browser picks a fitting size. */
  sizes?: string;
}) {
  const srcSet = image ? wikimediaSrcSet(image) : undefined;
  return (
    <div
      className={`relative aspect-[8/5] overflow-hidden rounded-lg border border-line bg-[#15181C] ${className}`}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={imageAlt ?? ""}
          loading={priority ? "eager" : "lazy"}
          className="h-full w-full object-cover"
        />
      ) : (
        <GeneratedCover seed={slug} />
      )}
    </div>
  );
}
