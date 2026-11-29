
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getTeacherPrePostResultsAction() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false as const,
        error: "UNAUTHORIZED",
        message: "يجب تسجيل الدخول أولاً.",
      };
    }

    // Verify teacher role from the database
    const teacher = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (!teacher || teacher.role !== "TEACHER") {
      return {
        success: false as const,
        error: "FORBIDDEN",
        message: "ليس لديك صلاحية الوصول إلى هذه البيانات.",
      };
    }

    // Get students enrolled in courses owned by this teacher
    const courses = await prisma.course.findMany({
      where: {
        teacherId: session.user.id,
      },
      select: {
        id: true,
        title: true,
        enrollments: {
          select: {
            student: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Build a unique list of students
    const studentsMap = new Map<
      string,
      {
        id: string;
        name: string | null;
        email: string;
        courses: { id: string; title: string }[];
      }
    >();

    for (const course of courses) {
      for (const enrollment of course.enrollments) {
        const student = enrollment.student;

        const existing = studentsMap.get(student.id);

        if (existing) {
          if (!existing.courses.some((item) => item.id === course.id)) {
            existing.courses.push({
              id: course.id,
              title: course.title,
            });
          }
        } else {
          studentsMap.set(student.id, {
            id: student.id,
            name: student.name,
            email: student.email,
            courses: [
              {
                id: course.id,
                title: course.title,
              },
            ],
          });
        }
      }
    }

    const students = Array.from(studentsMap.values());
    const studentIds = students.map((student) => student.id);

    if (studentIds.length === 0) {
      return {
        success: true as const,
        results: [],
        summary: {
          totalStudents: 0,
          studentsWithPreExam: 0,
          studentsWithPostExam: 0,
          studentsCompletedBoth: 0,
        },
      };
    }

    // Get submitted PRE and POST attempts for these students
    const attempts = await prisma.generalExamAttempt.findMany({
      where: {
        studentId: {
          in: studentIds,
        },
        submittedAt: {
          not: null,
        },
        exam: {
          type: {
            in: ["PRE", "POST"],
          },
        },
      },
      orderBy: {
        submittedAt: "desc",
      },
      include: {
        exam: {
          include: {
            questions: {
              include: {
                options: true,
              },
            },
          },
        },
        answers: {
          include: {
            option: true,
          },
        },
      },
    });

    // Format one attempt with its questions and answers
    const formatAttempt = (attempt: (typeof attempts)[number]) => {
      const answersMap = new Map(
        attempt.answers.map((answer) => [
          answer.questionId,
          answer,
        ])
      );

      const questions = attempt.exam.questions.map((question) => {
        const answer = answersMap.get(question.id);

        const correctAnswers = question.options
          .filter((option) => option.isCorrect)
          .map((option) => ({
            id: option.id,
            text: option.text,
          }));

        const studentAnswer = answer?.option
          ? {
              id: answer.option.id,
              text: answer.option.text,
            }
          : null;

        return {
          id: question.id,
          text: question.text,

          options: question.options.map((option) => ({
            id: option.id,
            text: option.text,
            isCorrect: option.isCorrect,
            isSelected: option.id === answer?.optionId,
          })),

          studentAnswer,
          correctAnswers,

          isAnswered: !!answer,
          isCorrect: answer ? answer.isCorrect : null,
        };
      });

      return {
        id: attempt.id,
        exam: {
          id: attempt.exam.id,
          title: attempt.exam.title,
          type: attempt.exam.type,
        },

        score: attempt.score,
        totalScore: attempt.totalScore,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,

        statistics: {
          totalQuestions: questions.length,
          answeredQuestions: questions.filter(
            (question) => question.isAnswered
          ).length,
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
    };

    // Group attempts by student and exam type
    const results = students.map((student) => {
      const studentAttempts = attempts.filter(
        (attempt) => attempt.studentId === student.id
      );

      const preAttempt = studentAttempts.find(
        (attempt) => attempt.exam.type === "PRE"
      );

      const postAttempt = studentAttempts.find(
        (attempt) => attempt.exam.type === "POST"
      );

      return {
        student,
        pre: preAttempt ? formatAttempt(preAttempt) : null,
        post: postAttempt ? formatAttempt(postAttempt) : null,
      };
    });

    const studentsWithPreExam = results.filter(
      (result) => result.pre !== null
    ).length;

    const studentsWithPostExam = results.filter(
      (result) => result.post !== null
    ).length;

    const studentsCompletedBoth = results.filter(
      (result) => result.pre !== null && result.post !== null
    ).length;

    return {
      success: true as const,
      results,
      summary: {
        totalStudents: results.length,
        studentsWithPreExam,
        studentsWithPostExam,
        studentsCompletedBoth,
      },
    };
  } catch (error) {
    console.error("getTeacherPrePostResultsAction error:", error);

    return {
      success: false as const,
      error: "SERVER_ERROR",
      message: "حدث خطأ أثناء تحميل نتائج الطلاب.",
    };
  }
}
