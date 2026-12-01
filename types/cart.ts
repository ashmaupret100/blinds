import type { CropRect, DesignConfig } from "./design";

export interface PriceLine {
  label: string;
  amount: number;
}

export interface PriceBreakdown {
  squareFeet: number;
  billableSquareFeet: number;
  lines: PriceLine[];
  /** Price of a single blind */
  unitPrice: number;
  quantity: number;
  /** unitPrice * quantity */
  subtotal: number;
}

export interface CartItem {
  id: string;
  /** Independent snapshot of the design — never shared with another item */
  design: DesignConfig;
  /** Crop on the original image for production, computed when added */
  crop: CropRect | null;
  addedAt: string;
  updatedAt: string;
}

export interface CartTotals {
  itemCount: number;
  blindCount: number;
  subtotal: number;
  shipping: number | null;
  estimatedTax: number | null;
  total: number;
}
