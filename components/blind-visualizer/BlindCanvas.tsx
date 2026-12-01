"use client";

import { memo, useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { useElementSize } from "@/hooks/use-element-size";
import { getFabricColor, getSheerOption, ZEBRA_PRODUCT } from "@/lib/config/product-config";
import { clampTransform, computePlacement } from "@/lib/blind-rendering/geometry";
import { renderBlind, type RenderCache, type RenderMetrics } from "@/lib/blind-rendering/render-blind";
import { cn } from "@/lib/utils";
import type { BlindDimensions, BlindOptions, ImageTransform, PreviewState } from "@/types/design";

export interface BlindCanvasProps {
  dimensions: BlindDimensions;
  options: BlindOptions;
  transform: ImageTransform;
  preview: PreviewState;
  image: HTMLImageElement | null;
  /** Enables drag / pinch / keyboard positioning */
  interactive?: boolean;
  onTransformCommit?: (t: ImageTransform) => void;
  label: string;
  className?: string;
}

const MAX_DPR = 2;

/**
 * Canvas-based zebra blind renderer. Fills its parent box; the parent decides
 * the size (usually an aspect-ratio box) so there is no layout shift.
 */
function BlindCanvasImpl({
  dimensions,
  options,
  transform,
  preview,
  image,
  interactive = false,
  onTransformCommit,
  label,
  className,
}: BlindCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useElementSize(wrapRef);
  const cache = useRef<RenderCache>({});
  const metrics = useRef<RenderMetrics | null>(null);
  const draft = useRef<ImageTransform | null>(null);
  const frame = useRef<number | null>(null);
  const props = useRef({ dimensions, options, transform, preview, image, size });
  useLayoutEffect(() => {
    props.current = { dimensions, options, transform, preview, image, size };
  });

  // Stable draw function: always reads the latest props/size from the ref.
  const draw = useCallback(() => {
    frame.current = null;
    const canvas = canvasRef.current;
    const size = props.current.size;
    if (!canvas || size.width < 2 || size.height < 2) return;
    const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    const bw = Math.round(size.width * dpr);
    const bh = Math.round(size.height * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const p = props.current;
    const fabric = getFabricColor(p.options.fabricColorId);
    metrics.current = renderBlind(
      ctx,
      size.width,
      size.height,
      dpr,
      {
        widthIn: p.dimensions.widthIn,
        heightIn: p.dimensions.heightIn,
        mount: p.options.mountType,
        controlSide: p.options.controlSide,
        fabricHex: fabric.hex,
        sheerOpacity: getSheerOption(p.options.sheerOptionId).opacity,
        image: p.image,
        transform: draft.current ?? p.transform,
        preview: p.preview,
        product: ZEBRA_PRODUCT,
      },
      cache.current,
    );
  }, []);

  const schedule = useCallback(() => {
    if (frame.current == null) frame.current = requestAnimationFrame(draw);
  }, [draw]);

  useEffect(() => {
    schedule();
  }, [schedule, dimensions, options, transform, preview, image, size]);

  useEffect(
    () => () => {
      if (frame.current != null) cancelAnimationFrame(frame.current);
      frame.current = null;
      // free the cached print bitmap (and its key, so a remount rebuilds it)
      if (cache.current.print) cache.current.print.width = cache.current.print.height = 0;
      cache.current = {};
    },
    [],
  );

  /* ---------------- interactions ---------------- */

  const canInteract = interactive && !!image && !!onTransformCommit;
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinchStart = useRef<{ dist: number; zoom: number } | null>(null);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = () => draft.current ?? props.current.transform;

  const commit = useCallback(() => {
    if (draft.current && onTransformCommit) onTransformCommit(draft.current);
    draft.current = null;
  }, [onTransformCommit]);

  /** Converts a pointer delta in CSS px to a change in normalised offset. */
  const panBy = (dx: number, dy: number) => {
    const m = metrics.current;
    const img = props.current.image;
    if (!m || !img) return;
    const t = current();
    const { widthIn, heightIn } = props.current.dimensions;
    const pl = computePlacement(img.naturalWidth, img.naturalHeight, widthIn, heightIn, t);
    const rx = pl.panRangeX * m.scale;
    const ry = pl.panRangeY * m.scale;
    draft.current = clampTransform({
      ...t,
      offsetX: rx > 0 ? t.offsetX + dx / rx : 0,
      offsetY: ry > 0 ? t.offsetY + dy / ry : 0,
    });
    schedule();
  };

  const zoomTo = (zoom: number) => {
    draft.current = clampTransform({ ...current(), zoom });
    schedule();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canInteract) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: current().zoom };
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, next);
    if (pointers.current.size >= 2 && pinchStart.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      zoomTo(pinchStart.current.zoom * (dist / Math.max(1, pinchStart.current.dist)));
    } else if (pointers.current.size === 1) {
      panBy(next.x - prev.x, next.y - prev.y);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
    if (pointers.current.size === 0) commit();
  };

  // Ctrl/⌘ + wheel (and trackpad pinch) zooms; plain wheel keeps scrolling the page.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || !canInteract) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomTo(current().zoom * Math.exp(-e.deltaY * 0.01));
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
      wheelTimer.current = setTimeout(commit, 180);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canInteract, commit]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!canInteract) return;
    const t = current();
    const step = e.shiftKey ? 0.15 : 0.05;
    let next: ImageTransform | null = null;
    if (e.key === "ArrowLeft") next = { ...t, offsetX: t.offsetX - step };
    if (e.key === "ArrowRight") next = { ...t, offsetX: t.offsetX + step };
    if (e.key === "ArrowUp") next = { ...t, offsetY: t.offsetY - step };
    if (e.key === "ArrowDown") next = { ...t, offsetY: t.offsetY + step };
    if (e.key === "+" || e.key === "=") next = { ...t, zoom: t.zoom + 0.1 };
    if (e.key === "-" || e.key === "_") next = { ...t, zoom: t.zoom - 0.1 };
    if (next) {
      e.preventDefault();
      onTransformCommit?.(clampTransform(next));
    }
  };

  return (
    <div ref={wrapRef} className={cn("absolute inset-0", className)}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        tabIndex={canInteract ? 0 : -1}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className={cn(
          "block h-full w-full rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-brass/60",
          canInteract && "cursor-grab touch-none active:cursor-grabbing",
        )}
      />
    </div>
  );
}

export const BlindCanvas = memo(BlindCanvasImpl);
