-- Additive and nullable: existing sites keep working with no icon until their next scan.
ALTER TABLE "Site" ADD COLUMN "faviconUrl" TEXT;
