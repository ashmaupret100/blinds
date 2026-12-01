import type { CartItem, CartTotals, PriceBreakdown, PriceLine } from "@/types/cart";
import type { DesignConfig } from "@/types/design";
import { getFabricColor } from "@/lib/config/product-config";
import { PRICING_CONFIG, type PricingConfig } from "./pricing-config";

const round2 = (n: number) => Math.round(n * 100) / 100;

export function squareFeet(widthIn: number, heightIn: number): number {
  return (widthIn * heightIn) / 144;
}

/** Pure price calculation for one design configuration. */
export function calculateDesignPrice(
  design: Pick<DesignConfig, "dimensions" | "options" | "quantity" | "image">,
  config: PricingConfig = PRICING_CONFIG,
): PriceBreakdown {
  const { widthIn, heightIn } = design.dimensions;
  const sqft = squareFeet(widthIn, heightIn);
  const billable = Math.max(sqft, config.minimumBillableSqFt);

  const sheerMult = config.sheerMultipliers[design.options.sheerOptionId] ?? 1;
  const colorMult = getFabricColor(design.options.fabricColorId).premium
    ? config.premiumColorMultiplier
    : 1;

  const lines: PriceLine[] = [
    {
      label: `Zebra fabric (${billable.toFixed(1)} sq ft)`,
      amount: round2(billable * config.baseRatePerSqFt * sheerMult * colorMult),
    },
  ];
  if (design.image) {
    lines.push({
      label: "Custom photo print",
      amount: round2(billable * config.printRatePerSqFt),
    });
  }
  lines.push({ label: "Cassette & hardware", amount: config.hardwareFee });
  const mount = config.mountSurcharge[design.options.mountType] ?? 0;
  if (mount > 0) lines.push({ label: "Outside mount brackets", amount: mount });

  const unitPrice = round2(lines.reduce((sum, l) => sum + l.amount, 0));
  const quantity = Math.max(1, Math.floor(design.quantity || 1));

  return {
    squareFeet: round2(sqft),
    billableSquareFeet: round2(billable),
    lines,
    unitPrice,
    quantity,
    subtotal: round2(unitPrice * quantity),
  };
}

export function calculateShipping(
  subtotal: number,
  methodId: string | null,
  config: PricingConfig = PRICING_CONFIG,
): number | null {
  if (!methodId) return null;
  const method = config.shippingMethods.find((m) => m.id === methodId);
  if (!method) return null;
  if (method.id === "standard" && subtotal >= config.freeShippingThreshold) return 0;
  return method.price;
}

export function calculateCartTotals(
  items: CartItem[],
  shippingMethodId: string | null = null,
  config: PricingConfig = PRICING_CONFIG,
): CartTotals {
  let subtotal = 0;
  let blindCount = 0;
  for (const item of items) {
    const p = calculateDesignPrice(item.design, config);
    subtotal += p.subtotal;
    blindCount += p.quantity;
  }
  subtotal = round2(subtotal);
  const shipping = items.length ? calculateShipping(subtotal, shippingMethodId, config) : 0;
  return {
    itemCount: items.length,
    blindCount,
    subtotal,
    shipping,
    // Tax depends on the destination and must come from a tax provider.
    estimatedTax: null,
    total: round2(subtotal + (shipping ?? 0)),
  };
}

export function formatPrice(amount: number, config: PricingConfig = PRICING_CONFIG) {
  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.currency,
  }).format(amount);
}
