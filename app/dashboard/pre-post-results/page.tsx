
"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock,
  ClipboardList,
  AlertCircle,
  ChevronDown,
  FileQuestion,
} from "lucide-react";

import { getPrePostExamResultsAction } from "@/actions/student/get-pre-post-exam-results";

type ExamResult = {
  exam: {
    id: string;
    title: string;
    type: "PRE" | "POST";
  };
  attempt: {
    id: string;
    score: number;
    totalScore: number;
    startedAt: Date | string;
    submittedAt: Date | string | null;
  } | null;
  statistics: {
    totalQuestions: number;
    answeredQuestions: number;
    correctAnswers: number;
    wrongAnswers: number;
    unansweredQuestions: number;
  };
  questions: {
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
    isCorrect: boolean | null;
    isAnswered: boolean;
  }[];
};

type ResultsResponse =
  | {
      success: true;
      results: ExamResult[];
    }
  | {
      success: false;
      error: string;
      message: string;
    };

type ExamType = "PRE" | "POST";

const formatDate = (date: Date | string | null) => {
  if (!date) return "غير متاح";

  return new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(date));
};

export default function PrePostResultsPage() {
  const [results, setResults] = useState<ExamResult[]>([]);
  const [selectedType, setSelectedType] = useState<ExamType>("PRE");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadResults = async () => {
      try {
        const response: ResultsResponse =
          await getPrePostExamResultsAction();

        if (!response.success) {
          setError(response.message);
          return;
        }

        setResults(response.results);
      } catch {
        setError("حدث خطأ أثناء تحميل النتائج.");
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, []);

  // إظهار الاختبارات التي لديها محاولة مسلّمة فقط
  const visibleResults = useMemo(
    () => results.filter((item) => item.attempt?.submittedAt),
    [results]
  );

  // اختيار الاختبار المحدد، أو أول اختبار متاح
  const selectedResult = useMemo(
    () =>
      visibleResults.find(
        (item) => item.exam.type === selectedType
      ) ??
      visibleResults[0] ??
      null,
    [visibleResults, selectedType]
  );

  const preResult = visibleResults.find(
    (item) => item.exam.type === "PRE"
  );

  const postResult = visibleResults.find(
    (item) => item.exam.type === "POST"
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto size-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            جاري تحميل النتائج...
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

          <p className="mt-2 text-sm text-muted-foreground">
            {error}
          </p>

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
    <div
      className="mx-auto w-full max-w-6xl space-y-8 pb-12"
      dir="rtl"
    >
      {/* Header */}
      <div>
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ClipboardList className="size-6" />
        </div>

        <h1 className="text-2xl font-bold tracking-tight">
          نتائج الاختبارات القبلية والبعدية
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          راجع درجاتك وإجاباتك وتعرّف على الإجابات الصحيحة لكل سؤال.
        </p>
      </div>

      {/* Empty State */}
      {visibleResults.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <FileQuestion className="mx-auto size-10 text-muted-foreground" />

          <h2 className="mt-4 font-semibold">
            لا توجد نتائج متاحة حتى الآن
          </h2>

          <p className="mt-2 text-sm leading-7 text-muted-foreground">
            أكمل الاختبار القبلي أو البعدي أولاً، وستظهر هنا نتيجتك
            مع إمكانية مراجعة إجاباتك والإجابات الصحيحة.
          </p>
        </div>
      ) : (
        <>
          {/* Exam Tabs */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleResults.map((result) => (
              <button
                key={result.exam.id}
                onClick={() =>
                  setSelectedType(result.exam.type)
                }
                className={`flex items-center justify-between rounded-xl border p-4 text-right transition ${
                  selectedResult?.exam.id === result.exam.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                    : "border-border bg-card hover:bg-muted/50"
                }`}
              >
                <div>
                  <p className="font-semibold">
                    {result.exam.title}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    الدرجة: {result.attempt!.score} من{" "}
                    {result.attempt!.totalScore}
                  </p>
                </div>

                <span className="rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600">
                  مكتمل
                </span>
              </button>
            ))}
          </div>

          {/* Selected Exam Results */}
          {selectedResult && (
            <>
              {/* Result Summary */}
              {selectedResult.attempt && (
                <section className="space-y-5">
                  <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          نتيجتك في {selectedResult.exam.title}
                        </p>

                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-4xl font-bold tabular-nums">
                            {selectedResult.attempt.score}
                          </span>

                          <span className="text-lg text-muted-foreground">
                            / {selectedResult.attempt.totalScore}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-36">
                        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                          <span>الدرجة</span>

                          <span>
                            {selectedResult.attempt.totalScore > 0
                              ? Math.round(
                                  (selectedResult.attempt.score /
                                    selectedResult.attempt.totalScore) *
                                    100
                                )
                              : 0}
                            %
                          </span>
                        </div>

                        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{
                              width: `${
                                selectedResult.attempt.totalScore > 0
                                  ? Math.min(
                                      100,
                                      Math.max(
                                        0,
                                        (selectedResult.attempt.score /
                                          selectedResult.attempt.totalScore) *
                                          100
                                      )
                                    )
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                      <Clock className="size-4" />

                      <span>
                        تاريخ التسليم:{" "}
                        {formatDate(
                          selectedResult.attempt.submittedAt
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Statistics */}
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <StatCard
                      icon={<FileQuestion className="size-5" />}
                      label="إجمالي الأسئلة"
                      value={selectedResult.statistics.totalQuestions}
                      color="text-primary"
                      background="bg-primary/10"
                    />

                    <StatCard
                      icon={<CheckCircle2 className="size-5" />}
                      label="إجابات صحيحة"
                      value={selectedResult.statistics.correctAnswers}
                      color="text-emerald-600"
                      background="bg-emerald-500/10"
                    />

                    <StatCard
                      icon={<XCircle className="size-5" />}
                      label="إجابات خاطئة"
                      value={selectedResult.statistics.wrongAnswers}
                      color="text-red-500"
                      background="bg-red-500/10"
                    />

                    <StatCard
                      icon={<AlertCircle className="size-5" />}
                      label="أسئلة بدون إجابة"
                      value={selectedResult.statistics.unansweredQuestions}
                      color="text-amber-600"
                      background="bg-amber-500/10"
                    />
                  </div>
                </section>
              )}

              {/* Questions Review */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold">
                      مراجعة الإجابات
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      تفاصيل الأسئلة وإجاباتك والإجابات الصحيحة.
                    </p>
                  </div>

                  <span className="rounded-lg bg-muted px-3 py-1.5 text-xs font-medium">
                    {selectedResult.questions.length} سؤال
                  </span>
                </div>

                {selectedResult.questions.length === 0 ? (
                  <div className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">
                    لا توجد أسئلة لعرضها.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedResult.questions.map(
                      (question, index) => (
                        <QuestionCard
                          key={question.id}
                          question={question}
                          index={index}
                        />
                      )
                    )}
                  </div>
                )}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  color,
  background,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  color: string;
  background: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div
        className={`mb-3 flex size-9 items-center justify-center rounded-xl ${background} ${color}`}
      >
        {icon}
      </div>

      <p className="text-2xl font-bold tabular-nums">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

function QuestionCard({
  question,
  index,
}: {
  question: ExamResult["questions"][number];
  index: number;
}) {
  const [expanded, setExpanded] = useState(true);

  const status = !question.isAnswered
    ? "unanswered"
    : question.isCorrect
      ? "correct"
      : "wrong";

  const statusConfig = {
    correct: {
      label: "إجابة صحيحة",
      icon: <CheckCircle2 className="size-4" />,
      color: "text-emerald-600",
      background: "bg-emerald-500/10",
    },
    wrong: {
      label: "إجابة خاطئة",
      icon: <XCircle className="size-4" />,
      color: "text-red-500",
      background: "bg-red-500/10",
    },
    unanswered: {
      label: "بدون إجابة",
      icon: <AlertCircle className="size-4" />,
      color: "text-amber-600",
      background: "bg-amber-500/10",
    },
  }[status];

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <button
        onClick={() => setExpanded((previous) => !previous)}
        className="flex w-full items-center justify-between gap-3 p-4 text-right sm:p-5"
      >
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-sm font-semibold">
            {index + 1}
          </span>

          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-semibold leading-6">
              {question.text}
            </p>

            <span
              className={`mt-2 inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium ${statusConfig.background} ${statusConfig.color}`}
            >
              {statusConfig.icon}
              {statusConfig.label}
            </span>
          </div>
        </div>

        <ChevronDown
          className={`size-5 shrink-0 text-muted-foreground transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-border p-4 sm:p-5">
          <div className="space-y-2">
            {question.options.map((option, optionIndex) => {
              const isCorrect = option.isCorrect;
              const isSelected = option.isSelected;

              let optionStyle = "border-border bg-background";
              let indicatorStyle = "border-muted-foreground/40";

              if (isCorrect) {
                optionStyle =
                  "border-emerald-500/40 bg-emerald-500/5";

                indicatorStyle =
                  "border-emerald-600 bg-emerald-600 text-white";
              } else if (isSelected) {
                optionStyle =
                  "border-red-500/40 bg-red-500/5";

                indicatorStyle =
                  "border-red-500 bg-red-500 text-white";
              }

              return (
                <div
                  key={option.id}
                  className={`flex items-center gap-3 rounded-xl border p-3 ${optionStyle}`}
                >
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${indicatorStyle}`}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>

                  <span className="flex-1 text-sm leading-6">
                    {option.text}
                  </span>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {isCorrect && (
                      <span className="text-xs font-medium text-emerald-600">
                        الإجابة الصحيحة
                      </span>
                    )}

                    {isSelected && (
                      <span
                        className={`text-xs font-medium ${
                          isCorrect
                            ? "text-emerald-600"
                            : "text-red-500"
                        }`}
                      >
                        إجابتك
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {!question.isAnswered && (
            <p className="rounded-xl bg-amber-500/5 p-3 text-sm text-amber-700 dark:text-amber-400">
              لم تقم بالإجابة عن هذا السؤال.
            </p>
          )}

          {question.isAnswered && question.isCorrect === false && (
            <div className="rounded-xl bg-red-500/5 p-3 text-sm text-red-600 dark:text-red-400">
              إجابتك غير صحيحة. راجع الاختيار المميز بالأخضر لمعرفة
              الإجابة الصحيحة.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
