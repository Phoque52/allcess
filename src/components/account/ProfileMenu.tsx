"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { User, Settings, CreditCard, Send, LogOut } from "lucide-react";
import { Avatar } from "@/components/account/Avatar";
import { ThemeToggle } from "@/components/ThemeToggle";

export function ProfileMenu({
  name,
  email,
  image,
  isAdmin = false,
}: {
  name: string | null;
  email: string;
  image: string | null;
  isAdmin?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-10 items-center gap-2.5 rounded-md px-2 transition-colors duration-150 hover:bg-clay"
      >
        <Avatar name={name} email={email} image={image} size={28} />
        <span className="hidden max-w-[10rem] truncate text-sm font-medium text-ink sm:inline">
          {name || email}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            className="absolute right-0 z-40 mt-1 w-56 origin-top-right rounded-lg border border-line bg-surface p-1 shadow-lg"
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
          >
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink transition-colors hover:bg-clay"
            >
              <User size={15} className="text-ink/60" />
              Profile
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink transition-colors hover:bg-clay"
            >
              <Settings size={15} className="text-ink/60" />
              Settings
            </Link>
            <Link
              href="/settings/billing"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink transition-colors hover:bg-clay"
            >
              <CreditCard size={15} className="text-ink/60" />
              Billing
            </Link>
            {isAdmin && (
              <Link
                href="/admin/outreach"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-ink transition-colors hover:bg-clay"
              >
                <Send size={15} className="text-ink/60" />
                Outreach
              </Link>
            )}
            <div className="my-1 border-t border-line" />
            {/* Deliberately does not close the menu: it is a setting you may
                want to flip back immediately, not a navigation. */}
            <ThemeToggle variant="menuitem" />
            <div className="my-1 border-t border-line" />
            <button
              type="button"
              role="menuitem"
              onClick={() => signOut({ redirectTo: "/login" })}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-sev-critical transition-colors hover:bg-sev-critical-soft"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
