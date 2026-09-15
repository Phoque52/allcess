-- Additive with a default: every existing scan counts as started by hand, so none of them sends an email.
ALTER TABLE "Scan" ADD COLUMN "scheduled" BOOLEAN NOT NULL DEFAULT false;
