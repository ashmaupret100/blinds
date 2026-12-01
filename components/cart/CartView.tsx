"use client";

import { ArrowRight, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DesignThumbnail } from "@/components/blind-visualizer/DesignPreview";
import { ButtonLink } from "@/components/common/Button";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { QuantityStepper } from "@/components/common/Controls";
import { useToast } from "@/components/common/Toast";
import { getFabricColor, getSheerOption, ZEBRA_PRODUCT } from "@/lib/config/product-config";
import { calculateCartTotals, calculateDesignPrice, formatPrice, PRICING_CONFIG } from "@/lib/pricing";
import { collectImage } from "@/lib/storage/image-gc";
import { useCartStore } from "@/stores/cart-store";
import { useDesignStore } from "@/stores/design-store";
import { useStoresHydrated } from "@/stores/hydration";
import type { CartItem } from "@/types/cart";

export function CartView() {
  const hydrated = useStoresHydrated();
  const items = useCartStore((s) => s.items);
  const toast = useToast();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  if (!hydrated) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading cart">
        {[0, 1].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-3xl bg-sand/50" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-line bg-white px-6 py-16 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-linen text-accent">
          <ShoppingBag className="h-6 w-6" aria-hidden />
        </span>
        <h2 className="mt-5 font-serif text-2xl text-ink">Your cart is empty</h2>
        <p className="mt-2 max-w-sm text-sm text-ink-soft">
          Design a blind with your own picture and it will appear here.
        </p>
        <ButtonLink href="/designer" size="lg" className="mt-6">
          Design your blinds
        </ButtonLink>
      </div>
    );
  }

  const totals = calculateCartTotals(items, "standard");

  const remove = async (id: string) => {
    const item = useCartStore.getState().items.find((it) => it.id === id);
    useCartStore.getState().removeItem(id);
    // Unlink any studio design pointing at this item.
    for (const d of useDesignStore.getState().designs) {
      if (d.cartItemId === id) useDesignStore.getState().linkCartItem(d.id, undefined);
    }
    setConfirmId(null);
    await collectImage(item?.design.image?.id);
    toast("Removed from cart", "info");
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <ul className="min-w-0 space-y-4" aria-label="Cart items">
        {items.map((it) => (
          <CartRow key={it.id} item={it} onRemove={() => setConfirmId(it.id)} />
        ))}
        <li>
          <Link href="/designer" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-brass">
            + Design another blind
          </Link>
        </li>
      </ul>

      <aside className="lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-3xl border border-line bg-white p-6 shadow-soft">
          <h2 className="font-serif text-xl text-ink">Order summary</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">
                Subtotal ({totals.blindCount} blind{totals.blindCount === 1 ? "" : "s"})
              </dt>
              <dd className="tabular-nums text-ink">{formatPrice(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Standard shipping</dt>
              <dd className="tabular-nums text-ink">{totals.shipping === 0 ? "Free" : formatPrice(totals.shipping ?? 0)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink-soft">Tax</dt>
              <dd className="text-ink-muted">Calculated at checkout</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base">
              <dt className="font-medium text-ink">Estimated total</dt>
              <dd className="font-semibold tabular-nums text-ink">{formatPrice(totals.total)}</dd>
            </div>
          </dl>
          {totals.subtotal < PRICING_CONFIG.freeShippingThreshold && (
            <p className="mt-4 rounded-xl bg-linen px-3 py-2 text-xs text-ink-soft">
              Add {formatPrice(PRICING_CONFIG.freeShippingThreshold - totals.subtotal)} more for free standard shipping.
            </p>
          )}
          <ButtonLink href="/checkout" size="lg" className="mt-5 w-full">
            Checkout <ArrowRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      </aside>

      <ConfirmDialog
        open={!!confirmId}
        title="Remove this blind?"
        description="It will be removed from your cart. Any copy in the design studio is kept."
        confirmLabel="Remove"
        destructive
        onCancel={() => setConfirmId(null)}
        onConfirm={() => confirmId && remove(confirmId)}
      />
    </div>
  );
}

function CartRow({ item, onRemove }: { item: CartItem; onRemove: () => void }) {
  const setQuantity = useCartStore((s) => s.setQuantity);
  const d = item.design;
  const price = calculateDesignPrice(d);
  const mount = ZEBRA_PRODUCT.mountTypes.find((m) => m.id === d.options.mountType)?.name;

  return (
    <li className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-4 shadow-soft sm:flex-row sm:p-5">
      <DesignThumbnail design={d} className="h-44 w-full shrink-0 rounded-2xl sm:h-36 sm:w-32" />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate font-medium text-ink">{d.name}</h3>
            <p className="mt-0.5 text-sm tabular-nums text-ink-soft">
              {d.dimensions.widthIn}&quot; W × {d.dimensions.heightIn}&quot; H
            </p>
          </div>
          <p className="shrink-0 font-semibold tabular-nums text-ink">{formatPrice(price.subtotal)}</p>
        </div>
        <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
          <li>{getFabricColor(d.options.fabricColorId).name}</li>
          <li>{getSheerOption(d.options.sheerOptionId).name}</li>
          <li>{mount}</li>
          <li>{d.options.controlSide === "left" ? "Left" : "Right"} chain</li>
          {d.image && <li className="max-w-48 truncate">Photo: {d.image.fileName}</li>}
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
          <div className="flex items-center gap-3">
            <QuantityStepper
              size="sm"
              value={d.quantity}
              max={ZEBRA_PRODUCT.maxQuantity}
              onChange={(q) => setQuantity(item.id, q)}
              label={`Quantity for ${d.name}`}
            />
            <span className="text-xs tabular-nums text-ink-muted">{formatPrice(price.unitPrice)} each</span>
          </div>
          <div className="flex gap-1">
            <Link
              href={`/designer?edit=${item.id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-ink-soft transition hover:bg-linen hover:text-ink"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
            </Link>
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-danger transition hover:bg-danger/5"
              aria-label={`Remove ${d.name} from cart`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}
