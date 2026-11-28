import type { LessonContentVariant } from "@/types/lessons";

import { InfographicExperience } from "../infographics/infographic-experience";
import { InteractiveVariantData } from "./interactive-variant-data";
import { VideoVariantData } from "./video-varient";

export function VariantData({ variant }: { variant: LessonContentVariant }) {
  if (variant.type === "INFOGRAPHIC") {
    return <InfographicExperience data={variant.data} />;
  }

  if (variant.type === "VIDEO") {
    return <VideoVariantData data={variant.data} />;
  }

  if (variant.type === "INTERACTIVE") {
    if (!variant.interactiveType) {
      return (
        <p className="text-sm text-danger">
          The interactive activity type is not specified.
        </p>
      );
    }

    return (
      <InteractiveVariantData
        type={variant.interactiveType}
        data={variant.data}
      />
    );
  }

  return (
    <p className="text-sm text-default-400">
      No content is available for this variant.
    </p>
  );
}
