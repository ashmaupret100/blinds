"use client";

import { Check } from "lucide-react";
import { Segmented } from "@/components/common/Controls";
import { ZEBRA_PRODUCT } from "@/lib/config/product-config";
import { cn } from "@/lib/utils";
import { useDesignStore } from "@/stores/design-store";
import type { DesignConfig } from "@/types/design";
import type { ControlSide, MountType } from "@/types/product";

export function StylePanel({ design }: { design: DesignConfig }) {
  const setOptions = useDesignStore((s) => s.setOptions);
  const o = design.options;
  const color = ZEBRA_PRODUCT.fabricColors.find((c) => c.id === o.fabricColorId);

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-2.5 flex w-full items-center justify-between text-sm font-medium text-ink">
          Fabric &amp; cassette colour
          <span className="font-normal text-ink-muted">{color?.name}</span>
        </legend>
        <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Fabric colour">
          {ZEBRA_PRODUCT.fabricColors.map((c) => {
            const active = c.id === o.fabricColorId;
            return (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={`${c.name}${c.premium ? " (premium)" : ""}`}
                title={c.name}
                onClick={() => setOptions(design.id, { fabricColorId: c.id })}
                className={cn(
                  "relative flex h-10 w-10 items-center justify-center rounded-full border transition",
                  active ? "border-ink ring-2 ring-ink/15 ring-offset-2 ring-offset-white" : "border-black/10 hover:scale-105",
                )}
                style={{ background: c.hex }}
              >
                {active && <Check className={cn("h-4 w-4", c.id === "charcoal" || c.id === "espresso" ? "text-white" : "text-ink")} />}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink-muted">Tints the sheer bands, cassette and bottom rail. Premium colours carry a small surcharge.</p>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-sm font-medium text-ink">Sheer band</legend>
        <div className="space-y-2" role="radiogroup" aria-label="Sheer band">
          {ZEBRA_PRODUCT.sheerOptions.map((s) => {
            const active = s.id === o.sheerOptionId;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setOptions(design.id, { sheerOptionId: s.id })}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition",
                  active ? "border-ink bg-white shadow-soft" : "border-line bg-white/60 hover:border-ink-muted/50",
                )}
              >
                <span
                  aria-hidden
                  className="h-9 w-9 shrink-0 rounded-lg border border-black/5"
                  style={{
                    background: `repeating-linear-gradient(180deg, ${color?.hex} 0 6px, rgba(180,200,215,${1 - s.opacity}) 6px 10px)`,
                  }}
                />
                <span className="flex-1">
                  <span className="block text-sm font-medium text-ink">{s.name}</span>
                  <span className="block text-xs text-ink-muted">{s.description}</span>
                </span>
                <span
                  className={cn("h-4 w-4 rounded-full border", active ? "border-[5px] border-ink" : "border-line")}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <Segmented<MountType>
          label="Mounting"
          value={o.mountType}
          onChange={(v) => setOptions(design.id, { mountType: v })}
          options={ZEBRA_PRODUCT.mountTypes.map((m) => ({ value: m.id, label: m.name, title: m.description }))}
        />
        <p className="mt-2 text-xs text-ink-muted">
          {ZEBRA_PRODUCT.mountTypes.find((m) => m.id === o.mountType)?.description}
        </p>
      </div>

      <Segmented<ControlSide>
        label="Chain control side"
        value={o.controlSide}
        onChange={(v) => setOptions(design.id, { controlSide: v })}
        options={ZEBRA_PRODUCT.controlSides.map((c) => ({ value: c.id, label: c.name }))}
      />
    </div>
  );
}
