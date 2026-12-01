"use client";

import { ArrowLeftRight } from "lucide-react";
import { useState } from "react";
import { Field } from "@/components/common/Controls";
import { ZEBRA_PRODUCT } from "@/lib/config/product-config";
import { squareFeet } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { validateDimension, type DimensionField } from "@/lib/validation/dimensions";
import { useDesignStore } from "@/stores/design-store";
import type { DesignConfig } from "@/types/design";

function DimensionInput({
  field,
  value,
  onCommit,
}: {
  field: DimensionField;
  value: number;
  onCommit: (v: number) => void;
}) {
  const limits = ZEBRA_PRODUCT.limits;
  // Local text so the customer can type freely; only valid values reach the store.
  const [text, setText] = useState(String(value));
  const [synced, setSynced] = useState(value);
  const [error, setError] = useState<string | null>(null);
  if (synced !== value) {
    setSynced(value);
    setText(String(value));
    setError(null);
  }
  const min = field === "width" ? limits.minWidth : limits.minHeight;
  const max = field === "width" ? limits.maxWidth : limits.maxHeight;

  const commit = (raw: string, final: boolean) => {
    const r = validateDimension(field, raw, limits);
    if (r.value != null) {
      setError(null);
      if (r.value !== value) {
        setSynced(r.value);
        onCommit(r.value);
      }
      if (final) setText(String(r.value));
    } else if (final) {
      setError(r.error);
    }
  };

  return (
    <Field
      label={field === "width" ? "Width" : "Height"}
      inputMode="decimal"
      value={text}
      suffix="in"
      error={error}
      hint={`${min}"–${max}"`}
      onChange={(e) => {
        setText(e.target.value);
        commit(e.target.value, false);
      }}
      onBlur={(e) => commit(e.target.value, true)}
      onKeyDown={(e) => {
        if (e.key === "Enter") commit(e.currentTarget.value, true);
      }}
    />
  );
}

export function SizePanel({ design }: { design: DesignConfig }) {
  const setDimensions = useDesignStore((s) => s.setDimensions);
  const { widthIn, heightIn } = design.dimensions;
  const limits = ZEBRA_PRODUCT.limits;
  const canSwap =
    heightIn >= limits.minWidth && heightIn <= limits.maxWidth && widthIn >= limits.minHeight && widthIn <= limits.maxHeight;

  return (
    <div className="space-y-6">
      <div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
          <DimensionInput field="width" value={widthIn} onCommit={(v) => setDimensions(design.id, { widthIn: v })} />
          <button
            type="button"
            onClick={() => setDimensions(design.id, { widthIn: heightIn, heightIn: widthIn })}
            disabled={!canSwap}
            className="mt-7 flex h-11 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:bg-linen hover:text-ink disabled:opacity-30"
            aria-label="Swap width and height"
            title="Swap width and height"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          <DimensionInput field="height" value={heightIn} onCommit={(v) => setDimensions(design.id, { heightIn: v })} />
        </div>
        <p className="mt-3 text-xs text-ink-muted">
          Measured in inches, ordered to the nearest ⅛&quot;. Blind area: {squareFeet(widthIn, heightIn).toFixed(1)} sq ft.
        </p>
      </div>

      <div>
        <p className="mb-2.5 text-sm font-medium text-ink">Popular sizes</p>
        <div className="flex flex-wrap gap-2">
          {ZEBRA_PRODUCT.presets.map((p) => {
            const active = p.widthIn === widthIn && p.heightIn === heightIn;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDimensions(design.id, { widthIn: p.widthIn, heightIn: p.heightIn })}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition",
                  active ? "border-accent bg-accent text-white" : "border-line bg-white text-ink-soft hover:border-ink-muted hover:text-ink",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
