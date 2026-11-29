
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileQuestion,
  UserRound,
  XCircle,
} from "lucide-react";

import { getTeacherPrePostResultsAction } from "@/actions/teacher/get-pre-post-results";

type ExamQuestion = {
  id: string;
  text: string;
  options: {
    id: string;
    text: string;
    isCorrect: boolean;
    isSelected: boolean;
  }[];
  studentAnswer: {
    id: string;
    text: string;
  } | null;
  correctAnswers: {
    id: string;
    text: string;
  }[];
  isAnswered: boolean;
  isCorrect: boolean | null;
};

type ExamAttemptResult = {
  id: string;
  exam: {
    id: string;
    title: string;
    type: "PRE" | "POST";
  };
  score: number;
  totalScore: number;
  startedAt: Date | string;
  submittedAt: Date | string | null;
  statistics: {
    totalQuestions: number;
    answeredQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    unansweredQuestions: number;
  };
  questions: ExamQuestion[];
};

const formatDate = (date: Date | string | null) => {
  if (!date) return "غير متاح";

  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

const formatScore = (score: number) =>
  Number.isInteger(score) ? score.toString() : score.toFixed(1);

const getPercentage = (score: number, totalScore: number) =>
  totalScore > 0
    ? Math.min(100, Math.max(0, (score / totalScore) * 100))
    : 0;

export default async function TeacherExamAttemptPage({
  params,
}: {
  params: Promise<{
    studentId: string;
    attemptId: string;
  }>;
}) {
  const { studentId, attemptId } = await params;

  const response = await getTeacherPrePostResultsAction();

  if (!response.success) {
    return <MessagePage message={response.message} />;
  }

  const studentResult = response.results.find(
    (item) => item.student.id === studentId
  );

  if (!studentResult) {
    return <MessagePage message="لم يتم العثور على الطالب أو لا تملك صلاحية عرض نتائجه." />;
  }

  const attempt: ExamAttemptResult | null = [
    studentResult.pre,
    studentResult.post,
  ].find((item) => item?.id === attemptId) ?? null;

  if (!attempt || !attempt.submittedAt) {
    return <MessagePage message="لم يتم العثور على محاولة الاختبار المطلوبة." />;
  }

  const percentage = getPercentage(attempt.score, attempt.totalScore);

  const isPre = attempt.exam.type === "PRE";

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7 pb-12" dir="rtl">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href="/teacher/pre-post-results"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowRight size={17} />
          العودة إلى نتائج الطلاب
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ClipboardList size={24} />
            </div>

            <h1 className="text-2xl font-bold">
              تفاصيل محاولة الاختبار
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {attempt.exam.title}
            </p>
          </div>

          <span
            className={`w-fit rounded-lg px-3 py-1.5 text-xs font-semibold ${
              isPre
                ? "bg-blue-500/10 text-blue-600"
                : "bg-emerald-500/10 text-emerald-600"
            }`}
          >
            {isPre ? "الاختبار القبلي PRE" : "الاختبار البعدي POST"}
          </span>
        </div>
      </div>

      {/* Student Info */}
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserRound size={21} />
          </div>

          <div className="min-w-0">
            <h2 className="font-bold">
              {studentResult.student.name || "طالب بدون اسم"}
            </h2>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {studentResult.student.email}
            </p>
          </div>
        </div>

        {studentResult.student.courses.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {studentResult.student.courses.map((course) => (
              <span
                key={course.id}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-foreground"
              >
                {course.title}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Score */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">الدرجة النهائية</p>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-bold tabular-nums">
              {formatScore(attempt.score)}
            </span>
            <span className="text-muted-foreground">
              / {formatScore(attempt.totalScore)}
            </span>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full rounded-full ${
                isPre ? "bg-blue-500" : "bg-emerald-500"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <p className="mt-2 text-sm font-semibold">
            {formatScore(percentage)}%
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">تاريخ التسليم</p>

          <div className="mt-4 flex items-center gap-2">
            <Clock size={19} className="text-muted-foreground" />
            <span className="text-sm font-semibold">
              {formatDate(attempt.submittedAt)}
            </span>
          </div>

          <p className="mt-3 text-xs text-muted-foreground">
            تاريخ بدء الاختبار: {formatDate(attempt.startedAt)}
          </p>
        </div>
      </section>

      {/* Statistics */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">إحصائيات الإجابات</h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            label="إجمالي الأسئلة"
            value={attempt.statistics.totalQuestions}
            color="text-foreground"
          />
          <StatCard
            label="إجابات صحيحة"
            value={attempt.statistics.correctAnswers}
            color="text-emerald-600"
          />
          <StatCard
            label="إجابات خاطئة"
            value={attempt.statistics.wrongAnswers}
            color="text-red-500"
          />
          <StatCard
            label="بدون إجابة"
            value={attempt.statistics.unansweredQuestions}
            color="text-amber-600"
          />
        </div>
      </section>

      {/* Questions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">مراجعة الأسئلة والإجابات</h2>
          <span className="text-sm text-muted-foreground">
            {attempt.questions.length} سؤال
          </span>
        </div>

        {attempt.questions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-8 text-center">
            <FileQuestion className="mx-auto size-9 text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">
              لا توجد أسئلة لعرضها.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {attempt.questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                question={question}
                index={index}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className={`text-2xl font-bold tabular-nums ${color}`}>
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function QuestionCard({
  question,
  index,
}: {
  question: ExamQuestion;
  index: number;
}) {
  const status = !question.isAnswered
    ? {
        label: "بدون إجابة",
        icon: AlertCircle,
        color: "text-amber-600",
        background: "bg-amber-500/10",
      }
    : question.isCorrect
      ? {
          label: "إجابة صحيحة",
          icon: CheckCircle2,
          color: "text-emerald-600",
          background: "bg-emerald-500/10",
        }
      : {
          label: "إجابة خاطئة",
          icon: XCircle,
          color: "text-red-500",
          background: "bg-red-500/10",
        };

  const StatusIcon = status.icon;

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
              {index + 1}
            </span>

            <h3 className="pt-1 text-sm font-semibold leading-7">
              {question.text}
            </h3>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${status.background} ${status.color}`}
          >
            <StatusIcon size={14} />
            {status.label}
          </span>
        </div>

        <div className="space-y-2 pr-11">
          {question.options.map((option, optionIndex) => {
            const isCorrect = option.isCorrect;
            const isSelected = option.isSelected;

            let style = "border-border bg-background";
            let markerStyle = "border-border text-muted-foreground";

            if (isCorrect) {
              style = "border-emerald-500/40 bg-emerald-500/5";
              markerStyle = "border-emerald-600 bg-emerald-600 text-white";
            } else if (isSelected) {
              style = "border-red-500/40 bg-red-500/5";
              markerStyle = "border-red-500 bg-red-500 text-white";
            }

            return (
              <div
                key={option.id}
                className={`flex items-center gap-3 rounded-xl border p-3 ${style}`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${markerStyle}`}
                >
                  {String.fromCharCode(65 + optionIndex)}
                </span>

                <span className="min-w-0 flex-1 text-sm leading-6">
                  {option.text}
                </span>

                <div className="flex shrink-0 flex-col items-end gap-1">
                  {isCorrect && (
                    <span className="text-[11px] font-semibold text-emerald-600">
                      الإجابة الصحيحة
                    </span>
                  )}

                  {isSelected && (
                    <span
                      className={`text-[11px] font-semibold ${
                        isCorrect ? "text-emerald-600" : "text-red-500"
                      }`}
                    >
                      إجابة الطالب
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {!question.isAnswered && (
          <p className="mr-11 rounded-lg bg-amber-500/5 p-3 text-xs leading-6 text-amber-700 dark:text-amber-400">
            الطالب لم يُجب عن هذا السؤال.
          </p>
        )}
      </div>
    </article>
  );
}

function MessagePage({ message }: { message: string }) {
  return (
    <div
      className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center"
      dir="rtl"
    >
      <AlertCircle className="size-10 text-muted-foreground" />
      <h2 className="mt-4 text-lg font-bold">تعذر عرض تفاصيل الاختبار</h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>

      <Link
        href="/teacher/pre-post-results"
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
      >
        <ArrowRight size={16} />
        العودة إلى النتائج
      </Link>
    </div>
  );
}
