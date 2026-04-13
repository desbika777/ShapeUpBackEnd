-- Add owner scope columns
ALTER TABLE "public"."Plan" ADD COLUMN "ownerId" TEXT;
ALTER TABLE "public"."Student" ADD COLUMN "ownerId" TEXT;
ALTER TABLE "public"."Workout" ADD COLUMN "ownerId" TEXT;

-- Backfill existing records to the oldest registered user
WITH "oldest_user" AS (
    SELECT "id"
    FROM "public"."User"
    ORDER BY "createdAt" ASC
    LIMIT 1
)
UPDATE "public"."Plan" AS "plan"
SET "ownerId" = "oldest_user"."id"
FROM "oldest_user"
WHERE "plan"."ownerId" IS NULL;

UPDATE "public"."Student" AS "student"
SET "ownerId" = "plan"."ownerId"
FROM "public"."Plan" AS "plan"
WHERE "student"."planId" = "plan"."id"
  AND "student"."ownerId" IS NULL;

UPDATE "public"."Workout" AS "workout"
SET "ownerId" = "student"."ownerId"
FROM "public"."Student" AS "student"
WHERE "workout"."studentId" = "student"."id"
  AND "workout"."ownerId" IS NULL;

ALTER TABLE "public"."Plan" ALTER COLUMN "ownerId" SET NOT NULL;
ALTER TABLE "public"."Student" ALTER COLUMN "ownerId" SET NOT NULL;
ALTER TABLE "public"."Workout" ALTER COLUMN "ownerId" SET NOT NULL;

DROP INDEX "public"."Student_email_key";
DROP INDEX "public"."Student_cpf_key";

CREATE INDEX "Plan_ownerId_idx" ON "public"."Plan"("ownerId");
CREATE INDEX "Student_ownerId_idx" ON "public"."Student"("ownerId");
CREATE INDEX "Student_ownerId_planId_idx" ON "public"."Student"("ownerId", "planId");
CREATE INDEX "Workout_ownerId_idx" ON "public"."Workout"("ownerId");
CREATE INDEX "Workout_ownerId_studentId_idx" ON "public"."Workout"("ownerId", "studentId");

CREATE UNIQUE INDEX "Student_ownerId_email_key" ON "public"."Student"("ownerId", "email");
CREATE UNIQUE INDEX "Student_ownerId_cpf_key" ON "public"."Student"("ownerId", "cpf");

ALTER TABLE "public"."Plan" ADD CONSTRAINT "Plan_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Student" ADD CONSTRAINT "Student_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."Workout" ADD CONSTRAINT "Workout_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
