import { calculateCartTotals, calculateDesignPrice } from "@/lib/pricing";
import type { CartItem } from "@/types/cart";
import type { CheckoutInput } from "@/lib/validation/checkout";

/**
 * The order payload sent to the server. It holds everything production needs:
 * dimensions, options, the original image reference and the exact crop.
 * NOTE: image binaries currently live in the browser (IndexedDB). A real
 * integration must upload `imageId` originals (e.g. to object storage) before
 * or during checkout session creation.
 */
export interface OrderDraft {
  customer: Pick<CheckoutInput, "email" | "phone">;
  shippingAddress: CheckoutInput["shipping"];
  billingAddress: CheckoutInput["billing"];
  shippingMethodId: string;
  lines: {
    cartItemId: string;
    productType: string;
    name: string;
    widthIn: number;
    heightIn: number;
    options: CartItem["design"]["options"];
    quantity: number;
    unitPrice: number;
    image: { imageId: string; fileName: string; width: number; height: number } | null;
    crop: CartItem["crop"];
  }[];
  /** Client-side estimate; the server must recompute prices. */
  clientTotals: ReturnType<typeof calculateCartTotals>;
}

export function buildOrderDraft(items: CartItem[], input: CheckoutInput): OrderDraft {
  return {
    customer: { email: input.email.trim(), phone: input.phone.trim() },
    shippingAddress: input.shipping,
    billingAddress: input.billingSameAsShipping ? input.shipping : input.billing,
    shippingMethodId: input.shippingMethodId,
    lines: items.map((it) => ({
      cartItemId: it.id,
      productType: it.design.productType,
      name: it.design.name,
      widthIn: it.design.dimensions.widthIn,
      heightIn: it.design.dimensions.heightIn,
      options: it.design.options,
      quantity: it.design.quantity,
      unitPrice: calculateDesignPrice(it.design).unitPrice,
      image: it.design.image
        ? {
            imageId: it.design.image.id,
            fileName: it.design.image.fileName,
            width: it.design.image.width,
            height: it.design.image.height,
          }
        : null,
      crop: it.crop,
    })),
    clientTotals: calculateCartTotals(items, input.shippingMethodId),
  };
}
