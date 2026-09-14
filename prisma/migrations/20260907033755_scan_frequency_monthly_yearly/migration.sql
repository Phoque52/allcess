-- Additive only: existing NONE/DAILY/WEEKLY rows are untouched.
ALTER TYPE "ScanFrequency" ADD VALUE 'MONTHLY';
ALTER TYPE "ScanFrequency" ADD VALUE 'YEARLY';
