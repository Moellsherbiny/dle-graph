
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type LessonQuizAttempt = {
  id: string;
  attemptNumber: number;

  score: number;
  passed: boolean;

  correctAnswers: number;
  totalQuestions: number;

  startedAt: Date;
  submittedAt: Date | null;
};

export type LessonQuizResultItem = {
  lesson: {
    id: string;
    title: string;
    order: number;
    course: {
      id: string;
      title: string;
    };
  };

  exam: {
    id: string;
    passingScore: number;
  };

  attempts: LessonQuizAttempt[];

  bestScore: number;
  attemptsCount: number;
  passed: boolean;
  latestAttempt: LessonQuizAttempt | null;
};

export type LessonQuizResultsSummary = {
  totalExams: number;
  completedExams: number;
  passedExams: number;
  failedExams: number;

  totalAttempts: number;
  totalCorrectAnswers: number;
  totalQuestions: number;

  averageScore: number;
  successRate: number;
};

export type GetLessonQuizResultsResult =
  | {
      success: true;
      results: LessonQuizResultItem[];
      summary: LessonQuizResultsSummary;
    }
  | {
      success: false;
      error: "UNAUTHORIZED" | "SERVER_ERROR";
      message: string;
    };

export async function getLessonQuizResultsAction(): Promise<GetLessonQuizResultsResult> {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        error: "UNAUTHORIZED",
        message: "يجب تسجيل الدخول أولاً.",
      };
    }

    const studentId = session.user.id;

    /*
     * جلب محاولات اختبارات الدروس الخاصة بالطالب
     */
    const attempts = await prisma.examAttempt.findMany({
      where: {
        studentId,
        exam: {
          type: "LESSON_QUIZ",
          lessonId: {
            not: null,
          },
        },
        submittedAt: {
          not: null,
        },
      },

      orderBy: [
        {
          exam: {
            lesson: {
              order: "asc",
            },
          },
        },
        {
          attemptNumber: "asc",
        },
      ],

      select: {
        id: true,
        attemptNumber: true,
        score: true,
        passed: true,
        startedAt: true,
        submittedAt: true,

        exam: {
          select: {
            id: true,
            passingScore: true,

            lesson: {
              select: {
                id: true,
                title: true,
                order: true,

                course: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },

        answers: {
          select: {
            isCorrect: true,
          },
        },
      },
    });

    /*
     * تجميع المحاولات حسب الاختبار
     */
    const groupedResults = new Map<string, LessonQuizResultItem>();

    for (const attempt of attempts) {
      const lesson = attempt.exam.lesson;

      if (!lesson) continue;

      const correctAnswers = attempt.answers.filter(
        (answer) => answer.isCorrect,
      ).length;

      const totalQuestions = attempt.answers.length;

      const formattedAttempt: LessonQuizAttempt = {
        id: attempt.id,
        attemptNumber: attempt.attemptNumber,

        score: attempt.score,
        passed: attempt.passed,

        correctAnswers,
        totalQuestions,

        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
      };

      const existing = groupedResults.get(attempt.exam.id);

      if (existing) {
        existing.attempts.push(formattedAttempt);

        if (formattedAttempt.score > existing.bestScore) {
          existing.bestScore = formattedAttempt.score;
        }

        existing.passed =
          existing.passed || formattedAttempt.passed;

        existing.latestAttempt = formattedAttempt;
      } else {
        groupedResults.set(attempt.exam.id, {
          lesson: {
            id: lesson.id,
            title: lesson.title,
            order: lesson.order,

            course: {
              id: lesson.course.id,
              title: lesson.course.title,
            },
          },

          exam: {
            id: attempt.exam.id,
            passingScore: attempt.exam.passingScore,
          },

          attempts: [formattedAttempt],

          bestScore: formattedAttempt.score,
          attemptsCount: 1,
          passed: formattedAttempt.passed,
          latestAttempt: formattedAttempt,
        });
      }
    }

    const results = Array.from(groupedResults.values()).map(
      (item) => ({
        ...item,
        attemptsCount: item.attempts.length,
      }),
    );

    /*
     * الإحصائيات
     */
    const totalExams = results.length;

    const completedExams = results.filter(
      (item) => item.attempts.length > 0,
    ).length;

    const passedExams = results.filter(
      (item) => item.passed,
    ).length;

    const failedExams = completedExams - passedExams;

    const allAttempts = results.flatMap(
      (item) => item.attempts,
    );

    const totalAttempts = allAttempts.length;

    const totalCorrectAnswers = allAttempts.reduce(
      (sum, attempt) => sum + attempt.correctAnswers,
      0,
    );

    const totalQuestions = allAttempts.reduce(
      (sum, attempt) => sum + attempt.totalQuestions,
      0,
    );

    const averageScore =
      totalAttempts > 0
        ? Math.round(
            allAttempts.reduce(
              (sum, attempt) => sum + attempt.score,
              0,
            ) / totalAttempts,
          )
        : 0;

    const successRate =
      completedExams > 0
        ? Math.round((passedExams / completedExams) * 100)
        : 0;

    return {
      success: true,

      results,

      summary: {
        totalExams,
        completedExams,
        passedExams,
        failedExams,

        totalAttempts,
        totalCorrectAnswers,
        totalQuestions,

        averageScore,
        successRate,
      },
    };
  } catch (error) {
    console.error("getLessonQuizResultsAction error:", error);

    return {
      success: false,
      error: "SERVER_ERROR",
      message: "حدث خطأ أثناء تحميل نتائج اختبارات الدروس.",
    };
  }
}
