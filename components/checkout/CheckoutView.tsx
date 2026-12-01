"use client";

import { CreditCard, Info, Lock } from "lucide-react";
import { useState } from "react";
import { DesignThumbnail } from "@/components/blind-visualizer/DesignPreview";
import { Button, ButtonLink } from "@/components/common/Button";
import { Field } from "@/components/common/Controls";
import { buildOrderDraft } from "@/lib/checkout/order";
import { createCheckoutSession } from "@/lib/checkout/payment-provider";
import { calculateCartTotals, calculateDesignPrice, calculateShipping, formatPrice, PRICING_CONFIG } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import {
  emptyAddress,
  validateCheckout,
  type AddressInput,
  type CheckoutErrors,
  type CheckoutInput,
} from "@/lib/validation/checkout";
import { useCartStore } from "@/stores/cart-store";
import { useStoresHydrated } from "@/stores/hydration";

const US_STATES =
  "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

function Section({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <h2 className="flex items-center gap-3 font-medium text-ink">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-linen text-xs font-semibold text-ink-soft">{step}</span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function AddressFields({
  prefix,
  value,
  onChange,
  errors,
}: {
  prefix: "shipping" | "billing";
  value: AddressInput;
  onChange: (v: AddressInput) => void;
  errors: CheckoutErrors;
}) {
  const set = (k: keyof AddressInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...value, [k]: e.target.value });
  const ac = (s: string) => `${prefix} ${s}`;
  return (
    <div className="grid gap-4 sm:grid-cols-6">
      <Field className="sm:col-span-6" label="Full name" autoComplete={ac("name")} value={value.fullName} onChange={set("fullName")} error={errors[`${prefix}.fullName`]} />
      <Field className="sm:col-span-6" label="Street address" autoComplete={ac("address-line1")} value={value.line1} onChange={set("line1")} error={errors[`${prefix}.line1`]} />
      <Field className="sm:col-span-6" label="Apartment, suite, etc. (optional)" autoComplete={ac("address-line2")} value={value.line2} onChange={set("line2")} />
      <Field className="sm:col-span-3" label="City" autoComplete={ac("address-level2")} value={value.city} onChange={set("city")} error={errors[`${prefix}.city`]} />
      <div className="sm:col-span-1">
        <label htmlFor={`${prefix}-state`} className="mb-1.5 block text-sm font-medium text-ink">
          State
        </label>
        <select
          id={`${prefix}-state`}
          autoComplete={ac("address-level1")}
          value={value.state}
          onChange={set("state")}
          aria-invalid={errors[`${prefix}.state`] ? true : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-white px-2.5 text-[15px] text-ink outline-none focus:ring-2 focus:ring-brass/20",
            errors[`${prefix}.state`] ? "border-danger/60" : "border-line",
          )}
        >
          <option value="">—</option>
          {US_STATES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {errors[`${prefix}.state`] && <p className="mt-1.5 text-xs text-danger">Required</p>}
      </div>
      <Field className="sm:col-span-2" label="ZIP code" inputMode="numeric" autoComplete={ac("postal-code")} value={value.postalCode} onChange={set("postalCode")} error={errors[`${prefix}.postalCode`]} />
    </div>
  );
}

export function CheckoutView() {
  const hydrated = useStoresHydrated();
  const items = useCartStore((s) => s.items);
  const [form, setForm] = useState<CheckoutInput>({
    email: "",
    phone: "",
    shipping: emptyAddress(),
    billingSameAsShipping: true,
    billing: emptyAddress(),
    shippingMethodId: "standard",
  });
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ kind: "info" | "error"; text: string } | null>(null);

  if (!hydrated) return <div className="h-96 animate-pulse rounded-3xl bg-sand/50" aria-busy="true" aria-label="Loading checkout" />;

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-16 text-center">
        <h2 className="font-serif text-2xl text-ink">Nothing to check out yet</h2>
        <p className="mt-2 text-sm text-ink-soft">Your cart is empty.</p>
        <ButtonLink href="/designer" className="mt-6">
          Design your blinds
        </ButtonLink>
      </div>
    );
  }

  const totals = calculateCartTotals(items, form.shippingMethodId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    const errs = validateCheckout(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setNotice({ kind: "error", text: "Please check the highlighted fields." });
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setSubmitting(true);
    const result = await createCheckoutSession(buildOrderDraft(items, form));
    setSubmitting(false);
    if (result.status === "redirect") window.location.assign(result.url);
    else setNotice({ kind: result.status === "not_configured" ? "info" : "error", text: result.message });
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 space-y-5">
        <Section step={1} title="Contact information">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} hint="For your order confirmation and updates." />
            <Field label="Phone (optional)" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} />
          </div>
        </Section>

        <Section step={2} title="Shipping address">
          <AddressFields prefix="shipping" value={form.shipping} onChange={(v) => setForm({ ...form, shipping: v })} errors={errors} />
        </Section>

        <Section step={3} title="Billing address">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.billingSameAsShipping}
              onChange={(e) => setForm({ ...form, billingSameAsShipping: e.target.checked })}
              className="h-4 w-4 accent-[var(--color-accent)]"
            />
            Same as shipping address
          </label>
          {!form.billingSameAsShipping && (
            <div className="mt-5">
              <AddressFields prefix="billing" value={form.billing} onChange={(v) => setForm({ ...form, billing: v })} errors={errors} />
            </div>
          )}
        </Section>

        <Section step={4} title="Shipping method">
          <div className="space-y-2" role="radiogroup" aria-label="Shipping method">
            {PRICING_CONFIG.shippingMethods.map((m) => {
              const active = form.shippingMethodId === m.id;
              const cost = calculateShipping(totals.subtotal, m.id);
              return (
                <label
                  key={m.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 transition",
                    active ? "border-ink bg-cream" : "border-line hover:border-ink-muted/50",
                  )}
                >
                  <input
                    type="radio"
                    name="shipping-method"
                    value={m.id}
                    checked={active}
                    onChange={() => setForm({ ...form, shippingMethodId: m.id })}
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  <span className="flex-1">
                    <span className="block text-sm font-medium text-ink">{m.name}</span>
                    <span className="block text-xs text-ink-muted">{m.description}</span>
                  </span>
                  <span className="text-sm tabular-nums text-ink">{cost === 0 ? "Free" : formatPrice(cost ?? m.price)}</span>
                </label>
              );
            })}
          </div>
        </Section>

        <Section step={5} title="Payment">
          <div className="flex items-start gap-3 rounded-2xl border border-dashed border-line bg-cream px-4 py-4 text-sm text-ink-soft">
            <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-ink-muted" aria-hidden />
            <div>
              <p className="font-medium text-ink">Secure payment coming soon</p>
              <p className="mt-1">
                Card payment will open on a secure payment page (e.g. Stripe) after you continue. Online payment
                isn&apos;t connected yet, so no order can be placed and you won&apos;t be charged.
              </p>
            </div>
          </div>
        </Section>
      </div>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
          <h2 className="font-serif text-xl text-ink">Order summary</h2>
          <ul className="mt-4 divide-y divide-line">
            {items.map((it) => {
              const p = calculateDesignPrice(it.design);
              return (
                <li key={it.id} className="flex gap-3 py-3">
                  <div className="relative shrink-0">
                    <DesignThumbnail design={it.design} className="h-16 w-14 rounded-lg" />
                    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1 text-[11px] font-semibold text-white">
                      {p.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium text-ink">{it.design.name}</p>
                    <p className="text-xs tabular-nums text-ink-muted">
                      {it.design.dimensions.widthIn}&quot; × {it.design.dimensions.heightIn}&quot; · {formatPrice(p.unitPrice)} each
                    </p>
                  </div>
                  <p className="text-sm tabular-nums text-ink">{formatPrice(p.subtotal)}</p>
                </li>
              );
            })}
          </ul>
          <dl className="mt-2 space-y-2.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Shipping</dt>
              <dd className="tabular-nums">{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping ?? 0)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Tax</dt>
              <dd className="text-ink-muted">Calculated by payment provider</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base">
              <dt className="font-medium">Total</dt>
              <dd className="font-semibold tabular-nums">{formatPrice(totals.total)}</dd>
            </div>
          </dl>

          {notice && (
            <div
              role={notice.kind === "error" ? "alert" : "status"}
              className={cn(
                "mt-4 flex gap-2.5 rounded-xl px-3.5 py-3 text-sm",
                notice.kind === "error" ? "bg-danger/5 text-danger" : "bg-linen text-ink",
              )}
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p>{notice.text}</p>
            </div>
          )}

          <Button type="submit" size="lg" className="mt-5 w-full" loading={submitting}>
            {!submitting && <Lock className="h-4 w-4" aria-hidden />} Continue to payment
          </Button>
          <ButtonLink href="/cart" variant="ghost" className="mt-2 w-full">
            Back to cart
          </ButtonLink>
        </div>
      </aside>
    </form>
  );
}
