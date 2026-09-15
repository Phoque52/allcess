"use client";

import { useState } from "react";
import { Globe } from "lucide-react";
import { getHostname, faviconUrlFor } from "@/lib/url";

function GlobeFallback({ size }: { size: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-sm bg-clay text-ink/60"
      style={{ width: size, height: size }}
    >
      <Globe size={size * 0.65} strokeWidth={2} />
    </span>
  );
}

/**
 * A site's favicon. Uses the icon the scanner found on the site itself when
 * there is one, and otherwise Google's favicon service.
 *
 * The site's own icon comes first because Google answers "not found" with a
 * grey globe image that browsers load as a success: for any site Google
 * hasn't cached, which is most small stores, that globe is all you'd ever see.
 */
export function Favicon({
  url,
  src,
  size = 20,
}: {
  url: string;
  /** The icon discovered during a scan, if any. */
  src?: string | null;
  size?: number;
}) {
  const hostname = getHostname(url);
  const sources = [src, hostname ? faviconUrlFor(hostname) : null].filter(
    (value): value is string => Boolean(value)
  );
  const [attempt, setAttempt] = useState(0);

  if (attempt >= sources.length) {
    return <GlobeFallback size={size} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={sources[attempt]}
      src={sources[attempt]}
      alt=""
      width={size}
      height={size}
      // Loading a store's icon straight from its server shouldn't tell that
      // server which Allcess page the visitor was on.
      referrerPolicy="no-referrer"
      className="shrink-0 rounded-sm object-contain"
      style={{ width: size, height: size }}
      onError={() => setAttempt((n) => n + 1)}
    />
  );
}
