import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = { title: "Your Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-serif text-3xl tracking-tight text-ink sm:text-4xl">Your cart</h1>
      <CartView />
    </div>
  );
}
