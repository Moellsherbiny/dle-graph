
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getPrePostExamResultsAction() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false as const,
        error: "UNAUTHORIZED",
        message: "يجب تسجيل الدخول أولاً.",
      };
    }

    const studentId = session.user.id;

    const exams = await prisma.generalExam.findMany({
      where: {
        type: {
          in: ["PRE", "POST"],
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      include: {
        questions: {
          include: {
            options: true,
            answers: {
              where: {
                studentId,
              },
            },
          },
        },
        attempts: {
          where: {
            studentId,
          },
          orderBy: {
            submittedAt: "desc",
          },
        },
      },
    });

    const results = exams.map((exam) => {
      const attempt = exam.attempts[0] ?? null;

      const questions = exam.questions.map((question) => {
        const studentAnswer = question.answers[0] ?? null;

        const selectedOption = studentAnswer
          ? question.options.find(
              (option) => option.id === studentAnswer.optionId
            ) ?? null
          : null;

        const correctOptions = question.options.filter(
          (option) => option.isCorrect
        );

        return {
          id: question.id,
          text: question.text,

          options: question.options.map((option) => ({
            id: option.id,
            text: option.text,
            isCorrect: option.isCorrect,
            isSelected: option.id === studentAnswer?.optionId,
          })),

          studentAnswer: selectedOption
            ? {
                id: selectedOption.id,
                text: selectedOption.text,
              }
            : null,

          correctAnswers: correctOptions.map((option) => ({
            id: option.id,
            text: option.text,
          })),

          isCorrect: studentAnswer?.isCorrect ?? null,
          isAnswered: !!studentAnswer,
        };
      });

      const answeredQuestions = questions.filter(
        (question) => question.isAnswered
      );

      return {
        exam: {
          id: exam.id,
          title: exam.title,
          type: exam.type,
        },

        attempt: attempt
          ? {
              id: attempt.id,
              score: attempt.score,
              totalScore: attempt.totalScore,
              startedAt: attempt.startedAt,
              submittedAt: attempt.submittedAt,
            }
          : null,

        statistics: {
          totalQuestions: questions.length,
          answeredQuestions: answeredQuestions.length,
          correctAnswers: questions.filter(
            (question) => question.isCorrect === true
          ).length,
          wrongAnswers: questions.filter(
            (question) => question.isCorrect === false
          ).length,
          unansweredQuestions: questions.filter(
            (question) => !question.isAnswered
          ).length,
        },

        questions,
      };
    });

    return {
      success: true as const,
      results,
    };
  } catch (error) {
    console.error("getPrePostExamResultsAction error:", error);

    return {
      success: false as const,
      error: "SERVER_ERROR",
      message: "حدث خطأ أثناء تحميل نتائج الاختبارات القبلية والبعدية.",
    };
  }
}
