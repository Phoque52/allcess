"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { User, Settings, LogOut } from "lucide-react";
import { Avatar } from "@/components/account/Avatar";
import { ThemeToggle } from "@/components/ThemeToggle";

export function ProfileMenu({
  name,
  email,
  image,
}: {
  name: string | null;
  email: string;
  image: string | null;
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
        className="flex items-center gap-2 rounded-md px-2 py-1.5 transition-colors duration-150 hover:bg-clay/40 focus:outline-none focus:ring-2 focus:ring-rust"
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
            className="absolute right-0 z-40 mt-2 w-48 origin-top-right rounded-md border border-line bg-surface py-1 shadow-lg"
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
          >
            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink transition-colors hover:bg-clay/40"
            >
              <User size={15} className="text-ink/60" />
              Profile
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-4 py-2 text-sm text-ink transition-colors hover:bg-clay/40"
            >
              <Settings size={15} className="text-ink/60" />
              Settings
            </Link>
            <div className="my-1 border-t border-line" />
            {/* Deliberately does not close the menu: it is a setting you may
                want to flip back immediately, not a navigation. */}
            <ThemeToggle variant="menuitem" />
            <div className="my-1 border-t border-line" />
            <button
              type="button"
              role="menuitem"
              onClick={() => signOut({ redirectTo: "/login" })}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-sev-critical transition-colors hover:bg-clay/40"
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
