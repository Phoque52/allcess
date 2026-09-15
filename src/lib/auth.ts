import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { googleConfigured } from "@/lib/providers";
import { SITE_URL } from "@/lib/site-meta";

// Behind Railway's proxy, Next.js builds each request's URL from the
// container's own address, so Auth.js sent people to https://localhost:8080
// after signing out (and would hand Google the same address as its callback).
// AUTH_URL pins the public address. It's filled in from the site URL that
// production already sets, so there's no second variable to forget; an
// explicit AUTH_URL still wins.
if (!process.env.AUTH_URL && process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
  process.env.AUTH_URL = SITE_URL;
}

// Auth.js does not support database-backed sessions for the Credentials
// provider (there's no OAuth callback for it to hook a session-creation step
// into), so this uses JWT sessions for every provider. Without database
// sessions the Prisma Adapter can't own user/account creation either, so the
// Google link-up is done by hand in the `signIn` callback below.
export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  // Auth.js only trusts the incoming host automatically on Vercel and
  // Cloudflare Pages. Anywhere else, requests arrive through a proxy (here
  // Railway's edge, then Cloudflare) and every auth route fails with
  // UntrustedHost unless this is on. Set in code rather than as the
  // AUTH_TRUST_HOST variable so a forgotten setting can't break sign-in.
  trustHost: true,
  providers: [
    // Only registered once credentials exist, so a missing key is a hidden
    // button rather than a broken sign-in page.
    ...(googleConfigured()
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: false,
          }),
        ]
      : []),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials, request) => {
        if (!rateLimit(`login:${clientIp(request)}`, 10, 15 * 60 * 1000)) {
          throw new Error("Too many login attempts. Try again in a few minutes.");
        }

        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });
        if (!user) return null;

        // Google-only accounts have no password to compare against. Bcrypt a
        // throwaway value anyway so the response time doesn't reveal which
        // addresses exist without a password.
        if (!user.passwordHash) {
          await bcrypt.compare(parsed.data.password, "$2a$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidin");
          return null;
        }

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return { id: user.id, email: user.email };
      },
    }),
  ],
  callbacks: {
    /**
     * Google sign-in: find-or-create the local user and record the provider
     * link. Linking to an existing password account is only allowed when
     * Google says the address is verified — otherwise anyone able to create
     * an unverified Google profile with someone else's address could claim
     * their account.
     */
    signIn: async ({ user, account, profile }) => {
      if (account?.provider !== "google") return true;

      const email = user.email?.toLowerCase();
      if (!email) return false;
      if (profile?.email_verified === false) return false;

      const existing = await prisma.user.findUnique({
        where: { email },
        include: { accounts: true },
      });

      if (!existing) {
        const created = await prisma.user.create({
          data: {
            email,
            name: user.name ?? null,
            image: user.image ?? null,
            emailVerified: new Date(),
            accounts: {
              create: {
                type: account.type,
                provider: account.provider,
                providerAccountId: account.providerAccountId,
                access_token: account.access_token,
                refresh_token: account.refresh_token,
                expires_at: account.expires_at,
                token_type: account.token_type,
                scope: account.scope,
                id_token: account.id_token,
              },
            },
          },
        });
        user.id = created.id;
        return true;
      }

      const alreadyLinked = existing.accounts.some(
        (a) => a.provider === "google" && a.providerAccountId === account.providerAccountId
      );
      if (!alreadyLinked) {
        await prisma.account.create({
          data: {
            userId: existing.id,
            type: account.type,
            provider: account.provider,
            providerAccountId: account.providerAccountId,
            access_token: account.access_token,
            refresh_token: account.refresh_token,
            expires_at: account.expires_at,
            token_type: account.token_type,
            scope: account.scope,
            id_token: account.id_token,
          },
        });
      }

      if (!existing.emailVerified) {
        await prisma.user.update({
          where: { id: existing.id },
          data: { emailVerified: new Date() },
        });
      }

      user.id = existing.id;
      return true;
    },

    /**
     * Sessions are JWTs, so a password change can't delete them server-side.
     * Instead the token carries the account's `sessionsVersion` from the
     * moment it was issued, and every later read compares it against the
     * current value. Incrementing the counter therefore invalidates every
     * token minted before it — which is what makes "changing your password
     * signs out your other devices" real rather than cosmetic. Returning null
     * here kills the session.
     *
     * A counter rather than a timestamp on purpose: comparing wall-clock
     * times across Postgres and the app invites timezone and skew bugs, and
     * a security check is the last place that should be approximate.
     * Costs one primary-key lookup per request, the right trade at this scale.
     */
    jwt: async ({ token, user }) => {
      if (user?.id) {
        const record = await prisma.user.findUnique({
          where: { id: user.id },
          select: { sessionsVersion: true },
        });
        token.id = user.id;
        token.sessionsVersion = record?.sessionsVersion ?? 0;
        return token;
      }

      const userId = token.id as string | undefined;
      if (!userId) return token;

      const record = await prisma.user.findUnique({
        where: { id: userId },
        select: { sessionsVersion: true },
      });
      // Account deleted underneath an open session.
      if (!record) return null;

      // A token with no stamp predates this check entirely — refuse it.
      if (typeof token.sessionsVersion !== "number") return null;
      if (token.sessionsVersion < record.sessionsVersion) return null;

      return token;
    },

    session: async ({ session, token }) => {
      if (session.user) session.user.id = token.id as string;
      return session;
    },
  },
});
