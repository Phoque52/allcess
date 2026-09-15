"use client";

import { useEffect, useId, useState } from "react";
import { playChime, primeAudio, useScanAlertEnabled, writeScanAlertEnabled } from "@/lib/scan-alert";

type Permission = NotificationPermission | "unsupported" | null;

const smallButton =
  "inline-flex items-center justify-center rounded-sm border border-line-strong px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-rust hover:bg-clay/60";

/** The scan-finished alert toggle, plus the optional desktop notification permission. */
export function ScanAlertSetting() {
  const enabled = useScanAlertEnabled();
  const [permission, setPermission] = useState<Permission>(null);
  const descriptionId = useId();

  useEffect(() => {
    setPermission("Notification" in window ? Notification.permission : "unsupported");
  }, []);

  async function allowNotifications() {
    setPermission(await Notification.requestPermission());
  }

  const permissionText =
    permission === "granted"
      ? "Desktop notifications are on, for when this tab is in the background."
      : permission === "denied"
        ? "Desktop notifications are blocked for this site. You can allow them in your browser's site settings."
        : permission === "unsupported"
          ? "This browser doesn't support desktop notifications."
          : "Also show a desktop notification when this tab is in the background?";

  return (
    <div className="mt-6 border-t border-line pt-6">
      <label className="flex items-center justify-between gap-4">
        <span>
          <span className="block text-sm font-medium text-ink">Scan finished alert</span>
          <span id={descriptionId} className="block text-xs text-ink/70">
            Plays a short sound and shows a message when one of your scans finishes. Saved in
            this browser only.
          </span>
        </span>
        <input
          type="checkbox"
          checked={enabled ?? true}
          disabled={enabled === null}
          aria-describedby={descriptionId}
          onChange={(e) => {
            primeAudio();
            writeScanAlertEnabled(e.target.checked);
          }}
          className="h-5 w-5 accent-rust"
        />
      </label>

      {enabled && permission !== null && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md bg-clay/40 px-3 py-2.5">
          <p className="text-xs text-ink/80">{permissionText}</p>
          <div className="flex shrink-0 gap-2">
            {permission === "default" && (
              <button type="button" onClick={allowNotifications} className={smallButton}>
                Allow
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                primeAudio();
                void playChime();
              }}
              className={smallButton}
            >
              Play test sound
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
