import { useSyncExternalStore } from "react";

/**
 * The "scan finished" alert: a chime, an on-screen message and, when the tab
 * is in the background and the browser allows it, a desktop notification.
 *
 * The on/off choice is stored per browser rather than on the account. It's a
 * question about this device (a laptop at home, not the office machine), and
 * desktop notification permission is per browser anyway.
 */

const STORAGE_KEY = "allcess-scan-alert";
const CHANGE_EVENT = "allcess:scan-alert-change";
const ALERTED_KEY = "allcess-scan-alerted";

/** Fired after "Run scan" succeeds, so the watcher starts polling at once instead of on its idle timer. */
export const SCAN_STARTED_EVENT = "allcess:scan-started";

/** On unless someone has turned it off. Storage can throw in private windows, so default to on. */
export function readScanAlertEnabled(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function writeScanAlertEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Not remembered, but still applies until the page reloads.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void): () => void {
  // `storage` fires in other tabs; the custom event covers this one.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** The live setting, shared by every toggle on the page. Null until the browser value is known. */
export function useScanAlertEnabled(): boolean | null {
  return useSyncExternalStore(subscribe, readScanAlertEnabled, () => null);
}

/**
 * With several tabs open, each one notices the same scan finishing. The
 * first to claim it alerts; the rest stay quiet.
 */
export function claimAlert(scanId: string): boolean {
  try {
    const alerted: string[] = JSON.parse(localStorage.getItem(ALERTED_KEY) ?? "[]");
    if (alerted.includes(scanId)) return false;
    localStorage.setItem(ALERTED_KEY, JSON.stringify([...alerted, scanId].slice(-30)));
    return true;
  } catch {
    return true;
  }
}

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Context =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Context) return null;
  audioContext ??= new Context();
  return audioContext;
}

/**
 * Browsers only let a page make sound after the person has interacted with
 * it. Calling this from a click or keypress unlocks audio for later, so the
 * chime can play minutes afterwards when the scan finishes.
 */
export function primeAudio(): void {
  const context = getAudioContext();
  if (context?.state === "suspended") void context.resume().catch(() => {});
}

/**
 * A short two-note chime, synthesised rather than shipped as an audio file.
 * Under a second long and quiet, well inside the three seconds after which
 * automatically played audio needs its own controls.
 */
export async function playChime(): Promise<void> {
  const context = getAudioContext();
  if (!context) return;
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      return;
    }
  }

  const start = context.currentTime + 0.02;
  for (const [frequency, offset] of [
    [659.25, 0], // E5
    [880, 0.14], // A5
  ] as const) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    const at = start + offset;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.2, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.8);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(at);
    oscillator.stop(at + 0.85);
  }
}
