import { Eye, ImageUp, Leaf, Ruler, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Sun, Wrench } from "lucide-react";
import { ButtonLink } from "@/components/common/Button";

function SectionHeading({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brass">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-3xl tracking-tight text-ink sm:text-4xl">{title}</h2>
      {intro && <p className="mt-4 text-base leading-relaxed text-ink-soft">{intro}</p>}
    </div>
  );
}

const STEPS = [
  { icon: ImageUp, title: "Upload Your Picture", text: "Drop in a JPG, PNG or WEBP — photos, artwork or patterns." },
  { icon: Ruler, title: "Customize Your Blinds", text: "Enter your exact width and height, then choose fabric and mount." },
  { icon: Eye, title: "Preview Your Design", text: "Zoom, crop and position your image on a realistic live preview." },
  { icon: ShoppingBag, title: "Add to Cart", text: "Save as many designs as you need — each one made to order." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-line bg-white/60 py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="How it works" title="From photo to window in four steps" />
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-3xl border border-line bg-cream p-6">
              <span className="absolute right-6 top-6 font-serif text-3xl text-sand">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-accent shadow-soft">
                <s.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
              </span>
              <h3 className="mt-5 text-lg font-medium text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const BENEFITS = [
  { icon: Sun, title: "Light, your way", text: "Alternating sheer and opaque bands shift from soft daylight to privacy with one pull." },
  { icon: Sparkles, title: "Vivid, lasting print", text: "Your picture is printed directly onto the opaque fabric bands for crisp, fade-resistant colour." },
  { icon: Ruler, title: "Made to measure", text: "Ordered to the eighth of an inch for inside or outside mount windows." },
  { icon: SlidersHorizontal, title: "Total creative control", text: "Crop, zoom and reposition until every detail lands exactly where you want it." },
  { icon: Wrench, title: "Easy to install", text: "Arrives with a cassette headrail, brackets and simple step-by-step instructions." },
  { icon: Leaf, title: "Thoughtful materials", text: "Soft-touch woven polyester fabric that's easy to wipe clean." },
];

export function Benefits() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Why zebra blinds"
          title="Beautiful by day, private by night"
          intro="A dual-layer roller design that brings together the softness of a sheer and the privacy of a shade — now with your own image."
        />
        <div className="mt-14 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="flex gap-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linen text-brass">
                <b.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
              </span>
              <div>
                <h3 className="font-medium text-ink">{b.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{b.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: "What kind of images work best?",
    a: "High-resolution photos or artwork work best — ideally at least 3000px on the long side for large windows. The studio shows a print-quality indicator for your chosen size so you know before you order.",
  },
  {
    q: "How do I measure my window?",
    a: "For an inside mount, measure the inside width of the frame at the top, middle and bottom and use the narrowest. For an outside mount, measure the area you want covered and add about 2–3\" on each side.",
  },
  {
    q: "Will the printed blind look exactly like the preview?",
    a: "The preview is a realistic visual guide, not an exact proof. Printed colours can vary slightly with fabric texture and screen calibration. We keep your original image file and exact crop settings for production.",
  },
  {
    q: "Can I order several different designs?",
    a: "Yes. Create as many designs as you need in the studio — each one keeps its own image, size, settings, quantity and price — and add them to your cart individually.",
  },
  {
    q: "What's the difference between the sheer options?",
    a: "Light Filtering has the most open sheer bands, Soft Diffusion balances privacy with daylight, and Room Dimming uses denser sheers for extra privacy.",
  },
  {
    q: "Is my photo kept private?",
    a: "While you design, your images stay in your own browser. They are only uploaded when you place an order so they can be printed.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 border-t border-line bg-white/60 py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <div className="mt-12 divide-y divide-line rounded-3xl border border-line bg-cream">
          {FAQS.map((f) => (
            <details key={f.q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium text-ink">
                {f.q}
                <span className="relative h-4 w-4 shrink-0 text-ink-muted" aria-hidden>
                  <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
                  <span className="absolute left-1/2 top-0 h-4 w-px bg-current transition-transform group-open:rotate-90 group-open:opacity-0" />
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaBand() {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-[32px] bg-accent px-8 py-12 text-white sm:px-12 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl tracking-tight sm:text-4xl">Ready to see your picture in the light?</h2>
            <p className="mt-3 text-white/75">It takes about two minutes to design your first blind. No account needed.</p>
          </div>
          <div className="flex items-center gap-3">
            <ButtonLink href="/designer" size="lg" variant="secondary" className="border-transparent">
              Start designing
            </ButtonLink>
            <span className="hidden items-center gap-1.5 text-sm text-white/70 sm:flex">
              <ShieldCheck className="h-4 w-4" aria-hidden /> Free design saves
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
