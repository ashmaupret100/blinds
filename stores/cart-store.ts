"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ZEBRA_PRODUCT } from "@/lib/config/product-config";
import { computeCropRect } from "@/lib/blind-rendering/geometry";
import { persistStorage } from "@/lib/storage/persist-storage";
import { clamp, createId } from "@/lib/utils";
import type { CartItem } from "@/types/cart";
import type { DesignConfig } from "@/types/design";

/** Independent deep copy of a design for the cart (structured data only). */
function snapshot(design: DesignConfig): DesignConfig {
  const copy: DesignConfig = JSON.parse(JSON.stringify(design));
  delete copy.cartItemId;
  return copy;
}

function cropFor(design: DesignConfig) {
  if (!design.image) return null;
  return computeCropRect(
    design.image.width,
    design.image.height,
    design.dimensions.widthIn,
    design.dimensions.heightIn,
    design.transform,
  );
}

interface CartState {
  items: CartItem[];
  addItem: (design: DesignConfig) => string;
  updateItem: (id: string, design: DesignConfig) => void;
  setQuantity: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (design) => {
        const now = new Date().toISOString();
        const item: CartItem = {
          id: createId("cart"),
          design: snapshot(design),
          crop: cropFor(design),
          addedAt: now,
          updatedAt: now,
        };
        set((s) => ({ items: [...s.items, item] }));
        return item.id;
      },

      updateItem: (id, design) =>
        set((s) => ({
          items: s.items.map((it) =>
            it.id === id
              ? { ...it, design: snapshot(design), crop: cropFor(design), updatedAt: new Date().toISOString() }
              : it,
          ),
        })),

      setQuantity: (id, qty) =>
        set((s) => ({
          items: s.items.map((it) =>
            it.id === id
              ? {
                  ...it,
                  design: {
                    ...it.design,
                    quantity: clamp(Math.floor(qty) || 1, 1, ZEBRA_PRODUCT.maxQuantity),
                  },
                  updatedAt: new Date().toISOString(),
                }
              : it,
          ),
        })),

      removeItem: (id) => set((s) => ({ items: s.items.filter((it) => it.id !== id) })),

      clear: () => set({ items: [] }),
    }),
    {
      name: "zebra-studio:cart",
      version: 1,
      storage: persistStorage,
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    },
  ),
);
