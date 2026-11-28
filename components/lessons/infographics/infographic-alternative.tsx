"use client";

import { CircleCheck, Layers } from "@gravity-ui/icons";
import { useMemo, useState } from "react";

import type { InfographicStyle } from "./infographic-renderer";

type InfographicItem = {
  title?: string;
  description?: string;
  systems?: string[];
};

type InfographicSection = {
  title?: string;
  items?: unknown[];
};

type InfographicAlternativeProps = {
  data: {
    title?: string;
    intro?: string;
    summary?: string;
    sections?: InfographicSection[];
  };
  style: InfographicStyle;
};

const STYLE_COPY: Record<InfographicStyle, string> = {
  HierarchyInfographic: "Explore each level of the hierarchy.",
  OverviewInfographic: "Choose a topic to focus on its key ideas.",
  StepsInfographic: "Move through the steps and open each detail.",
  ProcessInfographic: "Follow the process one stage at a time.",
  CardsInfographic: "Browse the cards one at a time.",
  DiagramInfographic: "Open branches to explore relationships and details.",
  ComparisonInfographic: "Choose a comparison side, then review its details.",
};

export default function InfographicAlternative({
  data,
  style,
}: InfographicAlternativeProps) {
  const sections = data.sections ?? [];
  const [sectionIndex, setSectionIndex] = useState(0);
  const activeSection = sections[sectionIndex] ?? sections[0];
  const items = (activeSection?.items ?? []).filter(isInfographicItem);
  const [itemIndex, setItemIndex] = useState(0);
  const activeItem = items[itemIndex] ?? items[0];

  const layout = useMemo(() => getLayout(style), [style]);

  const selectSection = (index: number) => {
    setSectionIndex(index);
    setItemIndex(0);
  };

  return (
    <section
      dir="rtl"
      className="overflow-hidden rounded-3xl border border-default-200 bg-background shadow-sm"
    >
      <div className={`h-1.5 ${layout.accent}`} aria-hidden="true" />

      <div className="mx-auto max-w-5xl p-5 sm:p-8">
        <header className="max-w-3xl">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${layout.badge}`}
          >
            Interactive view / {layout.label}
          </span>
          <h2 className="mt-3 text-2xl font-bold leading-snug text-foreground sm:text-3xl">
            {data.title}
          </h2>
          {data.intro && (
            <p className="mt-3 text-sm leading-8 text-foreground/70 sm:text-base">
              {data.intro}
            </p>
          )}
          <p className="mt-3 text-sm font-medium text-primary">
            {STYLE_COPY[style]}
          </p>
        </header>

        {sections.length > 0 && (
          <StylePreview
            style={style}
            sections={sections}
            activeSectionIndex={sectionIndex}
            activeItemIndex={itemIndex}
            onSelectSection={selectSection}
            onSelectItem={setItemIndex}
          />
        )}

        {sections.length > 0 && (
          <div className="mt-7 grid gap-6 lg:grid-cols-[13rem_1fr]">
            <div
              role="tablist"
              aria-label="Infographic sections"
              className={`flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible ${layout.navigator}`}
            >
              {sections.map((section, index) => {
                const active = index === sectionIndex;
                return (
                  <button
                    key={`${section.title}-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectSection(index)}
                    className={`min-w-36 rounded-xl border px-3 py-3 text-right text-sm font-semibold transition lg:min-w-0 ${
                      active
                        ? `${layout.selected} shadow-sm`
                        : "border-default-200 bg-content1 hover:border-primary/40 hover:bg-default-50"
                    }`}
                  >
                    <span className="ml-2 inline-flex size-6 items-center justify-center rounded-full bg-background/40 text-xs">
                      {index + 1}
                    </span>
                    {section.title || `Section ${index + 1}`}
                  </button>
                );
              })}
            </div>

            <div className={`rounded-2xl border p-4 sm:p-6 ${layout.panel}`}>
              <div className="flex items-center gap-3">
                <span
                  className={`flex size-10 items-center justify-center rounded-xl ${layout.icon}`}
                >
                  <Layers className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-default-500">
                    Active section
                  </p>
                  <h3 className="font-bold text-foreground">
                    {activeSection?.title || "Lesson content"}
                  </h3>
                </div>
              </div>

              <div
                className={`mt-5 grid gap-2 ${
                  layout.kind === "timeline"
                    ? "border-s-2 border-primary/20 ps-4"
                    : "sm:grid-cols-2"
                }`}
              >
                {items.map((item, index) => {
                  const active = index === itemIndex;
                  return (
                    <button
                      key={`${item.title}-${index}`}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setItemIndex(index)}
                      className={`rounded-xl border p-3 text-right transition ${
                        active
                          ? "border-primary bg-primary/10 ring-1 ring-primary/20"
                          : "border-default-200 bg-content1 hover:border-primary/40"
                      }`}
                    >
                      <span className="text-xs font-bold text-primary">
                        {index + 1}
                      </span>
                      <span className="mr-2 text-sm font-bold text-foreground">
                        {item.title || `Item ${index + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {activeItem && (
                <article className="mt-5 rounded-2xl bg-default-100/70 p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <CircleCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <h4 className="font-bold text-foreground">
                        {activeItem.title}
                      </h4>
                      {activeItem.description && (
                        <p className="mt-2 text-sm leading-7 text-foreground/70">
                          {activeItem.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {activeItem.systems && activeItem.systems.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {activeItem.systems.map((system) => (
                        <span
                          key={system}
                          className="rounded-full bg-background px-3 py-1 text-xs font-medium text-default-600"
                        >
                          {system}
                        </span>
                      ))}
                    </div>
                  )}
                </article>
              )}
            </div>
          </div>
        )}

        {data.summary && (
          <div className="mt-6 flex gap-3 rounded-2xl bg-primary/10 p-4 text-sm leading-7 text-foreground/80">
            <CircleCheck className="mt-1 size-5 shrink-0 text-primary" />
            <p>{data.summary}</p>
          </div>
        )}
      </div>
    </section>
  );
}

function StylePreview({
  style,
  sections,
  activeSectionIndex,
  activeItemIndex,
  onSelectSection,
  onSelectItem,
}: {
  style: InfographicStyle;
  sections: InfographicSection[];
  activeSectionIndex: number;
  activeItemIndex: number;
  onSelectSection: (index: number) => void;
  onSelectItem: (index: number) => void;
}) {
  const firstSectionItems = (sections[0]?.items ?? []).filter(
    isInfographicItem,
  );

  if (style === "StepsInfographic" || style === "ProcessInfographic") {
    return (
      <nav
        aria-label="Interactive learning path"
        className="mt-7 overflow-x-auto pb-2"
      >
        <ol className="flex min-w-max items-start gap-2">
          {sections.map((section, index) => {
            const active = index === activeSectionIndex;
            return (
              <li
                key={`${section.title}-${index}`}
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => onSelectSection(index)}
                  className={`flex w-32 flex-col rounded-2xl border p-3 text-right transition sm:w-40 ${
                    active
                      ? "border-sky-500 bg-sky-500 text-white shadow-sm"
                      : "border-default-200 bg-content1 hover:border-sky-400"
                  }`}
                >
                  <span className="text-xs font-bold opacity-75">
                    Step {index + 1}
                  </span>
                  <span className="mt-1 line-clamp-2 text-sm font-bold">
                    {section.title || `Stage ${index + 1}`}
                  </span>
                </button>
                {index < sections.length - 1 && (
                  <span className="h-0.5 w-5 bg-sky-300" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  if (style === "ComparisonInfographic") {
    return (
      <section className="mt-7 rounded-2xl border border-amber-200 bg-amber-50/40 p-4 dark:border-amber-500/30 dark:bg-amber-500/5">
        <p className="text-sm font-bold text-foreground">
          Choose a side to compare
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {firstSectionItems.slice(0, 2).map((item, index) => {
            const active = index === activeItemIndex;
            return (
              <button
                key={`${item.title}-${index}`}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelectSection(0);
                  onSelectItem(index);
                }}
                className={`rounded-xl border p-4 text-right transition ${
                  active
                    ? "border-amber-500 bg-amber-500 text-white shadow-sm"
                    : "border-amber-200 bg-background hover:border-amber-400"
                }`}
              >
                <span className="text-xs font-semibold opacity-75">
                  Side {index + 1}
                </span>
                <span className="mt-1 block text-base font-bold">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  if (style === "CardsInfographic") {
    return (
      <section className="mt-7 overflow-x-auto pb-2" aria-label="Card explorer">
        <div className="flex min-w-max gap-3">
          {sections.map((section, index) => {
            const active = index === activeSectionIndex;
            return (
              <button
                key={`${section.title}-${index}`}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectSection(index)}
                className={`w-56 rounded-2xl border p-4 text-right transition sm:w-64 ${
                  active
                    ? "border-rose-500 bg-rose-600 text-white shadow-md"
                    : "border-default-200 bg-content1 hover:-translate-y-1 hover:border-rose-300"
                }`}
              >
                <span className="text-xs font-semibold opacity-70">
                  Card {index + 1}
                </span>
                <span className="mt-2 block text-base font-bold">
                  {section.title}
                </span>
                <span className="mt-3 block text-xs opacity-80">
                  {(section.items ?? []).length} ideas to explore
                </span>
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  if (style === "OverviewInfographic") {
    return (
      <section
        className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        aria-label="Overview explorer"
      >
        {sections.map((section, index) => {
          const active = index === activeSectionIndex;
          return (
            <button
              key={`${section.title}-${index}`}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectSection(index)}
              className={`rounded-2xl border p-4 text-right transition ${
                active
                  ? "border-rose-500 bg-rose-50 ring-2 ring-rose-200 dark:bg-rose-500/10"
                  : "border-default-200 bg-content1 hover:border-rose-300"
              }`}
            >
              <span className="text-xs font-semibold text-rose-600">
                Topic {index + 1}
              </span>
              <span className="mt-1 block font-bold text-foreground">
                {section.title}
              </span>
            </button>
          );
        })}
      </section>
    );
  }

  return (
    <section className="mt-7 rounded-2xl border border-violet-200 bg-violet-50/40 p-4 dark:border-violet-500/30 dark:bg-violet-500/5">
      <p className="text-sm font-bold text-foreground">
        {style === "DiagramInfographic"
          ? "Explore the branches"
          : "Explore the hierarchy"}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {sections.map((section, index) => {
          const active = index === activeSectionIndex;
          return (
            <button
              key={`${section.title}-${index}`}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectSection(index)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                active
                  ? "border-violet-500 bg-violet-600 text-white shadow-sm"
                  : "border-violet-200 bg-background hover:border-violet-400"
              }`}
            >
              <span className="me-2 text-xs opacity-75">{index + 1}</span>
              {section.title || `Branch ${index + 1}`}
            </button>
          );
        })}
      </div>
    </section>
  );
}
function isInfographicItem(value: unknown): value is InfographicItem {
  return Boolean(value && typeof value === "object");
}

function getLayout(style: InfographicStyle) {
  switch (style) {
    case "HierarchyInfographic":
      return {
        label: "Hierarchy map",
        kind: "map",
        accent: "bg-violet-500",
        badge: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
        selected: "border-violet-500 bg-violet-500 text-white",
        navigator: "lg:border-s-2 lg:border-violet-200",
        panel: "border-violet-200 dark:border-violet-500/30",
        icon: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
      };
    case "StepsInfographic":
    case "ProcessInfographic":
      return {
        label: "Interactive path",
        kind: "timeline",
        accent: "bg-sky-500",
        badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
        selected: "border-sky-500 bg-sky-600 text-white",
        navigator: "lg:border-s-2 lg:border-sky-200",
        panel: "border-sky-200 dark:border-sky-500/30",
        icon: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
      };
    case "ComparisonInfographic":
      return {
        label: "Comparison board",
        kind: "comparison",
        accent: "bg-amber-500",
        badge: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
        selected: "border-amber-500 bg-amber-500 text-white",
        navigator: "lg:border-s-2 lg:border-amber-200",
        panel: "border-amber-200 dark:border-amber-500/30",
        icon: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
      };
    case "DiagramInfographic":
      return {
        label: "Branch map",
        kind: "map",
        accent: "bg-emerald-500",
        badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        selected: "border-emerald-500 bg-emerald-600 text-white",
        navigator: "lg:border-s-2 lg:border-emerald-200",
        panel: "border-emerald-200 dark:border-emerald-500/30",
        icon: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
      };
    case "CardsInfographic":
    case "OverviewInfographic":
      return {
        label: "Explorer board",
        kind: "deck",
        accent: "bg-rose-500",
        badge: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
        selected: "border-rose-500 bg-rose-600 text-white",
        navigator: "lg:border-s-2 lg:border-rose-200",
        panel: "border-rose-200 dark:border-rose-500/30",
        icon: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
      };
  }
}
