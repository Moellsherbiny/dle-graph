
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Loader2,
  Search,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { getLessonQuizResultsAction } from "@/actions/student/results";

import type {
  LessonQuizResultItem,
} from "@/actions/student/results";

type FilterType = "ALL" | "PASSED" | "FAILED";

const formatDate = (date: Date | string | null) => {
  if (!date) return "غير متاح";

  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

export default function StudentResultsPage() {
  const [results, setResults] = useState<LessonQuizResultItem[]>([]);
  const [summary, setSummary] = useState({
    totalExams: 0,
    completedExams: 0,
    passedExams: 0,
    failedExams: 0,
    totalAttempts: 0,
    totalCorrectAnswers: 0,
    totalQuestions: 0,
    averageScore: 0,
    successRate: 0,
  });

  const [filter, setFilter] = useState<FilterType>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadResults() {
      try {
        setLoading(true);
        setError("");

        const response = await getLessonQuizResultsAction();

        if (!active) return;

        if (!response.success) {
          setError(response.message);
          return;
        }

        setResults(response.results);
        setSummary(response.summary);
      } catch {
        if (active) {
          setError("حدث خطأ أثناء تحميل النتائج.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadResults();

    return () => {
      active = false;
    };
  }, []);

  const filteredResults = useMemo(() => {
    return results.filter((item) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "PASSED" && item.passed) ||
        (filter === "FAILED" && !item.passed);

      const matchesSearch =
        item.lesson.title
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        item.exam.id.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [results, filter, search]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[60vh] items-center justify-center"
      >
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm">جاري تحميل نتائجك...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main
        dir="rtl"
        className="flex min-h-[60vh] items-center justify-center p-6"
      >
        <div className="w-full max-w-md rounded-2xl border bg-card p-8 text-center">
          <XCircle className="mx-auto h-10 w-10 text-danger" />

          <h2 className="mt-4 text-lg font-bold">
            تعذر تحميل النتائج
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            إعادة المحاولة
          </button>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="mx-auto w-full max-w-6xl space-y-8 p-4 py-6 md:p-8"
    >
      {/* Header */}
      <header className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen className="h-4 w-4" />
          <span>لوحة الطالب</span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          نتائجي
        </h1>

        <p className="text-sm leading-7 text-muted-foreground">
          تابع أداءك في الاختبارات، وراجع درجاتك ومحاولاتك السابقة.
        </p>
      </header>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="متوسط الدرجات"
          value={`${summary.averageScore}%`}
          description="متوسط جميع المحاولات"
          icon={<Target className="h-5 w-5" />}
          color="primary"
        />

        <SummaryCard
          title="الاختبارات المجتازة"
          value={summary.passedExams}
          description={`من ${summary.completedExams} اختبار مكتمل`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          color="success"
        />

        <SummaryCard
          title="إجمالي المحاولات"
          value={summary.totalAttempts}
          description="عدد محاولات الاختبارات"
          icon={<FileText className="h-5 w-5" />}
          color="info"
        />

        <SummaryCard
          title="نسبة النجاح"
          value={`${summary.successRate}%`}
          description="من الاختبارات المكتملة"
          icon={<TrendingUp className="h-5 w-5" />}
          color="warning"
        />
      </section>

      {/* Performance Overview */}
      <section className="rounded-2xl border bg-card p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-bold">نظرة عامة على أدائك</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              ملخص نتائج اختبارات الدروس
            </p>
          </div>

          <div className="text-left">
            <p className="text-3xl font-bold tabular-nums text-primary">
              {summary.successRate}%
            </p>
            <p className="text-xs text-muted-foreground">
              نسبة النجاح
            </p>
          </div>
        </div>

        <div className="mt-6 h-3 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${summary.successRate}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <MiniStat
            label="إجمالي الاختبارات"
            value={summary.totalExams}
          />

          <MiniStat
            label="ناجح"
            value={summary.passedExams}
            color="text-success"
          />

          <MiniStat
            label="راسب"
            value={summary.failedExams}
            color="text-danger"
          />

          <MiniStat
            label="الإجابات الصحيحة"
            value={`${summary.totalCorrectAnswers}/${summary.totalQuestions}`}
          />
        </div>
      </section>

      {/* Results */}
      <section className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold">
              نتائج اختبارات الدروس
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              تفاصيل درجاتك ومحاولاتك في كل درس.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث باسم الدرس..."
              className="h-11 w-full rounded-xl border bg-card pr-10 pl-4 text-sm outline-none transition focus:border-primary"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <FilterButton
            active={filter === "ALL"}
            onClick={() => setFilter("ALL")}
          >
            الكل ({results.length})
          </FilterButton>

          <FilterButton
            active={filter === "PASSED"}
            onClick={() => setFilter("PASSED")}
          >
            الناجحة ({summary.passedExams})
          </FilterButton>

          <FilterButton
            active={filter === "FAILED"}
            onClick={() => setFilter("FAILED")}
          >
            الراسبة ({summary.failedExams})
          </FilterButton>
        </div>

        {/* Results List */}
        {filteredResults.length > 0 ? (
          <div className="space-y-4">
            {filteredResults.map((item) => (
              <ResultCard
                key={item.exam.id}
                item={item}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed bg-card px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <FileText className="h-7 w-7" />
            </div>

            <h3 className="mt-4 font-bold">
              {results.length === 0
                ? "لا توجد نتائج حتى الآن"
                : "لا توجد نتائج مطابقة"}
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              {results.length === 0
                ? "ستظهر نتائجك هنا بعد الانتهاء من اختبارات الدروس."
                : "جرّب تغيير البحث أو اختيار فلتر آخر."}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}

/* Summary Card */
function SummaryCard({
  title,
  value,
  description,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ReactNode;
  color: "primary" | "success" | "info" | "warning";
}) {
  const colors = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    info: "bg-sky-500/10 text-sky-600",
    warning: "bg-warning/10 text-warning",
  };

  return (
    <div className="rounded-2xl border bg-card p-5 transition hover:border-primary/30">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{title}</p>

        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tabular-nums">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

/* Mini Stat */
function MiniStat({
  label,
  value,
  color = "text-foreground",
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-lg font-bold tabular-nums ${color}`}>
        {value}
      </p>
    </div>
  );
}

/* Filter Button */
function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={[
        "rounded-xl border px-4 py-2.5 text-sm font-medium transition",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-default-200 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

/* Result Card */
function ResultCard({
  item,
}: {
  item: LessonQuizResultItem;
}) {
  const [expanded, setExpanded] = useState(false);

  const latestAttempt = item.latestAttempt;

  return (
    <article className="overflow-hidden rounded-2xl border bg-card transition hover:border-primary/30">
      <div className="p-5 md:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* Lesson Info */}
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">
                الدرس {item.lesson.order}
              </p>

              <h3 className="mt-1 truncate font-bold">
                {item.lesson.title}
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                {item.lesson.course.title}
              </p>
            </div>
          </div>

          {/* Score */}
          <div className="flex items-center justify-between gap-6 sm:justify-end">
            <div className="text-left">
              <p className="text-xs text-muted-foreground">
                أفضل درجة
              </p>

              <p className="mt-1 text-2xl font-bold tabular-nums">
                {item.bestScore}
                <span className="text-sm font-medium text-muted-foreground">
                  /100
                </span>
              </p>
            </div>

            <div
              className={[
                "flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold",
                item.passed
                  ? "bg-success/10 text-success"
                  : "bg-danger/10 text-danger",
              ].join(" ")}
            >
              {item.passed ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}

              {item.passed ? "ناجح" : "لم يجتز"}
            </div>
          </div>
        </div>

        {/* Details */}
        <div className="mt-5 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-3">
          <MiniStat
            label="عدد المحاولات"
            value={item.attemptsCount}
          />

          <MiniStat
            label="درجة النجاح"
            value={`${item.exam.passingScore}%`}
          />

          <MiniStat
            label="آخر نتيجة"
            value={
              latestAttempt
                ? `${latestAttempt.score}/100`
                : "—"
            }
          />
        </div>

        {/* Latest Attempt */}
        {latestAttempt && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-muted/50 p-3">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Clock3 className="h-4 w-4" />
              <span>آخر محاولة:</span>
              <span className="font-medium text-foreground">
                {formatDate(latestAttempt.submittedAt)}
              </span>
            </div>

            <span className="text-xs text-muted-foreground">
              المحاولة رقم {latestAttempt.attemptNumber}
            </span>
          </div>
        )}

        {/* Expand Attempts */}
        {item.attempts.length > 0 && (
          <div className="mt-4 border-t pt-4">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex w-full items-center justify-between text-sm font-semibold text-primary"
            >
              <span>
                عرض تفاصيل المحاولات ({item.attempts.length})
              </span>

              <span className="text-lg">
                {expanded ? "−" : "+"}
              </span>
            </button>

            {expanded && (
              <div className="mt-4 space-y-3">
                {item.attempts.map((attempt) => (
                  <div
                    key={attempt.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        المحاولة {attempt.attemptNumber}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(attempt.submittedAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="text-left">
                        <p className="text-xs text-muted-foreground">
                          الإجابات الصحيحة
                        </p>

                        <p className="mt-1 text-sm font-bold tabular-nums">
                          {attempt.correctAnswers}/{attempt.totalQuestions}
                        </p>
                      </div>

                      <div className="text-left">
                        <p className="text-xs text-muted-foreground">
                          الدرجة
                        </p>

                        <p className="mt-1 text-lg font-bold tabular-nums">
                          {attempt.score}/100
                        </p>
                      </div>

                      {attempt.passed ? (
                        <CheckCircle2 className="h-5 w-5 text-success" />
                      ) : (
                        <XCircle className="h-5 w-5 text-danger" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
