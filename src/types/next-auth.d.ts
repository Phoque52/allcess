import "next-auth/jwt";

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    /** Snapshot of the account's `sessionsVersion` when this token was issued. */
    sessionsVersion?: number;
  }
}
