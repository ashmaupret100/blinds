"use client";

import { useSyncExternalStore } from "react";
import { useCartStore } from "./cart-store";
import { useDesignStore } from "./design-store";

function subscribe(cb: () => void) {
  const a = useDesignStore.persist.onFinishHydration(cb);
  const b = useCartStore.persist.onFinishHydration(cb);
  return () => {
    a();
    b();
  };
}

const getSnapshot = () =>
  useDesignStore.persist.hasHydrated() && useCartStore.persist.hasHydrated();

/** True once persisted designs and cart have been loaded from browser storage. */
export function useStoresHydrated() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

let started = false;
export async function hydrateStores() {
  if (started) return;
  started = true;
  await Promise.all([useDesignStore.persist.rehydrate(), useCartStore.persist.rehydrate()]);
}
