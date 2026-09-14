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

/** A site's favicon, derived from its URL, with a graceful fallback. */
export function Favicon({ url, size = 20 }: { url: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const hostname = getHostname(url);

  if (!hostname || failed) {
    return <GlobeFallback size={size} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={faviconUrlFor(hostname)}
      alt=""
      width={size}
      height={size}
      className="shrink-0 rounded-sm"
      style={{ width: size, height: size }}
      onError={() => setFailed(true)}
    />
  );
}
