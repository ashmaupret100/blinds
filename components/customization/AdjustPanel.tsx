"use client";

import { Hand, MoveHorizontal, MoveVertical, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Slider } from "@/components/common/Controls";
import { DEFAULT_TRANSFORM, ZOOM_MAX, ZOOM_MIN, computePlacement } from "@/lib/blind-rendering/geometry";
import { useDesignStore } from "@/stores/design-store";
import type { DesignConfig } from "@/types/design";
import { PrintQuality } from "./PrintQuality";

const pct = (v: number) => `${v > 0 ? "+" : ""}${Math.round(v * 100)}%`;

export function AdjustPanel({ design }: { design: DesignConfig }) {
  const setTransform = useDesignStore((s) => s.setTransform);
  const t = design.transform;
  const img = design.image;
  const disabled = !img;

  // Panning is only possible on an axis where the image overflows the blind.
  const placement = img
    ? computePlacement(img.width, img.height, design.dimensions.widthIn, design.dimensions.heightIn, t)
    : null;
  const canPanX = !!placement && placement.panRangeX > 0.01;
  const canPanY = !!placement && placement.panRangeY > 0.01;
  const isDefault = t.zoom === 1 && t.offsetX === 0 && t.offsetY === 0;

  return (
    <div className="space-y-6">
      {disabled && (
        <p className="rounded-xl bg-linen px-3.5 py-3 text-sm text-ink-soft">Upload a picture to adjust its position and zoom.</p>
      )}
      <Slider
        label="Zoom"
        value={t.zoom}
        min={ZOOM_MIN}
        max={ZOOM_MAX}
        step={0.01}
        disabled={disabled}
        format={(v) => `${Math.round(v * 100)}%`}
        icons={[<ZoomOut key="o" className="h-4 w-4" />, <ZoomIn key="i" className="h-4 w-4" />]}
        onChange={(v) => setTransform(design.id, { zoom: v })}
      />
      <Slider
        label="Horizontal position"
        value={t.offsetX}
        min={-1}
        max={1}
        step={0.01}
        disabled={disabled || !canPanX}
        format={pct}
        icons={[<MoveHorizontal key="h" className="h-4 w-4" />, null]}
        onChange={(v) => setTransform(design.id, { offsetX: v })}
      />
      <Slider
        label="Vertical position"
        value={t.offsetY}
        min={-1}
        max={1}
        step={0.01}
        disabled={disabled || !canPanY}
        format={pct}
        icons={[<MoveVertical key="v" className="h-4 w-4" />, null]}
        onChange={(v) => setTransform(design.id, { offsetY: v })}
      />
      {img && !canPanX && !canPanY && (
        <p className="text-xs text-ink-muted">Your picture fits this blind exactly. Zoom in to reposition it.</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
          <Hand className="h-3.5 w-3.5" aria-hidden /> Tip: drag the preview to move · pinch or Ctrl/⌘ + scroll to zoom
        </p>
        <Button
          size="sm"
          variant="secondary"
          disabled={disabled || isDefault}
          onClick={() => setTransform(design.id, DEFAULT_TRANSFORM)}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Reset
        </Button>
      </div>
      <PrintQuality design={design} />
    </div>
  );
}
