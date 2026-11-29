
"use client";

import {
  ChartBar,
  CircleCheck,
  Sparkles,
} from "@gravity-ui/icons";
import Link from "next/link";

export type AssessmentAttempt = {
  id: string;
  score: number;
  totalScore: number;
  submittedAt: Date | string | null;
  exam: {
    id: string;
    title: string;
    type: "PRE" | "POST";
  };
};

type AssessmentProgressProps = {
  preAttempt: AssessmentAttempt | null;
  postAttempt: AssessmentAttempt | null;
};

function getPercentage(attempt: AssessmentAttempt | null) {
  if (!attempt || attempt.totalScore <= 0) return null;

  return Math.min(
    100,
    Math.max(0, (attempt.score / attempt.totalScore) * 100)
  );
}

function formatDate(date: Date | string | null) {
  if (!date) return "غير متاح";

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

function formatScore(value: number) {
  return Number.isInteger(value)
    ? value.toString()
    : value.toFixed(1);
}

export function AssessmentProgress({
  preAttempt,
  postAttempt,
}: AssessmentProgressProps) {
  const preScore = getPercentage(preAttempt);
  const postScore = getPercentage(postAttempt);

  const hasBoth = preScore !== null && postScore !== null;

  const improvement = hasBoth
    ? postScore - preScore
    : null;

  const relativeImprovement =
    hasBoth && preScore > 0
      ? (improvement! / preScore) * 100
      : null;

  const isImproved = improvement !== null && improvement > 0;
  const isDeclined = improvement !== null && improvement < 0;

  const insight = (() => {
    if (!preAttempt && !postAttempt) {
      return {
        title: "ابدأ رحلة قياس تطورك",
        description:
          "أكمل الاختبار القبلي والبعدي حتى تتمكن من معرفة مدى تطور مستواك التعليمي.",
        icon: Sparkles,
        color: "text-primary",
        bg: "bg-primary/10",
      };
    }

    if (preAttempt && !postAttempt) {
      return {
        title: "تم تسجيل مستواك المبدئي",
        description:
          "لقد أكملت الاختبار القبلي بنجاح. أكمل المحتوى التعليمي ثم أجرِ الاختبار البعدي لاكتشاف مدى تطور مستواك.",
        icon: ChartBar,
        color: "text-primary",
        bg: "bg-primary/10",
      };
    }

    if (!preAttempt && postAttempt) {
      return {
        title: "نتيجة الاختبار البعدي متاحة",
        description:
          "تم إكمال الاختبار البعدي، لكن لا توجد نتيجة قبلية للمقارنة وقياس مقدار التطور.",
        icon: CircleCheck,
        color: "text-success",
        bg: "bg-success/10",
      };
    }

    if (isImproved) {
      return {
        title: "أداء رائع! مستواك في تحسن",
        description: `ارتفعت نتيجتك بمقدار ${formatScore(
          improvement!
        )} نقطة مئوية بعد إكمال المحتوى التعليمي. استمر في التعلم!`,
        icon: Sparkles,
        color: "text-success",
        bg: "bg-success/10",
      };
    }

    if (isDeclined) {
      return {
        title: "هناك فرصة لتحسين مستواك",
        description: `انخفضت نتيجتك بمقدار ${formatScore(
          Math.abs(improvement!)
        )} نقطة مئوية. ننصحك بمراجعة المحتوى التعليمي والتركيز على النقاط التي تحتاج إلى تحسين.`,
        icon: ChartBar,
        color: "text-danger",
        bg: "bg-danger/10",
      };
    }

    return {
      title: "أداء مستقر",
      description:
        "حافظت على نفس مستوى الأداء في الاختبارين. يمكنك مواصلة التعلم لتعزيز معرفتك.",
      icon: CircleCheck,
      color: "text-primary",
      bg: "bg-primary/10",
    };
  })();

  const InsightIcon = insight.icon;

  return (
    <section
      dir="rtl"
      className="overflow-hidden rounded-2xl border border-default-200 bg-background"
    >
      {/* Header */}
<div className="flex items-center justify-between gap-3 border-b border-default-200 px-5 py-4">
  <div>
    <h2 className="font-bold">
      الاختبار القبلي والبعدي
    </h2>
    <p className="mt-1 text-xs text-default-400">
      اكتشف مدى تطور مستواك قبل وبعد التعلم
    </p>
  </div>

  <div className="flex items-center gap-2">
    <Link
      href="/dashboard/pre-post-results"
      className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary/90 sm:px-4 sm:text-sm"
    >
      مراجعة الإجابات
      <ChartBar className="size-4" />
    </Link>

    <div className="hidden size-10 items-center justify-center rounded-xl bg-primary/10 text-primary sm:flex">
      <ChartBar className="size-5" />
    </div>
  </div>
</div>

      <div className="space-y-6 p-5">
        {/* Assessment Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* PRE */}
          <AssessmentCard
            title="الاختبار القبلي"
            subtitle="مستواك قبل التعلم"
            attempt={preAttempt}
            percentage={preScore}
            color="primary"
          />

          {/* POST */}
          <AssessmentCard
            title="الاختبار البعدي"
            subtitle="مستواك بعد التعلم"
            attempt={postAttempt}
            percentage={postScore}
            color="success"
          />
        </div>

        {/* Comparison */}
        {hasBoth && (
          <div className="rounded-xl border border-default-200 p-4 sm:p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-bold">
                  مقارنة الأداء
                </h3>
                <p className="mt-1 text-xs text-default-400">
                  مقارنة نتائج الاختبارين
                </p>
              </div>

              <div
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold ${
                  isImproved
                    ? "bg-success/10 text-success"
                    : isDeclined
                      ? "bg-danger/10 text-danger"
                      : "bg-default-100 text-default-500"
                }`}
              >
                {isImproved ? "+" : ""}
                {formatScore(improvement!)}
                <span className="text-xs font-normal">
                  نقطة مئوية
                </span>
              </div>
            </div>

            {/* PRE Bar */}
            <div className="mb-5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-default-600">
                  الاختبار القبلي
                </span>
                <span className="font-bold">
                  {formatScore(preScore!)}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-default-100">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700"
                  style={{ width: `${preScore}%` }}
                />
              </div>
            </div>

            {/* POST Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-default-600">
                  الاختبار البعدي
                </span>
                <span className="font-bold text-success">
                  {formatScore(postScore!)}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-default-100">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${
                    isDeclined ? "bg-danger" : "bg-success"
                  }`}
                  style={{ width: `${postScore}%` }}
                />
              </div>
            </div>

            {/* Improvement Stats */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-default-50 p-3">
                <p className="text-xs text-default-400">
                  فرق الدرجات
                </p>
                <p
                  className={`mt-1 text-xl font-bold ${
                    isImproved
                      ? "text-success"
                      : isDeclined
                        ? "text-danger"
                        : "text-default-600"
                  }`}
                >
                  {improvement! > 0 ? "+" : ""}
                  {formatScore(improvement!)}%
                </p>
              </div>

              <div className="rounded-xl bg-default-50 p-3">
                <p className="text-xs text-default-400">
                  نسبة التحسن النسبي
                </p>
                <p className="mt-1 text-xl font-bold">
                  {relativeImprovement !== null
                    ? `${relativeImprovement > 0 ? "+" : ""}${formatScore(relativeImprovement)}%`
                    : "غير متاحة"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Smart Insight */}
        <div className="rounded-xl border border-primary/15 bg-primary/[0.035] p-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${insight.bg} ${insight.color}`}
            >
              <InsightIcon className="size-5" />
            </div>

            <div className="min-w-0">
              <h3 className="font-bold">
                {insight.title}
              </h3>

              <p className="mt-1 text-sm leading-7 text-default-500">
                {insight.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AssessmentCard({
  title,
  subtitle,
  attempt,
  percentage,
  color,
}: {
  title: string;
  subtitle: string;
  attempt: AssessmentAttempt | null;
  percentage: number | null;
  color: "primary" | "success";
}) {
  const isSuccess = color === "success";

  return (
    <div className="rounded-xl border border-default-200 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold">{title}</p>
          <p className="mt-1 text-xs text-default-400">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex size-9 items-center justify-center rounded-lg ${
            isSuccess
              ? "bg-success/10 text-success"
              : "bg-primary/10 text-primary"
          }`}
        >
          {attempt ? (
            <CircleCheck className="size-5" />
          ) : (
            <ChartBar className="size-5" />
          )}
        </div>
      </div>

      {attempt && percentage !== null ? (
        <>
          <div className="mt-5 flex items-end justify-between gap-2">
            <p
              className={`text-3xl font-bold tabular-nums ${
                isSuccess ? "text-success" : "text-primary"
              }`}
            >
              {formatScore(percentage)}%
            </p>

            <p className="text-xs text-default-400">
              {formatScore(attempt.score)} /{" "}
              {formatScore(attempt.totalScore)}
            </p>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-default-100">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isSuccess ? "bg-success" : "bg-primary"
              }`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-xs text-success">
              مكتمل
            </span>

            <span className="text-[11px] text-default-400">
              {formatDate(attempt.submittedAt)}
            </span>
          </div>
        </>
      ) : (
        <div className="mt-5 flex min-h-24 flex-col justify-center">
          <p className="font-semibold text-default-400">
            لم يتم أداء الاختبار بعد
          </p>
          <p className="mt-1 text-xs text-default-400">
            ستظهر نتيجتك هنا بعد إكمال الاختبار
          </p>
        </div>
      )}
    </div>
  );
}
