-- CreateEnum
CREATE TYPE "ScanFrequency" AS ENUM ('NONE', 'DAILY', 'WEEKLY');

-- AlterTable
ALTER TABLE "Site" ADD COLUMN     "nextScanAt" TIMESTAMP(3),
ADD COLUMN     "scanFrequency" "ScanFrequency" NOT NULL DEFAULT 'NONE';

-- CreateIndex
CREATE INDEX "Site_scanFrequency_nextScanAt_idx" ON "Site"("scanFrequency", "nextScanAt");
