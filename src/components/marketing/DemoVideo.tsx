"use client";

import { useEffect, useId, useRef } from "react";
import { Play } from "lucide-react";

/**
 * A landing page recording that plays by itself, silently and on a loop,
 * with no controls. Renders a labelled placeholder until `src` is set, so a
 * section can ship before its recording does.
 *
 * Playback is driven from an IntersectionObserver rather than the autoplay
 * attribute. `autoplay` makes every browser download the file the moment
 * the page loads, which for two recordings is 18MB whether or not anyone
 * scrolls to the second. Starting play() when the video comes into view
 * looks identical to the visitor and only fetches what they actually see.
 *
 * Visitors who ask their system to reduce motion get the poster instead of
 * playback, consistent with the rest of the site: the About page states that
 * decorative motion is removed under prefers-reduced-motion, and that has to
 * stay true here too.
 */
export function DemoVideo({
  src,
  poster,
  width,
  height,
  description,
  placeholderTitle = "Demo video coming soon",
  placeholderHint = "A 60-second walkthrough: add a site, run a scan, read the report.",
}: {
  src?: string;
  poster?: string;
  /** Intrinsic size of the file. The frame takes the video's own shape
      rather than a fixed 16:9, which would crop recordings of any other
      proportion. */
  width?: number;
  height?: number;
  /** What the recording shows, for anyone who can't see it. */
  description?: string;
  placeholderTitle?: string;
  placeholderHint?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const descriptionId = useId();

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Browsers only allow unprompted playback when muted, and React doesn't
    // reliably reflect `muted` into the server-rendered attribute, so set
    // the property itself before any play() call.
    video.muted = true;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;

    const sync = () => {
      if (inView && !reducedMotion.matches) {
        video.play().catch(() => {
          // Blocked outright, e.g. iOS Low Power Mode. The poster stays up,
          // and it already shows the product.
        });
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    reducedMotion.addEventListener("change", sync);

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
    };
  }, [src]);

  if (!src) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 border border-dashed border-line bg-surface/60 px-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-clay">
          <Play size={20} className="ml-0.5 text-ink/40" />
        </span>
        <div>
          <p className="text-sm font-medium text-ink">{placeholderTitle}</p>
          <p className="mt-1 text-xs text-ink/70">{placeholderHint}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full overflow-hidden border border-line bg-black shadow-sm"
      style={width && height ? { aspectRatio: `${width} / ${height}` } : undefined}
    >
      {/* No controls, and pointer-events-none so the video itself can't be
          clicked, right-clicked into its playback menu, or popped out into
          picture-in-picture. No <track kind="captions"> either: these
          recordings have no audio, so there is nothing to caption, and an
          empty track would only satisfy a checker. The description below is
          what a silent video actually needs. */}
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        aria-describedby={description ? descriptionId : undefined}
        className="pointer-events-none h-full w-full object-contain"
      />
      {description && (
        <p id={descriptionId} className="sr-only">
          {description}
        </p>
      )}
    </div>
  );
}
