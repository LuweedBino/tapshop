-- AlterTable
ALTER TABLE "PhoneTake" ADD COLUMN     "kind" TEXT NOT NULL DEFAULT 'clip',
ADD COLUMN     "meta" JSONB;
