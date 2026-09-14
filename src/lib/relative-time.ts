/**
 * "Scanned 3 days ago" reads better than a raw timestamp on a monitoring
 * dashboard, where the question is almost always "is this current?" rather
 * than "exactly when did this run?". The exact time still goes in a
 * `title`/tooltip wherever this is used.
 */
export function relativeTime(date: Date | string): string {
  const then = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.round((Date.now() - then.getTime()) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.round(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

/** True once a scan is old enough that the result may no longer reflect the site. */
export function isStale(date: Date | string, days = 30): boolean {
  const then = typeof date === "string" ? new Date(date) : date;
  return Date.now() - then.getTime() > days * 24 * 60 * 60 * 1000;
}
