"use client";

import { Minus, Plus } from "lucide-react";
import { useId, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ---------- Slider ---------- */

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  icons?: [ReactNode, ReactNode];
  disabled?: boolean;
}

export function Slider({ label, value, min, max, step, onChange, format, icons, disabled }: SliderProps) {
  const id = useId();
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className={cn("space-y-1", disabled && "opacity-50")}>
      <div className="flex items-center justify-between text-sm">
        <label htmlFor={id} className="font-medium text-ink">
          {label}
        </label>
        <span className="tabular-nums text-ink-muted">{format ? format(value) : value}</span>
      </div>
      <div className="flex items-center gap-2.5">
        {icons?.[0] && <span className="text-ink-muted" aria-hidden>{icons[0]}</span>}
        <input
          id={id}
          type="range"
          className="range"
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          aria-valuetext={format ? format(value) : undefined}
          style={{ "--fill": `${fill}%` } as CSSProperties}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {icons?.[1] && <span className="text-ink-muted" aria-hidden>{icons[1]}</span>}
      </div>
    </div>
  );
}

/* ---------- Segmented control ---------- */

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
  hideLabel?: boolean;
  className?: string;
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "md",
  hideLabel,
  className,
}: SegmentedProps<T>) {
  return (
    <div className={className}>
      {!hideLabel && <p className="mb-2 text-sm font-medium text-ink">{label}</p>}
      <div
        role="radiogroup"
        aria-label={label}
        className="flex rounded-full border border-line bg-linen/70 p-1"
      >
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              title={o.title}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const idx = options.findIndex((x) => x.value === value);
                const next = options[(idx + (e.key === "ArrowRight" ? 1 : options.length - 1)) % options.length];
                onChange(next.value);
              }}
              tabIndex={active ? 0 : -1}
              className={cn(
                "flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-all",
                size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-3 text-sm",
                active ? "bg-white text-ink shadow-soft" : "text-ink-soft hover:text-ink",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Quantity stepper ---------- */

interface QuantityProps {
  value: number;
  min?: number;
  max: number;
  onChange: (v: number) => void;
  label?: string;
  size?: "sm" | "md";
}

export function QuantityStepper({ value, min = 1, max, onChange, label = "Quantity", size = "md" }: QuantityProps) {
  const id = useId();
  const name = label.charAt(0).toLowerCase() + label.slice(1);
  const btn = cn(
    "flex items-center justify-center rounded-full text-ink-soft transition hover:bg-linen hover:text-ink disabled:opacity-35",
    size === "sm" ? "h-8 w-8" : "h-10 w-10",
  );
  return (
    <div className="inline-flex items-center rounded-full border border-line bg-white p-0.5">
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${name}`}
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
          if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
        }}
        className={cn(
          "bg-transparent text-center font-medium tabular-nums text-ink outline-none",
          size === "sm" ? "w-8 text-sm" : "w-10",
        )}
      />
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${name}`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ---------- Text field ---------- */

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  hint?: ReactNode;
  suffix?: ReactNode;
}

export function Field({ label, error, hint, suffix, className, id: idProp, ...rest }: FieldProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div
        className={cn(
          "flex h-11 items-center rounded-xl border bg-white px-3.5 transition focus-within:ring-2",
          error
            ? "border-danger/60 focus-within:ring-danger/20"
            : "border-line focus-within:border-ink-muted focus-within:ring-brass/20",
        )}
      >
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-full w-full min-w-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-muted/70"
          {...rest}
        />
        {suffix && <span className="ml-2 shrink-0 text-sm text-ink-muted">{suffix}</span>}
      </div>
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
