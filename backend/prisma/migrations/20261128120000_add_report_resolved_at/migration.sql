-- KAN-68: when a report became REUNITED or CLOSED, for "last 30 days" analytics.

-- AlterTable
ALTER TABLE "pet_reports" ADD COLUMN     "resolved_at" TIMESTAMP(3);

-- Reports resolved before this column existed: the last update is the best
-- record of when that happened (it's exact unless they were edited afterwards)
UPDATE "pet_reports" SET "resolved_at" = "updated_at" WHERE "status" IN ('REUNITED', 'CLOSED');
