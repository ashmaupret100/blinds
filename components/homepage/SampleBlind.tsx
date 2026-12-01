"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BlindCanvas } from "@/components/blind-visualizer/BlindCanvas";
import { DEFAULT_PREVIEW } from "@/components/blind-visualizer/DesignPreview";
import { useUrlImage } from "@/hooks/use-url-image";
import { DEFAULT_TRANSFORM } from "@/lib/blind-rendering/geometry";
import { sceneAspect } from "@/lib/blind-rendering/render-blind";
import { ZEBRA_PRODUCT } from "@/lib/config/product-config";
import type { SampleDesign } from "@/lib/config/samples";
import { DEFAULT_OPTIONS } from "@/stores/design-store";
import { cn } from "@/lib/utils";

interface SampleBlindProps {
  sample: SampleDesign;
  /** 0 = closed, 1 = open. Animated when it changes. */
  alignment?: number;
  showDimensions?: boolean;
  className?: string;
  priorityLabel?: string;
}

/** Renders a bundled sample artwork on a zebra blind (marketing previews). */
export function SampleBlind({ sample, alignment = 0.15, showDimensions = false, className }: SampleBlindProps) {
  const image = useUrlImage(sample.src);
  const [animated, setAnimated] = useState(alignment);
  const animRef = useRef<number | null>(null);
  const fromRef = useRef(alignment);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = fromRef.current;
    const start = performance.now();
    const dur = reduce ? 0 : 650;
    const tick = (now: number) => {
      const k = dur === 0 ? 1 : Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = from + (alignment - from) * eased;
      fromRef.current = v;
      setAnimated(v);
      if (k < 1) animRef.current = requestAnimationFrame(tick);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [alignment]);

  const dims = useMemo(() => ({ widthIn: sample.widthIn, heightIn: sample.heightIn }), [sample]);
  const options = useMemo(() => ({ ...DEFAULT_OPTIONS, ...sample.options }), [sample]);
  const preview = useMemo(
    () => ({ ...DEFAULT_PREVIEW, bandAlignment: animated, showDimensions }),
    [animated, showDimensions],
  );
  const aspect = sceneAspect(sample.widthIn, sample.heightIn, options.mountType, ZEBRA_PRODUCT, showDimensions);

  return (
    <div className={cn("relative overflow-hidden bg-[#ECE6DC]", className)} style={{ aspectRatio: aspect }}>
      <BlindCanvas
        dimensions={dims}
        options={options}
        transform={DEFAULT_TRANSFORM}
        preview={preview}
        image={image}
        label={`${sample.title} artwork printed on a custom zebra blind`}
      />
    </div>
  );
}
