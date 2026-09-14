/**
 * Shape and zero value for per-severity issue counts.
 *
 * Deliberately in its own module with no imports: client components need the
 * type and the empty constant, and pulling them from the module that queries
 * the database drags the Postgres driver into the browser bundle.
 */
export interface SeverityCounts {
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
}

export const EMPTY_SEVERITY_COUNTS: SeverityCounts = {
  critical: 0,
  serious: 0,
  moderate: 0,
  minor: 0,
};
