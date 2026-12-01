"use client";

import { useEffect, useState } from "react";

/** Loads and decodes an image from a URL (for static marketing previews). */
export function useUrlImage(src: string | null) {
  const [loaded, setLoaded] = useState<{ src: string; img: HTMLImageElement } | null>(null);
  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    const img = new Image();
    img.src = src;
    img
      .decode()
      .then(() => {
        if (!cancelled) setLoaded({ src, img });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [src]);
  return loaded && loaded.src === src ? loaded.img : null;
}
