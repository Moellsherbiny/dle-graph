"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Loader2,
  Send,
  Sparkles,
  BookOpen,
  CircleCheck,
  Circle,
  PartyPopper,
} from "lucide-react";
import {
  saveAnswerAction,
  submitAttemptAction,
} from "@/actions/general-exam/exam";

type Option = {
  id: string;
  text: string;
  isCorrect?: boolean;
};

type Question = {
  id: string;
  text: string;
  options: Option[];
};

type Props = {
  examId: string;
  attemptId: string;
  title: string;
  type: "PRE" | "POST";
  questions: Question[];
  initialAnswers: Record<string, string>;
  submitted: boolean;
  score?: number;
  totalScore?: number;
};

const PRE_MESSAGES = [
  "خد نفس عميق، الاختبار ده مجرد خطوة لمعرفة مستواك الحالي. مفيش داعي للتوتر.",
  "ابدأ براحتك، مش مطلوب منك تكون عارف كل الإجابات. إحنا هنا علشان نتعلم.",
  "كل سؤال بتجاوب عليه بيساعدنا نفهم مستواك بشكل أفضل. كمل بهدوء.",
  "متقلقش من أي سؤال صعب، الاختبار مش للحكم عليك، لكنه لمعرفة نقطة البداية.",
  "أنت ماشي كويس! ركّز في السؤال وخد وقتك في التفكير.",
  "مش مهم تكون كل إجاباتك صح، المهم إنك تحاول وتتعلم.",
  "كل خطوة بتاخدها بتقربنا من فهم احتياجاتك التعليمية.",
  "فاضل جزء من الأسئلة، استمر بنفس الهدوء والتركيز.",
  "أداء ممتاز! افتكر إن الهدف هو قياس مستواك الحالي مش تقييمك.",
  "أجبت عن كل الأسئلة! خذ وقتك في مراجعة إجاباتك قبل التسليم.",
];

const POST_MESSAGES = [
  "بداية ممتازة! ركّز واسترجع المعلومات اللي اتعلمتها.",
  "أحسنت! كل سؤال فرصة تثبت فيها اللي اكتسبته من معرفة.",
  "استمر، أنت بتتقدم بشكل رائع.",
  "خليك مركز، واقرأ السؤال كويس قبل اختيار الإجابة.",
  "وصلت لمنتصف الأسئلة تقريبًا! كمل بنفس الحماس.",
  "مجهودك في التعلم يستحق التقدير. استمر!",
  "أنت بتتقدم بشكل ممتاز، حافظ على تركيزك.",
  "أداء رائع حتى الآن، كمل.",
  "باقي خطوات قليلة وتجاوب عن كل الأسئلة. ثق في اللي اتعلمته.",
  "أجبت عن جميع الأسئلة! راجع إجاباتك قبل تسليم الاختبار.",
];

function shuffleArray<T>(items: T[]): T[] {
  const shuffled = [...items];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

export default function ExamClient({
  examId,
  attemptId,
  title,
  type,
  questions,
  initialAnswers,
  submitted,
  score,
  totalScore,
}: Props) {
  const router = useRouter();
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const storageKey = `general-exam-draft-${attemptId}`;
  const confettiKey = `general-exam-confetti-pending-${attemptId}`;

  const [answers, setAnswers] = useState(initialAnswers);
  const [current, setCurrent] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [optionOrders, setOptionOrders] = useState<Record<string, Option[]>>(
    {},
  );
  const [encouragement, setEncouragement] = useState("");

  const isPreExam = type === "PRE";

  const question = questions[current];

  const answeredCount = Object.keys(answers).filter((questionId) =>
    questions.some((item) => item.id === questionId),
  ).length;

  const progress = questions.length
    ? Math.round((answeredCount / questions.length) * 100)
    : 0;

  const milestone = Math.min(10, Math.floor(progress / 10));

  const currentOptions = useMemo(() => {
    if (!question) return [];

    return optionOrders[question.id] ?? question.options;
  }, [question, optionOrders]);

  // Restore answers and the last answered question.
  useEffect(() => {
    if (submitted) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // Storage may be unavailable.
      }

      setHydrated(true);
      return;
    }

    try {
      const saved = localStorage.getItem(storageKey);

      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, string>;

        const validAnswers = Object.fromEntries(
          Object.entries(parsed).filter(([questionId, optionId]) =>
            questions.some(
              (item) =>
                item.id === questionId &&
                item.options.some((option) => option.id === optionId),
            ),
          ),
        );

        const restoredAnswers = {
          ...initialAnswers,
          ...validAnswers,
        };

        setAnswers(restoredAnswers);

        let lastAnsweredIndex = -1;

        questions.forEach((item, index) => {
          if (restoredAnswers[item.id]) {
            lastAnsweredIndex = index;
          }
        });

        if (lastAnsweredIndex >= 0) {
          setCurrent(lastAnsweredIndex);
        }
      } else {
        setAnswers(initialAnswers);
      }
    } catch {
      setAnswers(initialAnswers);
    }

    setHydrated(true);
  }, [attemptId, submitted, storageKey, questions, initialAnswers]);

  // Persist draft answers locally.
  useEffect(() => {
    if (!hydrated || submitted) return;

    try {
      localStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {
      // Server-side saving remains the primary persistence mechanism.
    }
  }, [answers, hydrated, submitted, storageKey]);

  // Shuffle options once on every page load.
  useEffect(() => {
    const shuffled: Record<string, Option[]> = {};

    questions.forEach((item) => {
      shuffled[item.id] = shuffleArray(item.options);
    });

    setOptionOrders(shuffled);
  }, [questions]);

  // Random encouragement for every reached 10% milestone.
  useEffect(() => {
    if (milestone === 0 || submitted) {
      setEncouragement("");
      return;
    }

    const messages = isPreExam ? PRE_MESSAGES : POST_MESSAGES;
    const randomIndex = Math.floor(Math.random() * messages.length);

    setEncouragement(messages[randomIndex]);
  }, [milestone, isPreExam, submitted]);

  // Celebrate only after a successful submission in this session.
  useEffect(() => {
    if (!submitted) return;

    let shouldCelebrate = false;

    try {
      shouldCelebrate = sessionStorage.getItem(confettiKey) === "1";

      if (shouldCelebrate) {
        sessionStorage.removeItem(confettiKey);
      }
    } catch {
      return;
    }

    if (!shouldCelebrate) return;

    let cancelled = false;
    let secondBurstTimer: ReturnType<typeof setTimeout> | undefined;

    import("canvas-confetti").then(({ default: confetti }) => {
      if (cancelled) return;

      confetti({
        particleCount: 150,
        spread: 100,
        startVelocity: 45,
        origin: { y: 0.65 },
        scalar: 1.1,
        ticks: 220,
      });

      secondBurstTimer = setTimeout(() => {
        if (cancelled) return;

        confetti({
          particleCount: 70,
          spread: 120,
          startVelocity: 35,
          origin: { y: 0.65 },
        });
      }, 350);
    });

    return () => {
      cancelled = true;

      if (secondBurstTimer) {
        clearTimeout(secondBurstTimer);
      }
    };
  }, [submitted, confettiKey]);

  function selectAnswer(optionId: string) {
    if (submitted || isPending || !question) return;

    setError("");

    const updatedAnswers = {
      ...answers,
      [question.id]: optionId,
    };

    setAnswers(updatedAnswers);

    // Save locally immediately.
    try {
      localStorage.setItem(storageKey, JSON.stringify(updatedAnswers));
    } catch {
      // Continue with server-side saving.
    }

    startTransition(async () => {
      try {
        await saveAnswerAction(attemptId, question.id, optionId);
      } catch {
        setError("تعذر حفظ الإجابة على الخادم. حاول مرة أخرى.");
      }
    });
  }

  function submitExam() {
    if (submitted || isPending) return;

    setError("");
    setShowSubmitModal(true);
  }

  function confirmSubmitExam() {
    if (submitted || isPending) return;

    startTransition(async () => {
      try {
        await submitAttemptAction(attemptId);

        try {
          localStorage.removeItem(storageKey);
          sessionStorage.setItem(confettiKey, "1");
        } catch {
          // Submission is already saved on the server.
        }

        setShowSubmitModal(false);
        router.refresh();
      } catch {
        setShowSubmitModal(false);
        setError("تعذر تسليم الاختبار. حاول مرة أخرى.");
      }
    });
  }

  // Restore loading state.
  if (!hydrated && !submitted) {
    return (
      <main dir="rtl" className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            جاري استعادة إجاباتك...
          </p>
        </div>
      </main>
    );
  }

  // Submitted result.
  if (submitted) {
    const percentage =
      totalScore && totalScore > 0
        ? Math.round(((score ?? 0) / totalScore) * 100)
        : 0;

    return (
      <main
        dir="rtl"
        data-exam-id={examId}
        className="mx-auto w-full max-w-4xl space-y-8 p-4 py-8 md:p-8"
      >
        <section className="overflow-hidden rounded-3xl border border-primary/20 bg-white shadow-sm dark:bg-zinc-900">
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary">
              <PartyPopper className="h-10 w-10" />
            </div>

            <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              تم تسليم الاختبار بنجاح
            </span>

            <h1 className="mt-5 text-2xl font-bold md:text-3xl">
              أحسنت! لقد أكملت الاختبار
            </h1>

            <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
              {isPreExam
                ? "شكرًا لمشاركتك. نتيجتك تساعدنا على فهم مستواك الحالي وتحديد أفضل طريقة لدعم تعلمك."
                : "شكرًا على مجهودك. لقد أكملت الاختبار البعدي بنجاح."}
            </p>

            <div className="mt-8 w-full max-w-sm rounded-2xl bg-primary/5 p-7">
              <p className="text-sm text-muted-foreground">درجتك النهائية</p>

              <p className="mt-3 text-5xl font-bold tracking-tight">
                {score ?? 0}
                <span className="mx-2 text-2xl text-muted-foreground">/</span>
                {totalScore ?? 0}
              </p>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <p className="mt-3 text-lg font-bold text-primary">
                {percentage}%
              </p>
            </div>

            <p className="mt-6 text-xs text-muted-foreground">
              هذه هي محاولتك الوحيدة لهذا الاختبار.
            </p>
          </div>
        </section>

        <section className="space-y-5">
          <div>
            <h2 className="text-xl font-bold">مراجعة الإجابات</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              راجع إجاباتك وتعرّف على الإجابات الصحيحة.
            </p>
          </div>

          {questions.map((item, index) => (
            <div
              key={item.id}
              className="rounded-2xl border bg-white p-5 dark:bg-zinc-900 md:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
                  {index + 1}
                </span>

                <p className="pt-1 font-semibold leading-7">{item.text}</p>
              </div>

              <div className="mt-5 space-y-2">
                {item.options.map((option) => {
                  const selected = answers[item.id] === option.id;

                  return (
                    <div
                      key={option.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-sm ${
                        option.isCorrect
                          ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                          : selected
                            ? "border-red-400 bg-red-50 dark:bg-red-950/20"
                            : "border-border"
                      }`}
                    >
                      <span>{option.text}</span>

                      {option.isCorrect ? (
                        <span className="shrink-0 text-xs font-semibold text-green-700 dark:text-green-400">
                          الإجابة الصحيحة
                        </span>
                      ) : selected ? (
                        <span className="shrink-0 text-xs font-semibold text-red-600">
                          إجابتك
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      </main>
    );
  }

  if (!question) {
    return (
      <main dir="rtl" className="p-8 text-center">
        لا توجد أسئلة في هذا الاختبار.
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      data-exam-id={examId}
      className="mx-auto w-full max-w-5xl space-y-6 p-4 py-6 md:p-8"
    >
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <BookOpen className="h-4 w-4" />
            <span>{isPreExam ? "الاختبار القبلي" : "الاختبار البعدي"}</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        </div>

        <div className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm dark:bg-zinc-900">
          <Clock3 className="h-4 w-4 text-primary" />
          <span className="font-medium">محاولة واحدة</span>
        </div>
      </header>

      {/* Progress */}
      <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">تقدمك في الاختبار</p>

            <p className="mt-1 text-xs text-muted-foreground">
              {answeredCount} من {questions.length} أسئلة تمت الإجابة عنها
            </p>
          </div>

          <span className="text-2xl font-bold tabular-nums text-primary">
            {progress}%
          </span>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-primary/10">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Milestones */}
        <div className="mt-3 flex justify-between">
          {Array.from({ length: 11 }, (_, index) => {
            const value = index * 10;
            const completed = progress >= value;

            return (
              <div
                key={value}
                className={`h-1.5 w-1.5 rounded-full ${
                  completed ? "bg-primary" : "bg-primary/20"
                }`}
              />
            );
          })}
        </div>

        {/* Encouragement */}
        {encouragement && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-primary/10 bg-white/80 p-4 dark:bg-zinc-900/70">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>

            <div>
              <p className="text-sm font-semibold text-primary">
                {isPreExam ? "خد وقتك، أنت بخير!" : "استمر، أنت رائع!"}
              </p>

              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {encouragement}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Question */}
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm dark:bg-zinc-900">
        <div className="border-b bg-muted/20 px-5 py-4 md:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold">
              السؤال {current + 1} من {questions.length}
            </span>

            <span
              className={`flex items-center gap-1.5 text-xs font-medium ${
                answers[question.id] ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {answers[question.id] ? (
                <CircleCheck className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )}

              {answers[question.id] ? "تم اختيار الإجابة" : "بانتظار إجابتك"}
            </span>
          </div>
        </div>

        <div className="p-5 md:p-8">
          <h2 className="text-lg font-semibold leading-8 md:text-xl">
            {question.text}
          </h2>

          <p className="mt-2 text-xs text-muted-foreground">
            اختر إجابة واحدة فقط.
          </p>

          {/* Options */}
          <div className="mt-7 space-y-3">
            {currentOptions.map((option, index) => {
              const selected = answers[question.id] === option.id;

              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={isPending}
                  onClick={() => selectAnswer(option.id)}
                  className={`group flex w-full items-center gap-4 rounded-xl border p-4 text-right transition-all duration-200 ${
                    selected
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border hover:border-primary/50 hover:bg-primary/5"
                  } disabled:cursor-not-allowed disabled:opacity-70`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold transition-colors ${
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "bg-muted/50 group-hover:border-primary/40"
                    }`}
                  >
                    {["أ", "ب", "ج", "د", "هـ", "و"][index] ?? index + 1}
                  </span>

                  <span className="flex-1 text-sm leading-7 md:text-base">
                    {option.text}
                  </span>

                  {selected && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                  )}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
            <button
              type="button"
              disabled={current === 0 || isPending}
              onClick={() => setCurrent((value) => value - 1)}
              className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight className="h-4 w-4" />
              السابق
            </button>

            {current < questions.length - 1 ? (
              <button
                type="button"
                disabled={isPending}
                onClick={() => setCurrent((value) => value + 1)}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                التالي
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isPending}
                onClick={submitExam}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                تسليم الاختبار
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          يتم حفظ إجاباتك تلقائيًا
        </span>

        <span>{questions.length - answeredCount} أسئلة متبقية</span>
      </div>

      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          role="presentation"
          onClick={() => !isPending && setShowSubmitModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-modal-title"
            className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Send className="h-7 w-7" />
            </div>

            <h2
              id="submit-modal-title"
              className="text-center text-xl font-bold"
            >
              تأكيد تسليم الاختبار
            </h2>

            <p className="mt-3 text-center text-sm leading-7 text-muted-foreground">
              هل أنت متأكد من تسليم الاختبار؟ لن تتمكن من تعديل إجاباتك بعد
              التسليم.
            </p>

            {answeredCount < questions.length && (
              <div className="mt-5 rounded-xl border border-warning-200 bg-warning-50 p-4 text-center text-sm text-warning-800 dark:border-warning-900 dark:bg-warning-950/30 dark:text-warning-300">
                لم تجب عن <strong>{questions.length - answeredCount}</strong>{" "}
                سؤال. يمكنك تسليم الاختبار بإجاباتك الحالية.
              </div>
            )}

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-muted disabled:opacity-50"
              >
                مراجعة الإجابات
              </button>

              <button
                type="button"
                disabled={isPending}
                onClick={confirmSubmitExam}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {isPending ? "جاري التسليم..." : "تأكيد التسليم"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
