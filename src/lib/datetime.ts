/**
 * Dates and times shown to people.
 *
 * The production server runs in UTC, so a plain `toLocaleString()` there
 * prints UTC times with nothing saying so: a scan finished at 5 PM in
 * Istanbul read as 2 PM in the PDF. Everything here takes the time zone
 * explicitly, and full timestamps carry its name.
 *
 * Always English formatting, to match the rest of the product's copy, and
 * month names rather than numbers so 9/10 can't be read two ways.
 */

export const DEFAULT_TIME_ZONE = "UTC";

/** A time zone name from the browser, checked; UTC for anything missing or unknown. */
export function safeTimeZone(value: string | null | undefined): string {
  if (!value || value.length > 64) return DEFAULT_TIME_ZONE;
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: value }).resolvedOptions().timeZone;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

export type DateFormat = "datetime" | "date" | "day";

const OPTIONS: Record<DateFormat, Intl.DateTimeFormatOptions> = {
  // Sep 15, 2026, 5:09 PM GMT+3
  datetime: {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  },
  // Sep 15, 2026
  date: { year: "numeric", month: "short", day: "numeric" },
  // Sep 15
  day: { month: "short", day: "numeric" },
};

export function formatInTimeZone(date: Date | string, timeZone: string, format: DateFormat = "datetime"): string {
  return new Intl.DateTimeFormat("en-US", { ...OPTIONS[format], timeZone }).format(new Date(date));
}

/** 2026-09-15, the calendar date in that zone, for file names. */
export function isoDateInTimeZone(date: Date | string, timeZone: string): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  }).format(new Date(date));
}
