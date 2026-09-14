-- Replace the session-invalidation timestamp with a monotonic counter.
-- The old column held only bookkeeping (no user data); dropping it resets
-- every existing session, which is the intended, safe outcome here.
ALTER TABLE "User" DROP COLUMN "sessionsValidFrom";
ALTER TABLE "User" ADD COLUMN "sessionsVersion" INTEGER NOT NULL DEFAULT 0;
