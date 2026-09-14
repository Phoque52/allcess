/**
 * Deterministic identicons, in the style GitHub and Stack Overflow use for
 * users who haven't uploaded a picture: a 5x5 grid, mirrored down the middle
 * so it reads as a little emblem rather than noise.
 *
 * Everything here is a pure function of the seed, so the same user always
 * gets the same avatar — on the server, on the client, and across devices —
 * with no image storage and no third-party service.
 */

/** FNV-1a. Small, fast, and well-spread for short strings like ids and emails. */
function hash(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Foreground colors. Deliberately a curated set rather than a random hue:
 * every entry sits in roughly the same saturation/lightness band, so avatars
 * stay varied without any one of them clashing with the brand orange or
 * vibrating against the light canvas.
 */
const COLORS = [
  "#FF5A1F", // brand orange
  "#D6432B", // red
  "#B8358A", // magenta
  "#7B4BC9", // violet
  "#3B6FD4", // blue
  "#0F8B8D", // teal
  "#2E8B4A", // green
  "#B07A12", // amber
  "#55636F", // steel
  "#C2410C", // burnt orange
] as const;

const GRID = 5;
const CELLS_PER_COLUMN = GRID;
/** Only the left three columns are decided; the other two mirror them. */
const DECIDED_COLUMNS = Math.ceil(GRID / 2);

export interface Identicon {
  /** Which cells are filled, row-major, `GRID * GRID` long. */
  cells: boolean[];
  color: string;
  background: string;
}

export function buildIdenticon(seed: string): Identicon {
  const h = hash(seed);
  const color = COLORS[h % COLORS.length];

  // Re-hash with a salt so cell layout doesn't correlate with color choice.
  const layout = hash(`${seed}:layout`);

  const cells: boolean[] = new Array(GRID * GRID).fill(false);
  for (let col = 0; col < DECIDED_COLUMNS; col++) {
    for (let row = 0; row < CELLS_PER_COLUMN; row++) {
      const bit = (layout >> ((col * CELLS_PER_COLUMN + row) % 31)) & 1;
      if (!bit) continue;
      cells[row * GRID + col] = true;
      cells[row * GRID + (GRID - 1 - col)] = true;
    }
  }

  // A seed that happens to produce an empty grid would render a blank square,
  // so fall back to a fixed centre column rather than showing nothing.
  if (!cells.some(Boolean)) {
    for (let row = 0; row < GRID; row++) cells[row * GRID + 2] = true;
  }

  return { cells, color, background: "#EEF0F2" };
}

/** Renders the identicon as a standalone SVG string (used for `<img src>` data URIs). */
export function identiconSvg(seed: string, size = 64): string {
  const { cells, color, background } = buildIdenticon(seed);
  const cell = size / GRID;

  const rects = cells
    .map((filled, i) => {
      if (!filled) return "";
      const x = (i % GRID) * cell;
      const y = Math.floor(i / GRID) * cell;
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${color}"/>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${background}"/>${rects}</svg>`;
}

export const IDENTICON_GRID = GRID;
