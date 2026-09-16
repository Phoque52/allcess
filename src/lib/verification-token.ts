import { randomBytes, createHash, timingSafeEqual } from "crypto";
import type { TokenPurpose } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Single-use email tokens. The raw token only ever exists in the link we
 * email; the database holds nothing but its SHA-256, so a leaked dump can't
 * be replayed to take over an address.
 */

const TOKEN_BYTES = 32;
export const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export async function createVerificationToken(params: {
  userId: string;
  purpose: TokenPurpose;
  target: string;
  /** Defaults to an hour. Signup confirmation uses longer: nobody reads that mail straight away. */
  ttlMs?: number;
}): Promise<string> {
  // Any earlier token for the same purpose is dropped, so a fresh request
  // silently invalidates a link that was already sent.
  await prisma.verificationToken.deleteMany({
    where: { userId: params.userId, purpose: params.purpose },
  });

  const raw = randomBytes(TOKEN_BYTES).toString("base64url");
  await prisma.verificationToken.create({
    data: {
      userId: params.userId,
      purpose: params.purpose,
      target: params.target,
      tokenHash: hashToken(raw),
      expiresAt: new Date(Date.now() + (params.ttlMs ?? TOKEN_TTL_MS)),
    },
  });
  return raw;
}

export interface ConsumedToken {
  userId: string;
  target: string;
}

/**
 * Validates a raw token and marks it used in the same step. Returns null for
 * anything not currently redeemable — unknown, expired, or already spent —
 * without distinguishing between those cases to the caller.
 */
export async function consumeVerificationToken(
  raw: string,
  purpose: TokenPurpose
): Promise<ConsumedToken | null> {
  if (!raw) return null;

  const record = await prisma.verificationToken.findUnique({
    where: { tokenHash: hashToken(raw) },
  });
  if (!record || record.purpose !== purpose) return null;
  if (record.usedAt) return null;
  if (record.expiresAt.getTime() < Date.now()) return null;

  // Guard against a race where the same link is opened twice at once: the
  // update only matches while `usedAt` is still null.
  const claimed = await prisma.verificationToken.updateMany({
    where: { id: record.id, usedAt: null },
    data: { usedAt: new Date() },
  });
  if (claimed.count === 0) return null;

  return { userId: record.userId, target: record.target };
}

/** Constant-time compare for secrets that arrive as strings. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}
