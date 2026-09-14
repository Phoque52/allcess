/**
 * Which optional providers are wired up. Kept separate from `auth.ts` so a
 * page can check "should I render the Google button?" without importing the
 * whole NextAuth config.
 */
export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}
