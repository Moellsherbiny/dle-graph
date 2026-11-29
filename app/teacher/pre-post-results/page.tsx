
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Search,
  TrendingUp,
  UserRound,
  Users,
} from "lucide-react";

import { getTeacherPrePostResultsAction } from "@/actions/teacher/get-pre-post-results";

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
};

type StudentResult = {
  student: {
    id: string;
    name: string | null;
    email: string;
    courses: {
      id: string;
      title: string;
    }[];
  };
  pre: ExamAttemptResult | null;
  post: ExamAttemptResult | null;
};

type ResultsSummary = {
  totalStudents: number;
  studentsWithPreExam: number;
  studentsWithPostExam: number;
  studentsCompletedBoth: number;
};

const getPercentage = (score: number, totalScore: number) => {
  if (totalScore <= 0) return 0;

  return Math.min(100, Math.max(0, (score / totalScore) * 100));
};

const formatScore = (score: number) =>
  Number.isInteger(score) ? score.toString() : score.toFixed(1);

export default function TeacherPrePostResultsPage() {
  const [results, setResults] = useState<StudentResult[]>([]);
  const [summary, setSummary] = useState<ResultsSummary | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadResults = async () => {
      try {
        const response = await getTeacherPrePostResultsAction();

        if (!response.success) {
          setError(response.message);
          return;
        }

        setResults(response.results);
        setSummary(response.summary);
      } catch {
        setError("حدث خطأ أثناء تحميل نتائج الطلاب.");
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, []);

  const filteredResults = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return results;

    return results.filter(({ student }) => {
      const name = student.name?.toLowerCase() ?? "";
      const email = student.email.toLowerCase();

      const courseNames = student.courses
        .map((course) => course.title.toLowerCase())
        .join(" ");

      return (
        name.includes(query) ||
        email.includes(query) ||
        courseNames.includes(query)
      );
    });
  }, [results, search]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            جاري تحميل نتائج الطلاب...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <AlertCircle className="mx-auto size-10 text-destructive" />

          <h2 className="mt-4 text-lg font-semibold">
            تعذر تحميل النتائج
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 pb-12" dir="rtl">
      {/* Header */}
      <div>
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ClipboardList className="size-6" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight">نتائج الطلاب</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          تابع نتائج الاختبارات القبلية والبعدية وراجع إجابات الطلاب.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          icon={<Users className="size-5" />}
          label="إجمالي الطلاب"
          value={summary?.totalStudents ?? 0}
          color="text-primary"
          background="bg-primary/10"
        />

        <SummaryCard
          icon={<BookOpen className="size-5" />}
          label="أكملوا الاختبار القبلي"
          value={summary?.studentsWithPreExam ?? 0}
          color="text-blue-600"
          background="bg-blue-500/10"
        />

        <SummaryCard
          icon={<CheckCircle2 className="size-5" />}
          label="أكملوا الاختبار البعدي"
          value={summary?.studentsWithPostExam ?? 0}
          color="text-emerald-600"
          background="bg-emerald-500/10"
        />

        <SummaryCard
          icon={<TrendingUp className="size-5" />}
          label="أكملوا الاختبارين"
          value={summary?.studentsCompletedBoth ?? 0}
          color="text-violet-600"
          background="bg-violet-500/10"
        />
      </div>

      {/* Students */}
      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">قائمة الطلاب</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {filteredResults.length} طالب
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث باسم الطالب أو البريد الإلكتروني..."
              className="h-11 w-full rounded-xl border border-border bg-card pr-10 pl-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>
        </div>

        {filteredResults.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
            <UserRound className="mx-auto size-10 text-muted-foreground" />

            <h3 className="mt-4 font-semibold">
              {results.length === 0
                ? "لا يوجد طلاب مسجلون حتى الآن"
                : "لم يتم العثور على نتائج"}
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              {results.length === 0
                ? "سيظهر الطلاب هنا بعد تسجيلهم في أحد كورساتك."
                : "جرّب البحث باستخدام اسم أو بريد إلكتروني آخر."}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredResults.map((result) => (
              <StudentResultCard
                key={result.student.id}
                result={result}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  color,
  background,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  color: string;
  background: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div
        className={`mb-3 flex size-10 items-center justify-center rounded-xl ${background} ${color}`}
      >
        {icon}
      </div>

      <p className="text-2xl font-bold tabular-nums">{value}</p>

      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function StudentResultCard({ result }: { result: StudentResult }) {
  const { student, pre, post } = result;

  const prePercentage = pre
    ? getPercentage(pre.score, pre.totalScore)
    : null;

  const postPercentage = post
    ? getPercentage(post.score, post.totalScore)
    : null;

  const improvement =
    prePercentage !== null && postPercentage !== null
      ? postPercentage - prePercentage
      : null;

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-5">
      {/* Student Info */}
      <div className="flex items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <UserRound className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold">
            {student.name || "طالب بدون اسم"}
          </h3>

          <p className="mt-1 truncate text-xs text-muted-foreground">
            {student.email}
          </p>
        </div>
      </div>

      {/* Exam Scores */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <ScorePreview
          studentId={student.id}
          title="الاختبار القبلي"
          attempt={pre}
          percentage={prePercentage}
          color="primary"
        />

        <ScorePreview
          studentId={student.id}
          title="الاختبار البعدي"
          attempt={post}
          percentage={postPercentage}
          color="success"
        />
      </div>

      {/* Improvement */}
      {improvement !== null && (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-sm text-muted-foreground">
            الفرق بين الاختبارين
          </span>

          <span
            className={`text-sm font-bold tabular-nums ${
              improvement > 0
                ? "text-emerald-600"
                : improvement < 0
                  ? "text-red-500"
                  : "text-muted-foreground"
            }`}
          >
            {improvement > 0 ? "+" : ""}
            {formatScore(improvement)} نقطة مئوية
          </span>
        </div>
      )}

      {/* Courses */}
      {student.courses.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {student.courses.map((course) => (
            <span
              key={course.id}
              className="rounded-lg border border-border px-2.5 py-1 text-xs text-muted-foreground"
            >
              {course.title}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

function ScorePreview({
  studentId,
  title,
  attempt,
  percentage,
  color,
}: {
  studentId: string;
  title: string;
  attempt: ExamAttemptResult | null;
  percentage: number | null;
  color: "primary" | "success";
}) {
  const completed = !!attempt && !!attempt.submittedAt;

  return (
    <div className="rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">{title}</span>

        {completed ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <CheckCircle2 size={14} />
            مكتمل
          </span>
        ) : (
          <span className="text-xs font-medium text-amber-600">
            لم يؤد الاختبار
          </span>
        )}
      </div>

      {completed && attempt && percentage !== null ? (
        <>
          <div className="mt-3 flex items-end justify-between gap-2">
            <p
              className={`text-2xl font-bold tabular-nums ${
                color === "success" ? "text-emerald-600" : "text-primary"
              }`}
            >
              {formatScore(percentage)}%
            </p>

            <p className="text-xs text-muted-foreground">
              {formatScore(attempt.score)} / {formatScore(attempt.totalScore)}
            </p>
          </div>

          <Link
            href={`/teacher/pre-post-results/${studentId}/${attempt.id}`}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg border border-primary/30 px-3 py-2 text-xs font-semibold text-primary"
          >
            عرض التفاصيل
          </Link>
        </>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          لا توجد نتيجة مسجلة
        </p>
      )}
    </div>
  );
}
