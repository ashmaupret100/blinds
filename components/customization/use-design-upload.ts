"use client";

import { useCallback, useState } from "react";
import { ImageUploadError, processImageUpload, processSampleImage } from "@/lib/image-processing/process-upload";
import { collectImage } from "@/lib/storage/image-gc";
import type { SampleDesign } from "@/lib/config/samples";
import { useDesignStore } from "@/stores/design-store";
import type { UploadedImage } from "@/types/design";

/** Upload / replace / remove the picture of a specific design. Tracks busy + error per design. */
export function useDesignUpload() {
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const run = useCallback(async (designId: string, task: () => Promise<UploadedImage>) => {
    setBusy((b) => ({ ...b, [designId]: true }));
    setErrors((e) => ({ ...e, [designId]: null }));
    try {
      const image = await task();
      const store = useDesignStore.getState();
      const design = store.designs.find((d) => d.id === designId);
      if (!design) {
        // design was deleted while uploading
        await collectImage(image.id);
        return false;
      }
      const oldId = design.image?.id;
      store.setImage(designId, image);
      if (oldId && oldId !== image.id) await collectImage(oldId);
      return true;
    } catch (err) {
      setErrors((e) => ({
        ...e,
        [designId]:
          err instanceof ImageUploadError ? err.message : "Something went wrong while processing that image. Please try again.",
      }));
      return false;
    } finally {
      setBusy((b) => ({ ...b, [designId]: false }));
    }
  }, []);

  const upload = useCallback((designId: string, file: File) => run(designId, () => processImageUpload(file)), [run]);

  const uploadSample = useCallback(
    (designId: string, sample: SampleDesign) => run(designId, () => processSampleImage(sample.src, sample.fileName)),
    [run],
  );

  const remove = useCallback(async (designId: string) => {
    const store = useDesignStore.getState();
    const oldId = store.designs.find((d) => d.id === designId)?.image?.id;
    store.setImage(designId, null);
    await collectImage(oldId);
  }, []);

  const clearError = useCallback((designId: string) => setErrors((e) => ({ ...e, [designId]: null })), []);

  return { upload, uploadSample, remove, busy, errors, clearError };
}

export type DesignUpload = ReturnType<typeof useDesignUpload>;
