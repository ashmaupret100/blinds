import { NextResponse } from "next/server";

/**
 * Checkout endpoint placeholder.
 *
 * TODO (payment integration):
 *  1. Validate the payload and RECOMPUTE prices server-side (never trust client totals).
 *  2. Persist the order + uploaded original images.
 *  3. Create a Stripe Checkout Session (or other provider) and return { url }.
 *
 * Until then it responds 501 so the UI never claims an order was placed.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ code: "invalid_request", message: "Invalid JSON body." }, { status: 400 });
  }
  const lines = (body as { lines?: unknown[] })?.lines;
  if (!Array.isArray(lines) || lines.length === 0) {
    return NextResponse.json({ code: "invalid_request", message: "Your cart is empty." }, { status: 400 });
  }
  return NextResponse.json(
    {
      code: "payment_not_configured",
      message:
        "Online payment isn't connected yet, so no order has been placed and you have not been charged. Your cart has been kept.",
    },
    { status: 501 },
  );
}
