-- CreateEnum
CREATE TYPE "Platform" AS ENUM ('SHOPIFY', 'WOOCOMMERCE', 'OTHER');

-- AlterTable
ALTER TABLE "Scan" ADD COLUMN     "platform" "Platform";
