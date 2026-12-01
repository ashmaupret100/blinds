import { effectivePpi } from "@/lib/blind-rendering/geometry";
import { UPLOAD_LIMITS } from "@/lib/config/product-config";
import { cn } from "@/lib/utils";
import type { DesignConfig } from "@/types/design";

/** Estimates print sharpness from the original image resolution and the chosen crop/size. */
export function PrintQuality({ design }: { design: DesignConfig }) {
  if (!design.image) return null;
  const ppi = effectivePpi(
    design.image.width,
    design.image.height,
    design.dimensions.widthIn,
    design.dimensions.heightIn,
    design.transform,
  );
  const { good, fair } = UPLOAD_LIMITS.quality;
  const level = ppi >= good ? "good" : ppi >= fair ? "fair" : "low";
  const copy = {
    good: { label: "Excellent print quality", text: "Your image has plenty of detail for this size." },
    fair: { label: "Good print quality", text: "Looks great from normal viewing distance. Fine detail may soften." },
    low: { label: "Low resolution for this size", text: "Try a higher-resolution image, a smaller blind or less zoom." },
  }[level];
  const pct = Math.min(100, (ppi / (good * 1.4)) * 100);

  return (
    <div className="rounded-xl border border-line bg-cream px-3.5 py-3" aria-live="polite">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-ink">{copy.label}</span>
        <span className="tabular-nums text-xs text-ink-muted">~{Math.round(ppi)} PPI</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand" aria-hidden>
        <div
          className={cn(
            "h-full rounded-full transition-all",
            level === "good" ? "bg-success" : level === "fair" ? "bg-brass" : "bg-danger",
          )}
          style={{ width: `${Math.max(6, pct)}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-ink-soft">{copy.text}</p>
    </div>
  );
}
