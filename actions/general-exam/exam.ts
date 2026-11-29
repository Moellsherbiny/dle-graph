
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

async function getStudentId() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "STUDENT") {
    throw new Error("غير مصرح لك بتنفيذ هذا الإجراء");
  }

  return session.user.id;
}

export async function startAttemptAction(examId: string) {
  const studentId = await getStudentId();

  const exam = await prisma.generalExam.findUnique({
    where: { id: examId },
    select: { id: true, questions: { select: { id: true } } },
  });

  if (!exam || exam.questions.length === 0) {
    throw new Error("الاختبار غير متاح");
  }

  // The unique constraint guarantees one attempt per student per exam.
  const attempt = await prisma.generalExamAttempt.upsert({
    where: {
      studentId_generalExamId: { studentId, generalExamId: examId },
    },
    create: {
      studentId,
      generalExamId: examId,
    },
    update: {},
  });

  revalidatePath(`/dashboard/general-exams/${examId}`);

  return { id: attempt.id, submitted: Boolean(attempt.submittedAt) };
}

export async function saveAnswerAction(
  attemptId: string,
  questionId: string,
  optionId: string,
) {
  const studentId = await getStudentId();

  const attempt = await prisma.generalExamAttempt.findFirst({
    where: { id: attemptId, studentId, submittedAt: null },
  });

  if (!attempt) {
    throw new Error("المحاولة غير متاحة");
  }

  const option = await prisma.generalExamQuestionOption.findFirst({
    where: { id: optionId, questionId },
    select: { id: true, isCorrect: true },
  });

  if (!option) {
    throw new Error("الإجابة غير صحيحة");
  }

  await prisma.generalExamAnswer.upsert({
    where: {
      attemptId_questionId: { attemptId, questionId },
    },
    create: {
      attemptId,
      questionId,
      studentId,
      optionId,
      isCorrect: option.isCorrect,
    },
    update: {
      optionId,
      isCorrect: option.isCorrect,
    },
  });

  return { success: true };
}

export async function submitAttemptAction(attemptId: string) {
  const studentId = await getStudentId();

  const attempt = await prisma.generalExamAttempt.findFirst({
    where: { id: attemptId, studentId, submittedAt: null },
    include: {
      exam: {
        select: { questions: { select: { id: true } } },
      },
      answers: {
        select: { isCorrect: true },
      },
    },
  });

  if (!attempt) {
    throw new Error("المحاولة غير متاحة أو تم تسليمها بالفعل");
  }

  const totalScore = attempt.exam.questions.length;
  const score = attempt.answers.filter((answer) => answer.isCorrect).length;

  await prisma.generalExamAttempt.updateMany({
    where: { id: attemptId, studentId, submittedAt: null },
    data: {
      score,
      totalScore,
      submittedAt: new Date(),
    },
  });

  revalidatePath(`/dashboard/general-exams/${attempt.generalExamId}`);

  return { score, totalScore };
}


import { redirect } from "next/navigation";

export async function startExamAndRedirectAction(examId: string) {
  await startAttemptAction(examId);
  redirect(`/dashboard/general-exams/${examId}`);
}
