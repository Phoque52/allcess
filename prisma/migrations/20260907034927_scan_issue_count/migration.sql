-- Distinct failing rules per scan, alongside the existing element-level count.
ALTER TABLE "Scan" ADD COLUMN "issueCount" INTEGER;

-- Backfill from existing violations so historical scans read correctly too.
UPDATE "Scan" s
SET "issueCount" = sub.rules
FROM (
  SELECT "scanId", COUNT(DISTINCT "ruleId") AS rules
  FROM "Violation"
  GROUP BY "scanId"
) sub
WHERE s.id = sub."scanId";

-- A completed scan that found nothing has zero issues, not an unknown count.
UPDATE "Scan"
SET "issueCount" = 0
WHERE "issueCount" IS NULL AND status = 'COMPLETED';
