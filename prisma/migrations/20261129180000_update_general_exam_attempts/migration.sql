
BEGIN;

-- Add attemptId as nullable to preserve existing answers.
ALTER TABLE "GeneralExamAnswer"
ADD COLUMN "attemptId" TEXT;

-- Link answers to their attempts.
ALTER TABLE "GeneralExamAnswer"
ADD CONSTRAINT "GeneralExamAnswer_attemptId_fkey"
FOREIGN KEY ("attemptId")
REFERENCES "GeneralExamAttempt"("id")
ON DELETE CASCADE
ON UPDATE CASCADE;

-- Link selected options to answers.
ALTER TABLE "GeneralExamAnswer"
ADD CONSTRAINT "GeneralExamAnswer_optionId_fkey"
FOREIGN KEY ("optionId")
REFERENCES "GeneralExamQuestionOption"("id")
ON DELETE SET NULL
ON UPDATE CASCADE;

-- Enforce one attempt per student per exam.
CREATE UNIQUE INDEX "GeneralExamAttempt_studentId_generalExamId_key"
ON "GeneralExamAttempt"("studentId", "generalExamId");

COMMIT;
