/**
 * PLACEHOLDER pricing. Replace with real business pricing (or fetch it from
 * a backend). All price calculation reads from this object only.
 */
export interface PricingConfig {
  currency: string;
  locale: string;
  /** Fabric + hardware price per square foot */
  baseRatePerSqFt: number;
  /** Custom print price per square foot (only when an image is uploaded) */
  printRatePerSqFt: number;
  /** Small blinds are billed at least this many square feet */
  minimumBillableSqFt: number;
  /** Per-blind fixed fee for the cassette/headrail hardware */
  hardwareFee: number;
  /** Multiplier on the fabric line, keyed by sheer option id */
  sheerMultipliers: Record<string, number>;
  /** Extra multiplier on the fabric line for premium colours */
  premiumColorMultiplier: number;
  /** Flat surcharge per blind, keyed by mount type */
  mountSurcharge: Record<string, number>;
  shippingMethods: {
    id: string;
    name: string;
    description: string;
    price: number;
  }[];
  /** Orders at or above this subtotal ship free with the standard method */
  freeShippingThreshold: number;
}

export const PRICING_CONFIG: PricingConfig = {
  currency: "USD",
  locale: "en-US",
  baseRatePerSqFt: 9.5,
  printRatePerSqFt: 4.25,
  minimumBillableSqFt: 6,
  hardwareFee: 29,
  sheerMultipliers: { light: 1, soft: 1.05, dim: 1.12 },
  premiumColorMultiplier: 1.08,
  mountSurcharge: { inside: 0, outside: 6 },
  shippingMethods: [
    {
      id: "standard",
      name: "Standard",
      description: "Made to order, ships in 7–10 business days",
      price: 19,
    },
    {
      id: "expedited",
      name: "Expedited",
      description: "Priority production, ships in 3–5 business days",
      price: 49,
    },
  ],
  freeShippingThreshold: 300,
};
