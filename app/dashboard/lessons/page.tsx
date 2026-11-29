
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import LessonsClient from "@/components/lessons/lessons-page-client";
import { checkPreQuizGuard } from "@/lib/helpers/pre-quiz-guard";

export default async function LessonsPage() {
  const session = await auth();

  await checkPreQuizGuard();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "STUDENT") {
    redirect("/dashboard");
  }

  const studentId = session.user.id;

  // Fetch enrolled course and the latest post-test.
  const [enrollment, postExam] = await Promise.all([
    prisma.enrollment.findFirst({
      where: {
        studentId,
      },
      select: {
        course: {
          select: {
            id: true,
            title: true,
            description: true,

            lessons: {
              orderBy: {
                order: "asc",
              },

              select: {
                id: true,
                title: true,
                order: true,

                progress: {
                  where: {
                    studentId,
                  },
                  select: {
                    status: true,
                    bestScore: true,
                    attemptsCount: true,
                    unlockedAt: true,
                    completedAt: true,
                  },
                  take: 1,
                },

                _count: {
                  select: {
                    contentVariants: true,
                    questions: true,
                  },
                },
              },
            },
          },
        },
      },
    }),

    prisma.generalExam.findFirst({
      where: {
        type: "POST",
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        title: true,
      },
    }),
  ]);

  // Get the student's post-test attempt.
  const postExamAttempt = postExam
    ? await prisma.generalExamAttempt.findFirst({
        where: {
          studentId,
          generalExamId: postExam.id,
        },
        select: {
          submittedAt: true,
        },
      })
    : null;

  const formattedPostTest = postExam
    ? {
        id: postExam.id,
        title: postExam.title,
        status: postExamAttempt?.submittedAt
          ? ("COMPLETED" as const)
          : ("NOT_STARTED" as const),
      }
    : null;

  // No enrolled course.
  if (!enrollment?.course) {
    return (
      <LessonsClient
        course={null}
        postTest={formattedPostTest}
      />
    );
  }

  const lessons = enrollment.course.lessons;

  // Format lesson progress and availability.
  const formattedLessons = lessons.map((lesson, index) => {
    const progress = lesson.progress[0];

    const isPassed = progress?.status === "PASSED";

    /*
     * The first lesson is always available.
     *
     * Every following lesson is unlocked only
     * when the previous lesson is PASSED.
     */
    const previousLesson = lessons[index - 1];
    const previousProgress = previousLesson?.progress[0];

    const previousPassed = previousProgress?.status === "PASSED";

    let status: "LOCKED" | "AVAILABLE" | "IN_PROGRESS" | "PASSED";

    if (isPassed) {
      status = "PASSED";
    } else if (index === 0) {
      status = progress ? "IN_PROGRESS" : "AVAILABLE";
    } else if (previousPassed) {
      status = progress ? "IN_PROGRESS" : "AVAILABLE";
    } else {
      status = "LOCKED";
    }

    return {
      id: lesson.id,
      title: lesson.title,
      order: lesson.order,

      status,

      bestScore: progress?.bestScore ?? 0,
      attemptsCount: progress?.attemptsCount ?? 0,

      unlockedAt: progress?.unlockedAt?.toISOString() ?? null,
      completedAt: progress?.completedAt?.toISOString() ?? null,

      contentCount: lesson._count.contentVariants,
      questionCount: lesson._count.questions,
    };
  });

  return (
    <LessonsClient
      course={{
        id: enrollment.course.id,
        title: enrollment.course.title,
        description: enrollment.course.description,
        lessons: formattedLessons,
      }}
      postTest={formattedPostTest}
    />
  );
}
