-- AlterTable
ALTER TABLE "OutreachEmail" ADD COLUMN "providerId" TEXT;

-- CreateTable
CREATE TABLE "OutreachMailbox" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "provider" TEXT NOT NULL DEFAULT 'zoho',
    "region" TEXT NOT NULL DEFAULT 'eu',
    "email" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "clientSecretEncrypted" TEXT NOT NULL,
    "refreshTokenEncrypted" TEXT NOT NULL,
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OutreachMailbox_pkey" PRIMARY KEY ("id")
);
