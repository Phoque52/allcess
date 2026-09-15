"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { DEFAULT_TIME_ZONE, formatInTimeZone, safeTimeZone, type DateFormat } from "@/lib/datetime";

const subscribe = () => () => {};
const browserTimeZone = () => safeTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);

/**
 * The visitor's time zone. The server can't know it, so server rendering and
 * hydration use UTC and the browser's zone replaces it straight after,
 * without the mismatch a plain `toLocaleString()` causes when server and
 * browser are in different zones.
 */
export function useTimeZone(): string {
  return useSyncExternalStore(subscribe, browserTimeZone, () => DEFAULT_TIME_ZONE);
}

/**
 * A date in the visitor's time zone. With children (usually a relative time
 * like "3 days ago"), the children are shown and the exact time goes in the
 * tooltip; without, the formatted date is the text.
 */
export function LocalTime({
  date,
  format = "datetime",
  className,
  children,
}: {
  date: Date | string;
  format?: DateFormat;
  className?: string;
  children?: ReactNode;
}) {
  const formatted = formatInTimeZone(date, useTimeZone(), format);
  const iso = new Date(date).toISOString();

  if (children === undefined) {
    return (
      <time dateTime={iso} className={className}>
        {formatted}
      </time>
    );
  }
  return (
    <time dateTime={iso} title={formatted} className={className}>
      {children}
    </time>
  );
}

/** Only the text, for places a <time> element can't go, like SVG labels. */
export function LocalDateText({ date, format = "datetime" }: { date: Date | string; format?: DateFormat }) {
  return <>{formatInTimeZone(date, useTimeZone(), format)}</>;
}
