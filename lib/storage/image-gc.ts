"use client";

import { evictImage } from "@/lib/image-processing/image-cache";
import { useCartStore } from "@/stores/cart-store";
import { useDesignStore } from "@/stores/design-store";
import { imageStore } from "./image-store";

function referencedImageIds(): Set<string> {
  const ids = new Set<string>();
  for (const d of useDesignStore.getState().designs) if (d.image) ids.add(d.image.id);
  for (const it of useCartStore.getState().items) if (it.design.image) ids.add(it.design.image.id);
  return ids;
}

/** Deletes a stored image once no design or cart item references it. */
export async function collectImage(imageId: string | null | undefined) {
  if (!imageId) return;
  if (referencedImageIds().has(imageId)) return;
  evictImage(imageId);
  await imageStore.delete(imageId).catch(() => undefined);
}

/** Removes images orphaned by previous sessions (e.g. tab closed mid-edit). */
export async function sweepOrphanImages() {
  try {
    const stored = await imageStore.listIds();
    const used = referencedImageIds();
    await Promise.all(stored.filter((id) => !used.has(id)).map((id) => imageStore.delete(id)));
  } catch {
    /* storage unavailable — nothing to sweep */
  }
}
