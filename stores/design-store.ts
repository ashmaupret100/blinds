"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MAX_DESIGNS } from "@/lib/config/product-config";
import { DEFAULT_TRANSFORM, clampTransform } from "@/lib/blind-rendering/geometry";
import { persistStorage } from "@/lib/storage/persist-storage";
import { createId } from "@/lib/utils";
import type {
  BlindDimensions,
  BlindOptions,
  DesignConfig,
  ImageTransform,
  UploadedImage,
} from "@/types/design";

export const DEFAULT_OPTIONS: BlindOptions = {
  fabricColorId: "ivory",
  sheerOptionId: "light",
  mountType: "inside",
  controlSide: "right",
};

export function createDefaultDesign(name: string, partial: Partial<DesignConfig> = {}): DesignConfig {
  const now = new Date().toISOString();
  return {
    id: createId("dsn"),
    productType: "zebra",
    name,
    image: null,
    dimensions: { widthIn: 36, heightIn: 48 },
    transform: { ...DEFAULT_TRANSFORM },
    options: { ...DEFAULT_OPTIONS },
    quantity: 1,
    ...partial,
    createdAt: now,
    updatedAt: now,
  };
}

function nextName(designs: DesignConfig[]) {
  let n = designs.length + 1;
  const names = new Set(designs.map((d) => d.name));
  while (names.has(`Design ${n}`)) n++;
  return `Design ${n}`;
}

interface DesignState {
  designs: DesignConfig[];
  activeId: string | null;
  createDesign: (partial?: Partial<DesignConfig>) => string | null;
  duplicateDesign: (id: string) => string | null;
  deleteDesign: (id: string) => void;
  setActive: (id: string) => void;
  rename: (id: string, name: string) => void;
  setImage: (id: string, image: UploadedImage | null) => void;
  setDimensions: (id: string, dims: Partial<BlindDimensions>) => void;
  setTransform: (id: string, t: Partial<ImageTransform>) => void;
  setOptions: (id: string, opts: Partial<BlindOptions>) => void;
  setQuantity: (id: string, qty: number) => void;
  linkCartItem: (id: string, cartItemId: string | undefined) => void;
  /** Replace a design wholesale (used when loading a cart item for editing) */
  upsertDesign: (design: DesignConfig) => void;
}

export const useDesignStore = create<DesignState>()(
  persist(
    (set, get) => {
      const patch = (id: string, fn: (d: DesignConfig) => Partial<DesignConfig>) =>
        set((state) => ({
          designs: state.designs.map((d) =>
            d.id === id ? { ...d, ...fn(d), updatedAt: new Date().toISOString() } : d,
          ),
        }));

      return {
        designs: [],
        activeId: null,

        createDesign: (partial) => {
          const { designs } = get();
          if (designs.length >= MAX_DESIGNS) return null;
          const design = createDefaultDesign(partial?.name ?? nextName(designs), partial);
          set({ designs: [...designs, design], activeId: design.id });
          return design.id;
        },

        duplicateDesign: (id) => {
          const { designs } = get();
          const src = designs.find((d) => d.id === id);
          if (!src || designs.length >= MAX_DESIGNS) return null;
          const copy = createDefaultDesign(`${src.name} (copy)`, {
            // deep-copy every nested object so the two designs never share state
            image: src.image ? { ...src.image } : null,
            dimensions: { ...src.dimensions },
            transform: { ...src.transform },
            options: { ...src.options },
            quantity: src.quantity,
          });
          const idx = designs.findIndex((d) => d.id === id);
          const next = [...designs];
          next.splice(idx + 1, 0, copy);
          set({ designs: next, activeId: copy.id });
          return copy.id;
        },

        deleteDesign: (id) =>
          set((state) => {
            const idx = state.designs.findIndex((d) => d.id === id);
            const designs = state.designs.filter((d) => d.id !== id);
            let activeId = state.activeId;
            if (activeId === id) {
              activeId = designs[Math.min(idx, designs.length - 1)]?.id ?? null;
            }
            return { designs, activeId };
          }),

        setActive: (id) => set({ activeId: id }),

        rename: (id, name) => patch(id, () => ({ name: name.slice(0, 40) })),

        setImage: (id, image) =>
          patch(id, () => ({ image, transform: { ...DEFAULT_TRANSFORM } })),

        setDimensions: (id, dims) =>
          patch(id, (d) => ({ dimensions: { ...d.dimensions, ...dims } })),

        setTransform: (id, t) =>
          patch(id, (d) => ({ transform: clampTransform({ ...d.transform, ...t }) })),

        setOptions: (id, opts) => patch(id, (d) => ({ options: { ...d.options, ...opts } })),

        setQuantity: (id, qty) => patch(id, () => ({ quantity: Math.max(1, Math.floor(qty)) })),

        linkCartItem: (id, cartItemId) => patch(id, () => ({ cartItemId })),

        upsertDesign: (design) =>
          set((state) => {
            const exists = state.designs.some((d) => d.id === design.id);
            return {
              designs: exists
                ? state.designs.map((d) => (d.id === design.id ? design : d))
                : [...state.designs, design],
              activeId: design.id,
            };
          }),
      };
    },
    {
      name: "zebra-studio:designs",
      version: 1,
      storage: persistStorage,
      skipHydration: true,
      partialize: (s) => ({ designs: s.designs, activeId: s.activeId }),
    },
  ),
);
