
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound, redirect } from "next/navigation";
import ExamClient from "./client";
import { startExamAndRedirectAction } from "@/actions/general-exam/exam";

type Props = {
  params: Promise<{ examId: string }>;
};

export default async function GeneralExamPage({ params }: Props) {
  const { examId } = await params;
  const session = await auth();

  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "STUDENT") redirect("/dashboard");

  const studentId = session.user.id;

  const exam = await prisma.generalExam.findUnique({
    where: { id: examId },
    include: {
      questions: {
        orderBy: { createdAt: "asc" },
        include: {
          options: {
            select: {
              id: true,
              text: true,
              isCorrect: true,
            },
          },
        },
      },
    },
  });

  if (!exam) notFound();

  const attempt = await prisma.generalExamAttempt.findUnique({
    where: {
      studentId_generalExamId: {
        studentId,
        generalExamId: examId,
      },
    },
    include: {
      answers: {
        select: {
          questionId: true,
          optionId: true,
        },
      },
    },
  });

  // Student has not started the exam yet.
  if (!attempt) {
    return (
      <main dir="rtl" className="mx-auto max-w-3xl p-4 py-12 md:p-8">
        <section className="rounded-2xl border bg-white p-8 shadow-sm dark:bg-zinc-900">
          <p className="text-sm text-muted-foreground">
            {exam.type === "PRE" ? "الاختبار القبلي" : "الاختبار البعدي"}
          </p>

          <h1 className="mt-2 text-2xl font-bold">{exam.title}</h1>

          <div className="mt-6 space-y-3 text-sm text-muted-foreground">
            <p>عدد الأسئلة: {exam.questions.length}</p>
            <p>عدد المحاولات المتاحة: محاولة واحدة فقط</p>
            <p>
              سيتم حفظ إجاباتك تلقائيًا، ويمكنك العودة لإكمال الاختبار قبل
              تسليمه.
            </p>
            <p>
              بعد تسليم الاختبار لن تتمكن من تعديل إجاباتك أو إعادة المحاولة.
            </p>
          </div>

          <form
            action={startExamAndRedirectAction.bind(null, exam.id)}
            className="mt-8"
          >
            <button
              type="submit"
              className="w-full rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground"
            >
              ابدأ الاختبار
            </button>
          </form>
        </section>
      </main>
    );
  }

  const initialAnswers = Object.fromEntries(
    attempt.answers
      .filter((answer) => answer.optionId)
      .map((answer) => [answer.questionId, answer.optionId!]),
  );

  const questions = exam.questions.map((question) => ({
    id: question.id,
    text: question.text,
    options: question.options.map((option) => ({
      id: option.id,
      text: option.text,
      ...(attempt.submittedAt ? { isCorrect: option.isCorrect } : {}),
    })),
  }));

  return (
    <ExamClient
      examId={exam.id}
      attemptId={attempt.id}
      title={exam.title}
      type={exam.type}
      questions={questions}
      initialAnswers={initialAnswers}
      submitted={Boolean(attempt.submittedAt)}
      score={attempt.submittedAt ? attempt.score : undefined}
      totalScore={attempt.submittedAt ? attempt.totalScore : undefined}
    />
  );
}
