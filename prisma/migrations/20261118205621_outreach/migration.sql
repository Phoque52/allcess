-- CreateEnum
CREATE TYPE "ProspectKind" AS ENUM ('AGENCY', 'STORE');

-- CreateEnum
CREATE TYPE "ProspectStatus" AS ENUM ('NEW', 'SCANNING', 'READY', 'CONTACTED', 'FOLLOWED_UP', 'REPLIED', 'CUSTOMER', 'NOT_INTERESTED', 'UNSUBSCRIBED', 'BOUNCED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "OutreachEmailKind" AS ENUM ('FIRST', 'FOLLOW_UP');

-- CreateEnum
CREATE TYPE "OutreachEmailStatus" AS ENUM ('DRAFT', 'QUEUED', 'SENDING', 'SENT', 'FAILED', 'CANCELLED');

-- CreateTable
CREATE TABLE "Prospect" (
    "id" TEXT NOT NULL,
    "domain" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "ProspectKind" NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactName" TEXT,
    "country" TEXT,
    "source" TEXT,
    "notes" TEXT,
    "status" "ProspectStatus" NOT NULL DEFAULT 'NEW',
    "token" TEXT NOT NULL,
    "siteId" TEXT,
    "scanId" TEXT,
    "issueCount" INTEGER,
    "reportFirstViewedAt" TIMESTAMP(3),
    "reportViews" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Prospect_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutreachEmail" (
    "id" TEXT NOT NULL,
    "prospectId" TEXT NOT NULL,
    "kind" "OutreachEmailKind" NOT NULL,
    "status" "OutreachEmailStatus" NOT NULL DEFAULT 'DRAFT',
    "toEmail" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "approvedAt" TIMESTAMP(3),
    "sendAfter" TIMESTAMP(3),
    "sentAt" TIMESTAMP(3),
    "messageId" TEXT,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OutreachEmail_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailSuppression" (
    "email" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailSuppression_pkey" PRIMARY KEY ("email")
);

-- CreateIndex
CREATE UNIQUE INDEX "Prospect_domain_key" ON "Prospect"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "Prospect_token_key" ON "Prospect"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Prospect_siteId_key" ON "Prospect"("siteId");

-- CreateIndex
CREATE INDEX "Prospect_status_idx" ON "Prospect"("status");

-- CreateIndex
CREATE INDEX "OutreachEmail_status_sendAfter_idx" ON "OutreachEmail"("status", "sendAfter");

-- CreateIndex
CREATE INDEX "OutreachEmail_prospectId_idx" ON "OutreachEmail"("prospectId");

-- AddForeignKey
ALTER TABLE "OutreachEmail" ADD CONSTRAINT "OutreachEmail_prospectId_fkey" FOREIGN KEY ("prospectId") REFERENCES "Prospect"("id") ON DELETE CASCADE ON UPDATE CASCADE;
