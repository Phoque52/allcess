"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Avatar } from "@/components/account/Avatar";
import { btnOutline, btnPrimary, inputField } from "@/lib/styles";

const AVATAR_SIZE = 200;

function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Couldn't read that file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Couldn't read that image."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = AVATAR_SIZE;
        canvas.height = AVATAR_SIZE;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Couldn't process that image."));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileForm({
  user,
}: {
  user: { name: string | null; email: string; image: string | null };
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user.name ?? "");
  const email = user.email;
  const [image, setImage] = useState(user.image ?? "");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      setStatus("error");
      return;
    }
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setImage(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't process that image.");
      setStatus("error");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, image }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setStatus("success");
      router.refresh();
    } catch {
      setError("Something went wrong. Check your connection and try again.");
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar name={name} email={email} image={image || null} size={64} />
        <div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`${btnOutline} px-3 py-1.5`}
          >
            Change picture
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-ink" htmlFor="profile-name">
          Name
        </label>
        <input
          id="profile-name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={`mt-1.5 ${inputField}`}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-ink/70" htmlFor="profile-email">
          Email
        </label>
        <input
          id="profile-email"
          type="email"
          value={email}
          disabled
          className={`mt-1.5 ${inputField} cursor-not-allowed bg-clay/40 text-ink/60`}
        />
        <p className="mt-1 text-xs text-ink/70">
          Changing your email needs your password —{" "}
          <Link href="/settings" className="text-rust-deep underline hover:text-rust-deeper">
            do it in Settings
          </Link>
          .
        </p>
      </div>

      {status === "error" && error && <p className="text-sm text-sev-critical">{error}</p>}
      {status === "success" && (
        <motion.p
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-ok"
        >
          Your changes have been saved.
        </motion.p>
      )}

      <button type="submit" disabled={status === "loading"} className={btnPrimary}>
        {status === "loading" ? "Saving…" : "Save changes"}
      </button>
    </form>
  );
}
