import type { Metadata } from "next";
import { CheckoutView } from "@/components/checkout/CheckoutView";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-serif text-3xl tracking-tight text-ink sm:text-4xl">Checkout</h1>
      <CheckoutView />
    </div>
  );
}
