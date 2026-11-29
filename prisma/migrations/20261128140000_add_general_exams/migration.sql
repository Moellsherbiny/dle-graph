-- CreateEnum
CREATE TYPE "GeneralExamType" AS ENUM ('PRE', 'POST');

-- CreateTable
CREATE TABLE "GeneralExam" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "GeneralExamType" NOT NULL DEFAULT 'POST',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneralExam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneralExamQuestion" (
    "id" TEXT NOT NULL,
    "generalExamId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "difficulty" "QuestionDifficulty" NOT NULL DEFAULT 'MEDIUM',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneralExamQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneralExamQuestionOption" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "GeneralExamQuestionOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneralExamAnswer" (
    "id" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "optionId" TEXT,
    "isCorrect" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GeneralExamAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneralExamAttempt" (
    "id" TEXT NOT NULL,
    "generalExamId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "totalScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "GeneralExamAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "GeneralExamQuestion_generalExamId_difficulty_idx" ON "GeneralExamQuestion"("generalExamId", "difficulty");

-- CreateIndex
CREATE INDEX "GeneralExamQuestionOption_questionId_idx" ON "GeneralExamQuestionOption"("questionId");

-- CreateIndex
CREATE INDEX "GeneralExamAttempt_studentId_generalExamId_idx" ON "GeneralExamAttempt"("studentId", "generalExamId");

-- AddForeignKey
ALTER TABLE "GeneralExamQuestion" ADD CONSTRAINT "GeneralExamQuestion_generalExamId_fkey" FOREIGN KEY ("generalExamId") REFERENCES "GeneralExam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneralExamQuestionOption" ADD CONSTRAINT "GeneralExamQuestionOption_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "GeneralExamQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneralExamAnswer" ADD CONSTRAINT "GeneralExamAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "GeneralExamQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneralExamAttempt" ADD CONSTRAINT "GeneralExamAttempt_generalExamId_fkey" FOREIGN KEY ("generalExamId") REFERENCES "GeneralExam"("id") ON DELETE CASCADE ON UPDATE CASCADE;
