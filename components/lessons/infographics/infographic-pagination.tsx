"use client";

import { Button } from "@heroui/react";
import { ArrowLeft, ArrowRight } from "@gravity-ui/icons";
import { useEffect, useRef, useState } from "react";

import type { LessonContentVariant } from "@/types/lessons";

import { ContentVariantCard } from "../render-lesson/content-varient-card";

const MAX_DOTS = 10;
const AI_SELECTION_DELAY_MS = 650;

type LearningMode = "standard" | "interactive";

export function InfographicPagination({
  variants,
}: {
  variants: LessonContentVariant[];
}) {
  const [orderedVariants, setOrderedVariants] = useState(variants);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [visitedIds, setVisitedIds] = useState<Set<string>>(
    () => new Set(variants[0] ? [variants[0].id] : []),
  );
  const [isSelecting, setIsSelecting] = useState(false);
  const selectionTimer = useRef<number | null>(null);

  useEffect(() => {
    const learningMode = getLearningMode();
    const reordered = createAdaptiveOrder(variants, learningMode);

    setOrderedVariants(reordered);
    setCurrentIndex(0);
    setVisitedIds(new Set(reordered[0] ? [reordered[0].id] : []));
  }, [variants]);

  useEffect(() => {
    return () => {
      if (selectionTimer.current !== null) {
        window.clearTimeout(selectionTimer.current);
      }
    };
  }, []);

  const total = orderedVariants.length;
  const currentVariant = orderedVariants[currentIndex];

  if (!currentVariant) return null;

  const currentPage = currentIndex + 1;
  const canGoPrevious = currentIndex > 0;
  const canGoNext = currentIndex < total - 1;

  const showVariant = (nextIndex: number) => {
    if (
      isSelecting ||
      nextIndex === currentIndex ||
      !orderedVariants[nextIndex]
    ) {
      return;
    }

    if (selectionTimer.current !== null) {
      window.clearTimeout(selectionTimer.current);
    }

    setIsSelecting(true);
    selectionTimer.current = window.setTimeout(() => {
      const nextVariant = orderedVariants[nextIndex];

      setCurrentIndex(nextIndex);
      setVisitedIds((current) => new Set([...current, nextVariant.id]));
      setIsSelecting(false);
      selectionTimer.current = null;
    }, AI_SELECTION_DELAY_MS);
  };

  const showNextRecommendation = () => {
    const nextIndex = getNextRecommendedIndex(
      currentIndex,
      orderedVariants,
      visitedIds,
    );

    showVariant(nextIndex);
  };

  const reshufflePath = () => {
    if (isSelecting || total < 2) return;

    const current = orderedVariants[currentIndex];
    const learningMode = getLearningMode();
    const remaining = orderedVariants.filter(
      (variant) => variant.id !== current.id,
    );
    const reshuffled = createAdaptiveOrder(remaining, learningMode, Date.now());

    setOrderedVariants([current, ...reshuffled]);
    setCurrentIndex(0);
    setVisitedIds(new Set([current.id]));
  };

  return (
    <div dir="rtl" className="space-y-4">
      <div aria-live="polite" aria-busy={isSelecting}>
        {isSelecting ? (
          <AiSelectionState />
        ) : (
          <ContentVariantCard
            key={currentVariant.id}
            variant={currentVariant}
            index={currentIndex}
          />
        )}
      </div>

      {total > 1 && (
        <nav
          aria-label="Infographic navigation"
          className="flex items-center justify-between gap-3"
        >
          <Button
            type="button"
            variant="secondary"
            isDisabled={!canGoPrevious || isSelecting}
            onPress={() => showVariant(currentIndex - 1)}
            className="font-semibold"
          >
            <ArrowRight className="size-4" />
            <span className="hidden sm:inline">Previous</span>
          </Button>

          <div className="flex items-center gap-3">
            {total <= MAX_DOTS && (
              <div className="hidden items-center sm:flex">
                {orderedVariants.map((variant, index) => (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={isSelecting}
                    onClick={() => showVariant(index)}
                    aria-label={`Show infographic ${index + 1}`}
                    aria-current={index === currentIndex ? "page" : undefined}
                    className="group flex h-6 items-center px-0.5 outline-none disabled:cursor-wait"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-200 group-focus-visible:ring-2 group-focus-visible:ring-focus ${
                        index === currentIndex
                          ? "w-7 bg-primary"
                          : visitedIds.has(variant.id)
                            ? "w-2 bg-primary/40"
                            : "w-2 bg-default-300 group-hover:bg-default-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
            )}

            <span
              aria-live="polite"
              className="text-sm font-semibold tabular-nums text-foreground/70"
            >
              {currentPage} / {total}
            </span>
          </div>

          <Button
            type="button"
            isDisabled={!canGoNext || isSelecting}
            onPress={showNextRecommendation}
            className="font-semibold"
          >
            <span className="hidden sm:inline">Next recommendation</span>
            <ArrowLeft className="size-4" />
          </Button>
        </nav>
      )}
    </div>
  );
}

function AiSelectionState() {
  return (
    <div
      role="status"
      className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-primary/35 bg-primary/5 p-8 text-center"
    >
      <span className="relative flex size-12 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
        <span className="size-10 animate-spin rounded-full border-[3px] border-primary/20 border-t-primary" />
      </span>
      <p className="mt-4 text-sm font-bold text-foreground">
        Selecting the next explanation
      </p>
      <p className="mt-1 text-xs text-default-500">
        Personalizing the learning path from this lesson's available content...
      </p>
    </div>
  );
}

function getLearningMode(): LearningMode {
  return window.localStorage.getItem(
    "adaptive-canvas:infographic-visual-mode",
  ) === "interactive"
    ? "interactive"
    : "standard";
}

function createAdaptiveOrder(
  variants: LessonContentVariant[],
  learningMode: LearningMode,
  seed = 0,
) {
  return [...variants].sort((left, right) => {
    const scoreDifference =
      getPreferenceScore(right, learningMode) -
      getPreferenceScore(left, learningMode);

    if (scoreDifference !== 0) return scoreDifference;

    return stableVariantHash(left.id, seed) - stableVariantHash(right.id, seed);
  });
}

function getPreferenceScore(
  variant: LessonContentVariant,
  learningMode: LearningMode,
) {
  if (learningMode === "interactive") {
    return (
      Number(variant.hasGraphics) * 4 + Number(variant.isSplitIntoParts) * 2
    );
  }

  return (
    Number(variant.isSimplified) * 4 + Number(variant.isSplitIntoParts) * 2
  );
}

function getNextRecommendedIndex(
  currentIndex: number,
  variants: LessonContentVariant[],
  visitedIds: Set<string>,
) {
  const forwardUnseen = variants.findIndex(
    (variant, index) => index > currentIndex && !visitedIds.has(variant.id),
  );

  if (forwardUnseen !== -1) return forwardUnseen;

  return Math.min(currentIndex + 1, variants.length - 1);
}

function stableVariantHash(value: string, seed: number) {
  let hash = seed;

  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }

  return hash;
}
