import type { DimensionLimits } from "@/types/product";

export type DimensionField = "width" | "height";

export function validateDimension(
  field: DimensionField,
  raw: string | number,
  limits: DimensionLimits,
): { value: number | null; error: string | null } {
  const text = String(raw).trim();
  if (text === "") return { value: null, error: "Please enter a value." };
  const n = Number(text);
  if (!Number.isFinite(n)) return { value: null, error: "Please enter a number." };

  const min = field === "width" ? limits.minWidth : limits.minHeight;
  const max = field === "width" ? limits.maxWidth : limits.maxHeight;
  const label = field === "width" ? "Width" : "Height";
  if (n < min) return { value: null, error: `${label} must be at least ${min}".` };
  if (n > max) return { value: null, error: `${label} can be at most ${max}".` };

  // Snap to the orderable increment (e.g. 1/8")
  const snapped = Math.round(n / limits.step) * limits.step;
  return { value: Math.round(snapped * 1000) / 1000, error: null };
}
