/*
  Warnings:

  - You are about to drop the column `rawResults` on the `Scan` table. All the data in the column will be lost.
  - Added the required column `scanPageId` to the `Violation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Scan" DROP COLUMN "rawResults",
ADD COLUMN     "pagesFound" INTEGER,
ADD COLUMN     "pagesScanned" INTEGER,
ADD COLUMN     "truncated" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Violation" ADD COLUMN     "scanPageId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "ScanPage" (
    "id" TEXT NOT NULL,
    "scanId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "status" "ScanStatus" NOT NULL DEFAULT 'PENDING',
    "errorMessage" TEXT,
    "scannedAt" TIMESTAMP(3),
    "violationCount" INTEGER,
    "criticalCount" INTEGER,
    "seriousCount" INTEGER,
    "moderateCount" INTEGER,
    "minorCount" INTEGER,

    CONSTRAINT "ScanPage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ScanPage_scanId_idx" ON "ScanPage"("scanId");

-- CreateIndex
CREATE INDEX "Violation_scanPageId_idx" ON "Violation"("scanPageId");

-- AddForeignKey
ALTER TABLE "ScanPage" ADD CONSTRAINT "ScanPage_scanId_fkey" FOREIGN KEY ("scanId") REFERENCES "Scan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Violation" ADD CONSTRAINT "Violation_scanPageId_fkey" FOREIGN KEY ("scanPageId") REFERENCES "ScanPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
