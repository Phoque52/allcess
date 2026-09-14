"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, X } from "lucide-react";
import { btnPrimary, btnOutline, inputField } from "@/lib/styles";

/**
 * Adding a site is a short, occasional task, so it opens in a dialog rather
 * than living permanently at the top of the dashboard. That keeps the most
 * valuable space for the sites you already have, and gives the form room to
 * breathe instead of squeezing into a header slot.
 *
 * With no sites yet there is nothing else to do on the page, so the form is
 * rendered inline and open.
 */
function Fields({
  name,
  url,
  setName,
  setUrl,
  error,
  loading,
  onSubmit,
  onCancel,
}: {
  name: string;
  url: string;
  setName: (v: string) => void;
  setUrl: (v: string) => void;
  error: string | null;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancel?: () => void;
}) {
  return (
    <form onSubmit={onSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="site-name">
            Site name
          </label>
          <input
            id="site-name"
            required
            autoFocus
            placeholder="My Shopify Store"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`mt-1 ${inputField}`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="site-url">
            URL
          </label>
          <input
            id="site-url"
            required
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className={`mt-1 ${inputField}`}
          />
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-sev-critical">{error}</p>}

      <div className="mt-5 flex items-center gap-3">
        <button type="submit" disabled={loading} className={btnPrimary}>
          {loading ? "Adding…" : "Add site"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={btnOutline}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export function AddSiteForm({ startOpen = false }: { startOpen?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open || startOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, startOpen]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setName("");
      setUrl("");
      if (!startOpen) setOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  // Empty account: no dialog, just the form.
  if (startOpen) {
    return (
      <div className="rounded-lg border border-line bg-surface p-6 shadow-sm">
        <Fields
          name={name}
          url={url}
          setName={setName}
          setUrl={setUrl}
          error={error}
          loading={loading}
          onSubmit={handleSubmit}
        />
      </div>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={btnPrimary}>
        <Plus size={15} className="mr-1.5" />
        Add a site
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/40 p-4 pt-24"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-site-title"
              className="w-full max-w-lg rounded-lg bg-surface p-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id="add-site-title" className="text-lg font-semibold tracking-tight">
                    Add a site
                  </h2>
                  <p className="mt-0.5 text-sm text-ink/60">
                    We check the URL is reachable before saving it.
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="rounded-sm p-1 text-ink/40 transition-colors hover:bg-clay hover:text-ink"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mt-5">
                <Fields
                  name={name}
                  url={url}
                  setName={setName}
                  setUrl={setUrl}
                  error={error}
                  loading={loading}
                  onSubmit={handleSubmit}
                  onCancel={() => setOpen(false)}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
