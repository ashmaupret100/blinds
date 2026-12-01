"use client";

import { ChevronsUp, Frame, ImageUp, Loader2, Ruler, Sun, SunDim } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { DEFAULT_PREVIEW, DesignPreview } from "@/components/blind-visualizer/DesignPreview";
import { Segmented } from "@/components/common/Controls";
import { ACCEPT_ATTR } from "@/components/image-upload/ImageDropzone";
import { cn } from "@/lib/utils";
import { useDesignStore } from "@/stores/design-store";
import type { DesignConfig, ImageTransform, PreviewState } from "@/types/design";
import type { DesignUpload } from "./use-design-upload";

type Position = "closed" | "open" | "raised";

const POSITIONS: Record<Position, Pick<PreviewState, "bandAlignment" | "lowered">> = {
  closed: { bandAlignment: 0.08, lowered: 1 },
  open: { bandAlignment: 1, lowered: 1 },
  raised: { bandAlignment: 0.08, lowered: 0.45 },
};

export function PreviewPanel({ design, uploader }: { design: DesignConfig; uploader: DesignUpload }) {
  const setTransform = useDesignStore((s) => s.setTransform);
  const [position, setPosition] = useState<Position>("closed");
  const [flatPrint, setFlatPrint] = useState(false);
  const [showDimensions, setShowDimensions] = useState(true);
  const [dragging, setDragging] = useState(false);
  const busy = !!uploader.busy[design.id];
  const designId = design.id;
  const onTransformCommit = useCallback(
    (t: ImageTransform) => setTransform(designId, t),
    [designId, setTransform],
  );

  const preview = useMemo<PreviewState>(
    () => ({
      ...DEFAULT_PREVIEW,
      ...(flatPrint ? { bandAlignment: 0, lowered: 1 } : POSITIONS[position]),
      flatPrint,
      showDimensions,
    }),
    [flatPrint, position, showDimensions],
  );

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented<Position>
          label="Blind position"
          hideLabel
          size="sm"
          value={position}
          onChange={(v) => {
            setPosition(v);
            setFlatPrint(false);
          }}
          className={cn("w-full sm:w-auto", flatPrint && "opacity-50")}
          options={[
            { value: "closed", label: <><SunDim className="h-3.5 w-3.5" aria-hidden />Closed</>, title: "Bands offset for privacy" },
            { value: "open", label: <><Sun className="h-3.5 w-3.5" aria-hidden />Open</>, title: "Sheer bands aligned to let light through" },
            { value: "raised", label: <><ChevronsUp className="h-3.5 w-3.5" aria-hidden />Raised</>, title: "Blind partly rolled up" },
          ]}
        />
        <div className="flex gap-1.5">
          <ToggleChip pressed={flatPrint} onClick={() => setFlatPrint((f) => !f)} icon={<Frame className="h-3.5 w-3.5" />}>
            Full print
          </ToggleChip>
          <ToggleChip pressed={showDimensions} onClick={() => setShowDimensions((s) => !s)} icon={<Ruler className="h-3.5 w-3.5" />}>
            Sizes
          </ToggleChip>
        </div>
      </div>

      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-3xl border border-line bg-[#ECE6DC] shadow-soft",
          "h-[min(62vh,560px)] lg:h-[calc(100vh-14rem)] lg:min-h-[480px]",
          dragging && "ring-2 ring-brass",
        )}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setDragging(true);
          }
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f && !busy) uploader.upload(design.id, f);
        }}
      >
        <DesignPreview
          design={design}
          preview={preview}
          sizing="fill"
          interactive
          onTransformCommit={onTransformCommit}
        />

        {!design.image && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <label className="flex cursor-pointer flex-col items-center gap-3 rounded-3xl bg-white/85 px-7 py-6 text-center shadow-lift backdrop-blur transition hover:bg-white">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-white">
                {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <ImageUp className="h-5 w-5" aria-hidden />}
              </span>
              <span className="font-medium text-ink">{busy ? "Preparing your image…" : "Add your picture"}</span>
              <span className="max-w-[220px] text-xs text-ink-muted">Drop an image here or tap to choose one from your device</span>
              <input
                type="file"
                accept={ACCEPT_ATTR}
                className="sr-only"
                disabled={busy}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploader.upload(design.id, f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        )}
        {design.image && busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
            <Loader2 className="h-7 w-7 animate-spin text-ink" aria-label="Processing image" />
          </div>
        )}
      </div>

      <p className="text-center text-xs text-ink-muted">
        {design.image
          ? "Drag to reposition · pinch or Ctrl/⌘ + scroll to zoom · arrow keys when focused."
          : "Preview shows a realistic approximation of the finished blind."}{" "}
        Colours on screen may differ slightly from print.
      </p>
    </div>
  );
}

function ToggleChip({
  pressed,
  onClick,
  icon,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition",
        pressed ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-soft hover:text-ink",
      )}
    >
      <span aria-hidden>{icon}</span>
      {children}
      <span className="sr-only">{pressed ? "(on)" : "(off)"}</span>
    </button>
  );
}

