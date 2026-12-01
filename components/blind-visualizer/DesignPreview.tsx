"use client";

import { ImageOff, Loader2 } from "lucide-react";
import { useMemo } from "react";
import { useImageAsset } from "@/hooks/use-image-asset";
import { sceneAspect } from "@/lib/blind-rendering/render-blind";
import { ZEBRA_PRODUCT } from "@/lib/config/product-config";
import { cn } from "@/lib/utils";
import type { DesignConfig, ImageTransform, PreviewState } from "@/types/design";
import { BlindCanvas } from "./BlindCanvas";

export const DEFAULT_PREVIEW: PreviewState = {
  bandAlignment: 0.15,
  lowered: 1,
  flatPrint: false,
  showDimensions: true,
};

const THUMB_PREVIEW: PreviewState = { ...DEFAULT_PREVIEW, showDimensions: false };

type DesignLike = Pick<DesignConfig, "dimensions" | "options" | "transform" | "image" | "name">;

interface DesignPreviewProps {
  design: DesignLike;
  preview?: PreviewState;
  interactive?: boolean;
  onTransformCommit?: (t: ImageTransform) => void;
  /** "aspect" sizes the box to the scene; "fill" fills the parent box */
  sizing?: "aspect" | "fill";
  /** Minimal status UI for small thumbnails */
  compact?: boolean;
  className?: string;
}

/** A blind preview for a stored design (loads the design's image from storage). */
export function DesignPreview({
  design,
  preview = DEFAULT_PREVIEW,
  interactive,
  onTransformCommit,
  sizing = "aspect",
  compact,
  className,
}: DesignPreviewProps) {
  const asset = useImageAsset(design.image?.id);
  const aspect = useMemo(
    () =>
      sceneAspect(
        design.dimensions.widthIn,
        design.dimensions.heightIn,
        design.options.mountType,
        ZEBRA_PRODUCT,
        preview.showDimensions,
      ),
    [design.dimensions.widthIn, design.dimensions.heightIn, design.options.mountType, preview.showDimensions],
  );

  const label = design.image
    ? `Preview of ${design.name}: ${design.dimensions.widthIn} by ${design.dimensions.heightIn} inch zebra blind printed with ${design.image.fileName}`
    : `Preview of ${design.name}: ${design.dimensions.widthIn} by ${design.dimensions.heightIn} inch zebra blind`;

  return (
    <div
      className={cn("overflow-hidden bg-[#ECE6DC]", sizing === "fill" ? "absolute inset-0" : "relative", className)}
      style={sizing === "aspect" ? { aspectRatio: aspect } : undefined}
    >
      <BlindCanvas
        dimensions={design.dimensions}
        options={design.options}
        transform={design.transform}
        preview={preview}
        image={asset.image}
        interactive={interactive}
        onTransformCommit={onTransformCommit}
        label={label}
      />
      {asset.status === "loading" && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-ink-muted" aria-label="Loading image" />
        </div>
      )}
      {asset.status === "error" && compact && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <ImageOff className="h-4 w-4 text-danger" aria-label="Image unavailable" />
        </div>
      )}
      {asset.status === "error" && !compact && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs text-danger shadow-soft">
            <ImageOff className="h-3.5 w-3.5" aria-hidden /> Image unavailable — please re-upload
          </span>
        </div>
      )}
    </div>
  );
}

/** Small non-interactive preview for lists and the cart. */
export function DesignThumbnail({ design, className }: { design: DesignLike; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <DesignPreview design={design} preview={THUMB_PREVIEW} sizing="fill" compact />
    </div>
  );
}
