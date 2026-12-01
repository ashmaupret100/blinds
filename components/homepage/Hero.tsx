"use client";

import { Check, Sun, SunDim } from "lucide-react";
import { useState } from "react";
import { ButtonLink } from "@/components/common/Button";
import { Segmented } from "@/components/common/Controls";
import { SAMPLE_DESIGNS } from "@/lib/config/samples";
import { SampleBlind } from "./SampleBlind";

export function Hero() {
  const [mode, setMode] = useState<"closed" | "open">("closed");
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 md:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pb-24">
        <div className="animate-fade-up max-w-xl">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-brass" /> Made-to-measure · Printed to order
          </p>
          <h1 className="font-serif text-[2.6rem] leading-[1.05] tracking-tight text-ink sm:text-6xl">
            Your Picture. Your Style. <span className="italic text-brass">Your Custom Blinds.</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-ink-soft">
            Upload a family photo, a favourite landscape or your own artwork and see it printed
            across premium zebra blinds — sized to your exact window, previewed live before you order.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/designer" size="lg">
              Design Your Blinds
            </ButtonLink>
            <ButtonLink href="/#examples" size="lg" variant="secondary">
              Explore Designs
            </ButtonLink>
          </div>
          <ul className="mt-8 grid gap-2.5 text-sm text-ink-soft sm:grid-cols-2">
            {["Any width from 12\" to 96\"", "Live, true-to-size preview", "Light-filtering sheer bands", "Multiple designs per order"].map(
              (t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success" aria-hidden /> {t}
                </li>
              ),
            )}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -inset-6 -z-10 rounded-[48px] bg-gradient-to-br from-sand/70 to-transparent blur-2xl" aria-hidden />
          <div className="overflow-hidden rounded-[28px] border border-white/70 shadow-lift">
            <SampleBlind sample={SAMPLE_DESIGNS[0]} alignment={mode === "closed" ? 0.05 : 1} />
          </div>
          <div className="absolute bottom-4 left-1/2 w-[240px] -translate-x-1/2 rounded-full bg-white/80 shadow-soft backdrop-blur">
            <Segmented
              label="Blind position"
              hideLabel
              size="sm"
              value={mode}
              onChange={setMode}
              options={[
                { value: "closed", label: <><SunDim className="h-3.5 w-3.5" aria-hidden /> Privacy</> },
                { value: "open", label: <><Sun className="h-3.5 w-3.5" aria-hidden /> View</> },
              ]}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
