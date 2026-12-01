"use client";

import { ChevronDown, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/common/Button";
import { QuantityStepper } from "@/components/common/Controls";
import { useToast } from "@/components/common/Toast";
import { ZEBRA_PRODUCT } from "@/lib/config/product-config";
import { calculateDesignPrice, formatPrice } from "@/lib/pricing";
import { useCartStore } from "@/stores/cart-store";
import { useDesignStore } from "@/stores/design-store";
import type { DesignConfig } from "@/types/design";

/** Shared add/update-to-cart logic for the panel and the mobile bar. */
export function useCartActions(design: DesignConfig) {
  const toast = useToast();
  const cartItem = useCartStore((s) => s.items.find((it) => it.id === design.cartItemId));
  const linked = !!cartItem;
  const inSync = linked && JSON.stringify({ ...design, cartItemId: undefined, updatedAt: 0, createdAt: 0 }) ===
    JSON.stringify({ ...cartItem.design, cartItemId: undefined, updatedAt: 0, createdAt: 0 });

  const addNew = () => {
    if (!design.image) return;
    const id = useCartStore.getState().addItem(design);
    useDesignStore.getState().linkCartItem(design.id, id);
    toast(`“${design.name}” added to your cart`);
  };
  const update = () => {
    if (!design.image || !cartItem) return;
    useCartStore.getState().updateItem(cartItem.id, design);
    toast("Cart item updated");
  };
  return { linked, inSync, addNew, update, canAdd: !!design.image };
}

export function StudioActions({ design }: { design: DesignConfig }) {
  const setQuantity = useDesignStore((s) => s.setQuantity);
  const cartCount = useCartStore((s) => s.items.length);
  const price = calculateDesignPrice(design);
  const [showBreakdown, setShowBreakdown] = useState(false);
  const { linked, inSync, addNew, update, canAdd } = useCartActions(design);

  return (
    <div className="rounded-3xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">Price per blind</p>
          <p className="mt-1 font-serif text-3xl tabular-nums text-ink">{formatPrice(price.unitPrice)}</p>
        </div>
        <QuantityStepper
          value={design.quantity}
          max={ZEBRA_PRODUCT.maxQuantity}
          onChange={(q) => setQuantity(design.id, q)}
        />
      </div>

      <button
        type="button"
        onClick={() => setShowBreakdown((s) => !s)}
        aria-expanded={showBreakdown}
        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-ink"
      >
        Price breakdown
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showBreakdown ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {showBreakdown && (
        <dl className="mt-2 space-y-1.5 rounded-xl bg-cream p-3 text-sm">
          {price.lines.map((l) => (
            <div key={l.label} className="flex justify-between gap-3">
              <dt className="text-ink-soft">{l.label}</dt>
              <dd className="tabular-nums text-ink">{formatPrice(l.amount)}</dd>
            </div>
          ))}
          <p className="pt-1 text-[11px] text-ink-muted">
            Actual area {price.squareFeet} sq ft. Small blinds are priced from a {price.billableSquareFeet} sq ft minimum.
          </p>
        </dl>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
        <span className="text-ink-soft">
          Subtotal ({price.quantity} blind{price.quantity > 1 ? "s" : ""})
        </span>
        <span className="font-semibold tabular-nums text-ink">{formatPrice(price.subtotal)}</span>
      </div>

      <div className="mt-4 space-y-2">
        {linked ? (
          <>
            <Button size="lg" className="w-full" onClick={update} disabled={inSync}>
              {inSync ? "Saved in cart" : "Update cart item"}
            </Button>
            <Button size="md" variant="secondary" className="w-full" onClick={addNew}>
              Add as a new item
            </Button>
          </>
        ) : (
          <Button size="lg" className="w-full" onClick={addNew} disabled={!canAdd}>
            <ShoppingBag className="h-4 w-4" aria-hidden /> Add to cart
          </Button>
        )}
        {!canAdd && <p className="text-center text-xs text-ink-muted">Upload a picture to add this design to your cart.</p>}
        {cartCount > 0 && (
          <Link href="/cart" className="block pt-1 text-center text-sm font-medium text-ink underline-offset-4 hover:underline">
            View cart ({cartCount})
          </Link>
        )}
      </div>
    </div>
  );
}

/** Compact sticky bar for phones. */
export function MobileActionBar({ design }: { design: DesignConfig }) {
  const price = calculateDesignPrice(design);
  const { linked, inSync, addNew, update, canAdd } = useCartActions(design);
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-xs text-ink-muted">
            {design.name} · {design.quantity} × {formatPrice(price.unitPrice)}
          </p>
          <p className="font-semibold tabular-nums text-ink">{formatPrice(price.subtotal)}</p>
        </div>
        {linked ? (
          <Button onClick={update} disabled={inSync}>
            {inSync ? "Saved in cart" : "Update cart"}
          </Button>
        ) : (
          <Button onClick={addNew} disabled={!canAdd}>
            <ShoppingBag className="h-4 w-4" aria-hidden /> Add to cart
          </Button>
        )}
      </div>
    </div>
  );
}
