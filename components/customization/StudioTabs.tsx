"use client";

import { useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StudioTab<T extends string> {
  id: T;
  label: string;
  icon: ReactNode;
  badge?: ReactNode;
}

/** Accessible tab list (WAI-ARIA tabs pattern with arrow-key navigation). */
export function StudioTabs<T extends string>({
  tabs,
  value,
  onChange,
  children,
}: {
  tabs: StudioTab<T>[];
  value: T;
  onChange: (v: T) => void;
  children: ReactNode;
}) {
  const base = useId();
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const move = (dir: number) => {
    const idx = tabs.findIndex((t) => t.id === value);
    const next = tabs[(idx + dir + tabs.length) % tabs.length];
    onChange(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="Customization steps"
        className="grid grid-cols-4 gap-1 rounded-2xl border border-line bg-linen/70 p-1"
      >
        {tabs.map((t) => {
          const active = t.id === value;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[t.id] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${t.id}`}
              aria-selected={active}
              aria-controls={`${base}-panel`}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(t.id)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  move(1);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  move(-1);
                }
              }}
              className={cn(
                "relative flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-xs font-medium transition sm:flex-row sm:justify-center sm:gap-1.5 sm:text-sm",
                active ? "bg-white text-ink shadow-soft" : "text-ink-soft hover:text-ink",
              )}
            >
              <span aria-hidden>{t.icon}</span>
              {t.label}
              {t.badge}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${base}-panel`}
        aria-labelledby={`${base}-tab-${value}`}
        className="animate-fade-up pt-6"
        key={value}
      >
        {children}
      </div>
    </div>
  );
}
