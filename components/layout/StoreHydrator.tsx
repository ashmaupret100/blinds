"use client";

import { useEffect } from "react";
import { hydrateStores } from "@/stores/hydration";
import { sweepOrphanImages } from "@/lib/storage/image-gc";

/** Loads persisted designs/cart after mount (avoids server/client hydration mismatch). */
export function StoreHydrator() {
  useEffect(() => {
    hydrateStores().then(() => {
      const idle = (cb: () => void) =>
        "requestIdleCallback" in window ? window.requestIdleCallback(cb) : setTimeout(cb, 1500);
      idle(() => void sweepOrphanImages());
    });
  }, []);
  return null;
}
