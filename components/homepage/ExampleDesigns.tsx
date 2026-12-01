import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SAMPLE_DESIGNS } from "@/lib/config/samples";
import { SampleBlind } from "./SampleBlind";

export function ExampleDesigns() {
  return (
    <section id="examples" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">Inspiration</p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight text-ink sm:text-4xl">Designs our customers love</h2>
            <p className="mt-3 text-ink-soft">Start from one of these or upload your own picture.</p>
          </div>
          <Link href="/designer" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-brass">
            Open the studio <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_DESIGNS.map((s) => (
            <li key={s.id} className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
              <div className="flex aspect-[4/5] items-center justify-center bg-[#ECE6DC]">
                <SampleBlind sample={s} className="max-h-full w-full" />
              </div>
              <div className="flex flex-1 items-end justify-between gap-3 p-5">
                <div>
                  <h3 className="font-medium text-ink">{s.title}</h3>
                  <p className="mt-0.5 text-sm text-ink-muted">{s.caption}</p>
                </div>
                <Link
                  href={`/designer?sample=${s.id}`}
                  className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink hover:bg-ink hover:text-white"
                  aria-label={`Customize the ${s.title} design`}
                >
                  Customize
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
