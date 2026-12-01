"use client";

import { useEffect, useState } from "react";
import { acquireImage, releaseImage } from "@/lib/image-processing/image-cache";

export type ImageAssetState =
  | { status: "idle"; image: null }
  | { status: "loading"; image: null }
  | { status: "ready"; image: HTMLImageElement }
  | { status: "error"; image: null };

/** Loads a stored preview image by id, sharing decoded images between components. */
export function useImageAsset(imageId: string | null | undefined): ImageAssetState {
  const [state, setState] = useState<{ id: string | null; asset: ImageAssetState }>({
    id: null,
    asset: { status: "idle", image: null },
  });

  useEffect(() => {
    if (!imageId) return;
    let cancelled = false;
    acquireImage(imageId)
      .then((image) => {
        if (!cancelled) setState({ id: imageId, asset: { status: "ready", image } });
      })
      .catch(() => {
        if (!cancelled) setState({ id: imageId, asset: { status: "error", image: null } });
      });
    return () => {
      cancelled = true;
      releaseImage(imageId);
    };
  }, [imageId]);

  if (!imageId) return { status: "idle", image: null };
  if (state.id !== imageId) return { status: "loading", image: null };
  return state.asset;
}
