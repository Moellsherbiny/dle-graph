"use client";

import { useEffect, useRef, useState } from "react";

import InfographicAlternative from "./infographic-alternative";
import InfographicRenderer, {
  type InfographicStyle,
  isInfographicStyle,
} from "./infographic-renderer";

const STORAGE_KEY = "adaptive-canvas:infographic-visual-mode";
const TRANSITION_DURATION_MS = 700;
type VisualMode = "standard" | "interactive";

type InfographicExperienceProps = {
  data: unknown;
};

export function InfographicExperience({ data }: InfographicExperienceProps) {
  const [mode, setMode] = useState<VisualMode>("standard");
  const [isSwitching, setIsSwitching] = useState(false);
  const transitionTimer = useRef<number | null>(null);
  const style = getSourceStyle(data);

  useEffect(() => {
    if (window.localStorage.getItem(STORAGE_KEY) === "interactive") {
      setMode("interactive");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (transitionTimer.current !== null) {
        window.clearTimeout(transitionTimer.current);
      }
    };
  }, []);

  if (!style || !isInfographicData(data)) {
    return <InfographicRenderer data={data} />;
  }

  const selectMode = (nextMode: VisualMode) => {
    if (nextMode === mode || isSwitching) return;

    if (transitionTimer.current !== null) {
      window.clearTimeout(transitionTimer.current);
    }

    setMode(nextMode);
    setIsSwitching(true);
    window.localStorage.setItem(STORAGE_KEY, nextMode);

    transitionTimer.current = window.setTimeout(() => {
      setIsSwitching(false);
      transitionTimer.current = null;
    }, TRANSITION_DURATION_MS);
  };

  return (
    <div dir="rtl" className="space-y-4">
      <div
        role="group"
        aria-label="Infographic display mode"
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-default-200 bg-default-50/70 p-3"
      >
        <div>
          <p className="text-sm font-bold text-foreground">طريقة العرض</p>
          <p className="mt-0.5 text-xs text-default-500">
            اختر طريقة العرض التي تناسبك دون تغيير محتوى الدرس.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-default-200 bg-background p-1 shadow-sm">
          <ModeButton
            active={mode === "standard"}
            disabled={isSwitching}
            onClick={() => selectMode("standard")}
          >
            عرض قياسي
          </ModeButton>
          <ModeButton
            active={mode === "interactive"}
            disabled={isSwitching}
            onClick={() => selectMode("interactive")}
          >
            عرض تفاعلي
          </ModeButton>
        </div>
      </div>

      <div aria-live="polite" aria-busy={isSwitching}>
        {isSwitching ? (
          <AiGenerationState mode={mode} />
        ) : mode === "interactive" ? (
          <InfographicAlternative data={data} style={style} />
        ) : (
          <InfographicRenderer data={data} />
        )}
      </div>
    </div>
  );
}

function ModeButton({
  active,
  children,
  disabled,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm cursor-pointer ${
        active
          ? "bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/25"
          : "text-default-600 hover:bg-default-100"
      } ${disabled ? "cursor-wait opacity-80" : ""}`}
    >
      <span
        className={`size-1.5 rounded-full ${
          active ? "bg-primary-foreground" : "bg-default-400"
        }`}
        aria-hidden="true"
      />
      {children}
    </button>
  );
}

function AiGenerationState({ mode }: { mode: VisualMode }) {
  return (
    <div
      role="status"
      className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-primary/35 bg-primary/5 p-8 text-center"
    >
      <span className="relative flex size-14 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        <span className="size-11 animate-spin rounded-full border-[3px] border-primary/20 border-t-primary" />
        <span className="absolute size-2.5 rounded-full bg-primary" />
      </span>
      <p className="mt-5 text-sm font-bold text-foreground">
        الذكاء الاصطناعي يقوم بإعداد عرضك{" "}
        {mode === "interactive" ? "التفاعلي" : "القياسي"}
      </p>
      <p className="mt-1 text-xs text-default-500">
        إعادة تنسيق محتوى الدرس لنفسك...
      </p>
    </div>
  );
}

function getSourceStyle(data: unknown): InfographicStyle | null {
  if (!data || typeof data !== "object") return null;

  const style = (data as { style?: unknown }).style;

  return isInfographicStyle(style) ? style : null;
}

function isInfographicData(data: unknown): data is {
  title?: string;
  intro?: string;
  summary?: string;
  sections?: Array<{ title?: string; items?: unknown[] }>;
} {
  return Boolean(data && typeof data === "object");
}
