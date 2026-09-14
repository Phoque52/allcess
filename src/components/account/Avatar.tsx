import { buildIdenticon, IDENTICON_GRID } from "@/lib/identicon";

export function Avatar({
  name,
  email,
  image,
  size = 32,
}: {
  name?: string | null;
  email: string;
  image?: string | null;
  size?: number;
}) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element
    return (
      <img
        src={image}
        alt=""
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  // No uploaded picture: fall back to a generated identicon keyed off the
  // email, so the same account always shows the same emblem.
  const { cells, color, background } = buildIdenticon(email.toLowerCase());
  const cell = 100 / IDENTICON_GRID;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className="shrink-0 rounded-full"
      style={{ width: size, height: size, background }}
    >
      {cells.map((filled, i) =>
        filled ? (
          <rect
            key={i}
            x={(i % IDENTICON_GRID) * cell}
            y={Math.floor(i / IDENTICON_GRID) * cell}
            width={cell}
            height={cell}
            fill={color}
          />
        ) : null
      )}
    </svg>
  );
}
