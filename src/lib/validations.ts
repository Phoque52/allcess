import { z } from "zod";

/**
 * Password rules. Length does most of the real work, so the floor is 10
 * rather than 8, with a cheap check against the handful of passwords that
 * dominate credential-stuffing lists. Deliberately no symbol/case/digit
 * composition rules — they push people toward "Password1!" and NIST advises
 * against them.
 */
const COMMON_PASSWORDS = new Set([
  "password",
  "password1",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwertyuiop",
  "iloveyou",
  "letmein123",
  "adminadmin",
  "welcome123",
  "abc12345",
]);

export const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters")
  .max(200, "Password is too long")
  .refine((value) => !COMMON_PASSWORDS.has(value.toLowerCase()), {
    message: "That password is too common. Pick something harder to guess.",
  });

export const signUpSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const addSiteSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  url: z.string().trim().url("Enter a valid URL, e.g. https://example.com"),
});

/** Profile fields a user can change without re-entering their password. */
export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, "Name can't be empty").max(100).optional(),
  image: z.string().max(2_000_000, "Image is too large").optional(),
  emailNotifications: z.boolean().optional(),
});

/** Changing the address on the account always requires the current password. */
export const changeEmailSchema = z.object({
  newEmail: z.string().trim().email("Enter a valid email address"),
  currentPassword: z.string().min(1, "Enter your current password"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),
  newPassword: passwordSchema,
});

export const updateSiteScheduleSchema = z.object({
  scanFrequency: z.enum(["NONE", "DAILY", "WEEKLY", "MONTHLY", "YEARLY"]),
});

/**
 * Lowercases the host, drops the fragment, and strips a trailing slash so
 * "https://Example.com/" and "https://example.com" are treated as the same
 * site for the per-user uniqueness check.
 */
export function normalizeUrl(rawUrl: string): string {
  const url = new URL(rawUrl);
  const pathname = url.pathname.replace(/\/+$/, "");
  return `${url.protocol}//${url.hostname.toLowerCase()}${url.port ? `:${url.port}` : ""}${pathname}${url.search}`;
}
