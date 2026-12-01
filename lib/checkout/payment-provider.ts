import type { OrderDraft } from "./order";

export type CheckoutSessionResult =
  | { status: "redirect"; url: string }
  | { status: "not_configured"; message: string }
  | { status: "error"; message: string };

/**
 * Starts payment for an order. Today this calls the /api/checkout stub,
 * which reports that no payment provider is configured. To integrate Stripe:
 * create a Checkout Session in app/api/checkout/route.ts and return its URL.
 */
export async function createCheckoutSession(order: OrderDraft): Promise<CheckoutSessionResult> {
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string; message?: string; code?: string };
    if (res.ok && data.url) return { status: "redirect", url: data.url };
    if (data.code === "payment_not_configured") {
      return { status: "not_configured", message: data.message ?? "Payments are not configured yet." };
    }
    return { status: "error", message: data.message ?? "Checkout failed. Please try again." };
  } catch {
    return { status: "error", message: "We couldn't reach the server. Check your connection and try again." };
  }
}
