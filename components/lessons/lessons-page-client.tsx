
"use client";

import Link from "next/link";
import { Noto_Kufi_Arabic, IBM_Plex_Sans_Arabic } from "next/font/google";

import {
  ArrowLeft,
  BookOpen,
  Lock,
} from "@gravity-ui/icons";

import { Card } from "@heroui/react";

const displayFont = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const bodyFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

// =========================================================
// Types
// =========================================================

interface PostTest {
  id: string;
  title: string;
  status: "NOT_STARTED" | "COMPLETED";
}

interface Lesson {
  id: string;
  title: string;
  order: number;
  status: "LOCKED" | "AVAILABLE" | "IN_PROGRESS" | "PASSED";
  bestScore: number;
  attemptsCount: number;
  unlockedAt: string | null;
  completedAt: string | null;
  contentCount: number;
  questionCount: number;
}

interface Course {
  id: string;
  title: string;
  description: string | null;
  lessons: Lesson[];
}

interface LessonsClientProps {
  course: Course | null;
  postTest: PostTest | null;
}

// =========================================================
// Constants
// =========================================================

const STATUS_META: Record<
  Lesson["status"],
  {
    label: string;
    dotClass: string;
    badgeClass: string;
  }
> = {
  PASSED: {
    label: "مكتمل",
    dotClass: "bg-success",
    badgeClass: "bg-success/10 text-success",
  },
  IN_PROGRESS: {
    label: "قيد التعلم",
    dotClass: "bg-warning",
    badgeClass: "bg-warning/10 text-warning",
  },
  AVAILABLE: {
    label: "متاح للتعلم",
    dotClass: "bg-primary",
    badgeClass: "bg-primary/10 text-primary",
  },
  LOCKED: {
    label: "مقفل",
    dotClass: "bg-default-400",
    badgeClass: "bg-default-100 text-default-500",
  },
};

// =========================================================
// Component
// =========================================================

export default function LessonsClient({
  course,
  postTest,
}: LessonsClientProps) {
  if (!course) {
    return (
      <div
        dir="rtl"
        className={`${bodyFont.className} flex min-h-[65vh] items-center justify-center px-4`}
      >
        <Card className="w-full max-w-lg border border-default-200 shadow-sm">
          <Card.Content className="flex flex-col items-center gap-5 py-14 text-center">
            <div className="flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
              <BookOpen width={34} height={34} />
            </div>

            <div className="space-y-2">
              <h2 className={`${displayFont.className} text-xl font-bold`}>
                لا يوجد مقرر متاح
              </h2>

              <p className="text-sm leading-7 text-default-500">
                لم يتم تسجيلك في مقرر تعليمي حتى الآن.
                يرجى التواصل مع إدارة المنصة للحصول على المساعدة.
              </p>
            </div>
          </Card.Content>
        </Card>
      </div>
    );
  }

  // =========================================================
  // Progress
  // =========================================================

  const passedLessons = course.lessons.filter(
    (lesson) => lesson.status === "PASSED",
  ).length;

  const totalLessons = course.lessons.length;

  const progressPercentage =
    totalLessons > 0
      ? Math.round((passedLessons / totalLessons) * 100)
      : 0;

  const allLessonsCompleted =
    totalLessons > 0 && passedLessons === totalLessons;

  const remainingLessons = totalLessons - passedLessons;

  const postTestCompleted = postTest?.status === "COMPLETED";

  const canTakePostTest =
    allLessonsCompleted && !postTestCompleted;

  const inProgressLessons = course.lessons.filter(
    (lesson) => lesson.status === "IN_PROGRESS",
  ).length;

  const availableLessons = course.lessons.filter(
    (lesson) => lesson.status === "AVAILABLE",
  ).length;

  // =========================================================
  // Render
  // =========================================================

  return (
    <div
      dir="rtl"
      className={`${bodyFont.className} mx-auto w-full max-w-6xl space-y-9 pb-12`}
    >
      {/* =====================================================
          HERO SECTION
      ===================================================== */}

      <section className="relative isolate overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-bl from-primary/10 via-background to-background p-6 sm:p-9">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -left-20 -top-24 -z-10 size-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 right-1/3 -z-10 size-64 rounded-full bg-ai-500/10 blur-3xl" />

        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          {/* Course Information */}
          <div className="min-w-0 flex-1 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/70 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">
              <BookOpen width={15} height={15} />
              <span>مسارك التعليمي</span>
            </div>

            <div className="space-y-3">
              <h1
                className={`${displayFont.className} max-w-2xl text-2xl font-bold leading-relaxed tracking-tight sm:text-3xl lg:text-4xl`}
              >
                {course.title}
              </h1>

              <p className="max-w-2xl text-sm leading-8 text-default-500 sm:text-base">
                {course.description ||
                  "واصل رحلتك التعليمية، أكمل الدروس واختبر مدى تقدمك في نهاية المقرر."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-default-500">
              <span className="inline-flex items-center gap-2 rounded-lg bg-background/70 px-3 py-2">
                <BookOpen
                  width={15}
                  height={15}
                  className="text-primary"
                />
                {totalLessons} دروس
              </span>

              <span className="inline-flex items-center gap-2 rounded-lg bg-background/70 px-3 py-2">
                <span className="size-2 rounded-full bg-success" />
                {passedLessons} مكتمل
              </span>

              <span className="inline-flex items-center gap-2 rounded-lg bg-background/70 px-3 py-2">
                <span className="size-2 rounded-full bg-warning" />
                {inProgressLessons} قيد التعلم
              </span>
            </div>
          </div>

          {/* Progress Circle */}
          <div className="flex shrink-0 items-center justify-center">
            <div
              className="relative flex size-40 items-center justify-center rounded-full p-2 sm:size-48"
              style={{
                background: `conic-gradient(var(--color-primary) ${progressPercentage}%, var(--color-default-200) ${progressPercentage}% 100%)`,
              }}
            >
              <div className="flex size-full flex-col items-center justify-center rounded-full bg-background shadow-inner">
                <span
                  className={`${displayFont.className} text-4xl font-bold tabular-nums text-primary sm:text-5xl`}
                >
                  {progressPercentage}%
                </span>

                <span className="mt-2 text-xs font-medium text-default-500">
                  نسبة الإنجاز
                </span>

                <span className="mt-1 text-[11px] text-default-400">
                  {passedLessons} من {totalLessons} دروس
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 border-t border-primary/10 pt-6">
          <div className="mb-3 flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold text-default-600">
              تقدمك في المقرر
            </span>

            <span className="font-semibold text-primary">
              {passedLessons} / {totalLessons}
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-default-200/70">
            <div
              className="h-full rounded-full bg-primary transition-all duration-700"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </section>

      {/* =====================================================
          QUICK STATS
      ===================================================== */}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-default-200 bg-content1 p-4">
          <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BookOpen width={19} height={19} />
          </div>

          <p className="text-xs text-default-500">إجمالي الدروس</p>

          <p className={`${displayFont.className} mt-1 text-2xl font-bold`}>
            {totalLessons}
          </p>
        </div>

        <div className="rounded-2xl border border-default-200 bg-content1 p-4">
          <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-success/10 text-success">
            <span className="text-lg font-bold">✓</span>
          </div>

          <p className="text-xs text-default-500">دروس مكتملة</p>

          <p
            className={`${displayFont.className} mt-1 text-2xl font-bold text-success`}
          >
            {passedLessons}
          </p>
        </div>

        <div className="rounded-2xl border border-default-200 bg-content1 p-4">
          <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-warning/10 text-warning">
            <span className="text-lg font-bold">◷</span>
          </div>

          <p className="text-xs text-default-500">قيد التعلم</p>

          <p
            className={`${displayFont.className} mt-1 text-2xl font-bold text-warning`}
          >
            {inProgressLessons}
          </p>
        </div>

        <div className="rounded-2xl border border-default-200 bg-content1 p-4">
          <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-default-100 text-default-500">
            <Lock width={19} height={19} />
          </div>

          <p className="text-xs text-default-500">دروس مقفلة</p>

          <p
            className={`${displayFont.className} mt-1 text-2xl font-bold text-default-500`}
          >
            {course.lessons.filter(
              (lesson) => lesson.status === "LOCKED",
            ).length}
          </p>
        </div>
      </section>

      {/* =====================================================
          LESSONS
      ===================================================== */}

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary">
              <span className="h-px w-6 bg-primary" />
              محتوى المقرر
            </div>

            <h2 className={`${displayFont.className} text-xl font-bold`}>
              فهرس الدروس
            </h2>

            <p className="mt-2 text-sm leading-7 text-default-500">
              ابدأ من الدرس المتاح لك، وأكمل الاختبار الخاص به لفتح الدرس التالي.
            </p>
          </div>

          <span className="w-fit rounded-xl bg-default-100 px-3 py-2 text-xs font-medium text-default-500">
            {passedLessons === totalLessons && totalLessons > 0
              ? "أكملت جميع الدروس"
              : `متبقي ${remainingLessons} ${remainingLessons === 1 ? "درس" : "دروس"}`}
          </span>
        </div>

        <ol className="grid gap-3">
          {course.lessons.map((lesson) => {
            const status = STATUS_META[lesson.status];

            const isLocked = lesson.status === "LOCKED";
            const isPassed = lesson.status === "PASSED";
            const isInProgress = lesson.status === "IN_PROGRESS";

            const row = (
              <Card
                className={[
                  "overflow-hidden border transition-all duration-200",
                  isLocked
                    ? "border-dashed border-default-200 bg-default-50/60 opacity-75"
                    : isPassed
                      ? "border-success/20 bg-content1 hover:border-success/40 hover:shadow-md"
                      : "border-default-200 bg-content1 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md",
                ].join(" ")}
              >
                <Card.Content className="p-4 sm:p-5">
                  <div className="flex items-center gap-3 sm:gap-5">
                    {/* Lesson Number */}
                    <div
                      className={[
                        `${displayFont.className} flex size-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold tabular-nums sm:size-14`,
                        isPassed
                          ? "bg-success/10 text-success"
                          : isLocked
                            ? "bg-default-200/70 text-default-400"
                            : "bg-primary/10 text-primary",
                      ].join(" ")}
                    >
                      {isLocked ? (
                        <Lock width={19} height={19} />
                      ) : (
                        String(lesson.order).padStart(2, "0")
                      )}
                    </div>

                    {/* Lesson Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold leading-6 text-foreground">
                          {lesson.title}
                        </h3>

                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${status.badgeClass}`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${status.dotClass}`}
                          />
                          {status.label}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-default-500">
                        <span>{lesson.contentCount} محتوى تعليمي</span>

                        <span>{lesson.questionCount} سؤال</span>

                        {lesson.attemptsCount > 0 && (
                          <span>{lesson.attemptsCount} محاولة</span>
                        )}

                        {lesson.bestScore > 0 && (
                          <span className="font-medium text-success">
                            أفضل نتيجة {lesson.bestScore}/100
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action */}
                    {!isLocked && (
                      <div
                        className={[
                          "flex size-9 shrink-0 items-center justify-center rounded-xl transition-all",
                          isPassed
                            ? "bg-success/10 text-success"
                            : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground",
                        ].join(" ")}
                      >
                        {isPassed ? (
                          <span className="text-sm font-bold">✓</span>
                        ) : (
                          <ArrowLeft
                            width={17}
                            height={17}
                            className="transition-transform group-hover:-translate-x-0.5"
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {isInProgress && (
                    <div className="mt-4 flex items-center gap-2 border-t border-default-100 pt-3 text-xs text-warning">
                      <span className="size-1.5 rounded-full bg-warning" />
                      واصل التعلم لإكمال هذا الدرس وفتح الدرس التالي.
                    </div>
                  )}
                </Card.Content>
              </Card>
            );

            return (
              <li key={lesson.id}>
                {isLocked ? (
                  row
                ) : (
                  <Link
                    href={`/dashboard/lessons/${lesson.id}`}
                    className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    aria-label={`فتح درس ${lesson.title}`}
                  >
                    {row}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {/* =====================================================
          POST TEST
      ===================================================== */}

      {postTest && (
        <section className="space-y-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary">
              <span className="h-px w-6 bg-primary" />
              المرحلة النهائية
            </div>

            <h2 className={`${displayFont.className} text-xl font-bold`}>
              الاختبار البعدي
            </h2>

            <p className="mt-2 text-sm leading-7 text-default-500">
              بعد إكمال جميع الدروس، يمكنك الانتقال إلى الاختبار البعدي لقياس
              مدى استفادتك من المقرر.
            </p>
          </div>

          <div
            className={[
              "relative isolate overflow-hidden rounded-3xl border p-5 sm:p-7",
              postTestCompleted
                ? "border-success/25 bg-gradient-to-bl from-success/10 via-background to-background"
                : canTakePostTest
                  ? "border-primary/25 bg-gradient-to-bl from-primary/15 via-background to-background"
                  : "border-default-200 bg-gradient-to-bl from-default-100/80 via-background to-background",
            ].join(" ")}
          >
            {/* Decoration */}
            <div className="pointer-events-none absolute -left-12 -top-16 -z-10 size-48 rounded-full bg-primary/10 blur-3xl" />

            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div
                  className={[
                    "flex size-14 shrink-0 items-center justify-center rounded-2xl",
                    postTestCompleted
                      ? "bg-success/10 text-success"
                      : canTakePostTest
                        ? "bg-primary/10 text-primary"
                        : "bg-default-200/70 text-default-500",
                  ].join(" ")}
                >
                  <BookOpen width={26} height={26} />
                </div>

                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`${displayFont.className} text-lg font-bold`}>
                      {postTest.title}
                    </h3>

                    <span
                      className={[
                        "rounded-full px-2.5 py-1 text-[10px] font-semibold",
                        postTestCompleted
                          ? "bg-success/10 text-success"
                          : canTakePostTest
                            ? "bg-primary/10 text-primary"
                            : "bg-warning/10 text-warning",
                      ].join(" ")}
                    >
                      {postTestCompleted
                        ? "مكتمل"
                        : canTakePostTest
                          ? "متاح الآن"
                          : "مقفل مؤقتًا"}
                    </span>
                  </div>

                  <p className="max-w-xl text-sm leading-7 text-default-500">
                    {postTestCompleted
                      ? "لقد أكملت الاختبار البعدي. أحسنت، لقد أنهيت هذه المرحلة من رحلتك التعليمية."
                      : canTakePostTest
                        ? "أصبحت جاهزًا! يمكنك الآن إجراء الاختبار البعدي وقياس ما تعلمته خلال المقرر."
                        : "أكمل جميع الدروس واجتز اختباراتها أولًا حتى تتمكن من الوصول إلى الاختبار البعدي."}
                  </p>

                  {!allLessonsCompleted && !postTestCompleted && (
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-default-500">
                      <Lock width={14} height={14} />

                      <span>
                        أكملت {passedLessons} من {totalLessons} دروس
                      </span>

                      <span className="text-default-300">•</span>

                      <span>
                        متبقي {remainingLessons}{" "}
                        {remainingLessons === 1 ? "درس" : "دروس"}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Post Test Action */}
              <div className="shrink-0">
                {postTestCompleted ? (
                  <div className="inline-flex items-center gap-2 rounded-xl bg-success/10 px-5 py-3 text-sm font-semibold text-success">
                    <span className="text-base">✓</span>
                    تم إكمال الاختبار
                  </div>
                ) : canTakePostTest ? (
                  <Link
                    href={`/dashboard/general-exams/${postTest.id}`}
                    className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/25 sm:w-auto"
                  >
                    إجراء الاختبار البعدي
                    <ArrowLeft width={17} height={17} />
                  </Link>
                ) : (
                  <div className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-default-200 bg-background/70 px-5 py-3 text-xs font-semibold text-default-500 sm:w-auto">
                    <Lock width={15} height={15} />
                    أكمل الدروس أولًا
                  </div>
                )}
              </div>
            </div>

            {/* Post Test Progress */}
            {!allLessonsCompleted && !postTestCompleted && (
              <div className="mt-7 border-t border-default-200/70 pt-5">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="text-default-500">
                    متطلبات إتاحة الاختبار
                  </span>

                  <span className="font-semibold text-primary">
                    {progressPercentage}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-default-200/70">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-700"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
