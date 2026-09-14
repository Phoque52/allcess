/**
 * Reading settings safely. A variable that is present but empty is normal:
 * a blank line in a .env file, or a Docker build argument nobody filled in,
 * which is how the first Railway build failed. `??` only catches a missing
 * variable, so an empty one got through and became `new URL("")`.
 */

/** A whole number above zero, or the fallback. Otherwise "" becomes 0: no scans ever start, or a timer fires nonstop. */
export function envPositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number(value?.trim());
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** A non-blank string, or the fallback. */
export function envString(value: string | undefined, fallback: string): string {
  return value?.trim() || fallback;
}
