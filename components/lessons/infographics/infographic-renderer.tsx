"use client";

import CardsInfographic from "./cards-infographic";
import ComparisonInfographic from "./comparison-infographic";
import DiagramInfographic from "./diagram-infographic";
import HierarchyInfographic from "./hierarchy-infographic";
import OverviewInfographic from "./overview-infographic";
import ProcessInfographic from "./process-infographic";
import StepsInfographic from "./steps-infographic";

export const INFOGRAPHIC_STYLES = [
  "HierarchyInfographic",
  "OverviewInfographic",
  "StepsInfographic",
  "ProcessInfographic",
  "CardsInfographic",
  "DiagramInfographic",
  "ComparisonInfographic",
] as const;

export type InfographicStyle = (typeof INFOGRAPHIC_STYLES)[number];

type InfographicData = {
  intro?: string;
  style?: InfographicStyle;
  title?: string;
  summary?: string;
  sections?: unknown[];
};

type InfographicRendererProps = {
  data: unknown;
};

export function isInfographicStyle(value: unknown): value is InfographicStyle {
  return (
    typeof value === "string" &&
    INFOGRAPHIC_STYLES.includes(value as InfographicStyle)
  );
}

export default function InfographicRenderer({
  data,
}: InfographicRendererProps) {
  if (!data || typeof data !== "object") {
    return (
      <InvalidInfographic message="No infographic content is available." />
    );
  }

  const infographic = data as InfographicData;
  const style = infographic.style;

  if (!isInfographicStyle(style)) {
    return (
      <InvalidInfographic message="The infographic type is not specified." />
    );
  }

  switch (style) {
    case "HierarchyInfographic":
      return <HierarchyInfographic data={infographic as any} />;
    case "OverviewInfographic":
      return <OverviewInfographic data={infographic as any} />;
    case "StepsInfographic":
      return <StepsInfographic data={infographic as any} />;
    case "ProcessInfographic":
      return <ProcessInfographic data={infographic as any} />;
    case "CardsInfographic":
      return <CardsInfographic data={infographic as any} />;
    case "DiagramInfographic":
      return <DiagramInfographic data={infographic as any} />;
    case "ComparisonInfographic":
      return <ComparisonInfographic data={infographic as any} />;
  }
}

function InvalidInfographic({ message }: { message: string }) {
  return (
    <div
      dir="rtl"
      className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-default-300 bg-default-50 px-6 py-10 text-center"
    >
      <div>
        <p className="text-sm font-semibold text-default-600">{message}</p>
        <p className="mt-2 text-xs leading-6 text-default-400">
          تأكد من أن بيانات المحتوى البصري تتضمن نوع عرض مدعوم.
        </p>
      </div>
    </div>
  );
}
