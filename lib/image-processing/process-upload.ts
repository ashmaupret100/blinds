import { UPLOAD_LIMITS } from "@/lib/config/product-config";
import { imageStore } from "@/lib/storage/image-store";
import { createId } from "@/lib/utils";
import { validateImageFile } from "@/lib/validation/image-file";
import type { UploadedImage } from "@/types/design";

export class ImageUploadError extends Error {}

interface Decoded {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

async function decode(blob: Blob): Promise<Decoded> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
    } catch {
      // fall through to <img> decoding (e.g. older Safari)
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      close: () => URL.revokeObjectURL(url),
    };
  } catch {
    URL.revokeObjectURL(url);
    throw new ImageUploadError(
      "We couldn't read that image. It may be corrupted — please try a different file.",
    );
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new ImageUploadError("Could not create a preview."))),
      type,
      quality,
    ),
  );
}

/** Creates a downscaled copy for fast on-screen rendering. The original is kept untouched. */
async function makePreview(d: Decoded, maxEdge: number, hasAlpha: boolean) {
  const scale = Math.min(1, maxEdge / Math.max(d.width, d.height));
  const w = Math.max(1, Math.round(d.width * scale));
  const h = Math.max(1, Math.round(d.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageUploadError("Your browser couldn't process the image.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(d.source, 0, 0, w, h);
  const blob = await canvasToBlob(canvas, hasAlpha ? "image/png" : "image/jpeg", 0.9);
  canvas.width = canvas.height = 0; // release memory early
  return { blob, width: w, height: h };
}

/**
 * Validates, decodes and stores an uploaded image (original + preview).
 * Returns metadata only — binary data stays in the image store.
 */
export async function processImageUpload(file: File): Promise<UploadedImage> {
  const error = validateImageFile(file);
  if (error) throw new ImageUploadError(error);

  const decoded = await decode(file);
  try {
    if (Math.min(decoded.width, decoded.height) < UPLOAD_LIMITS.minPixels) {
      throw new ImageUploadError(
        `That image is only ${decoded.width}×${decoded.height}px. Please use an image at least ${UPLOAD_LIMITS.minPixels}px on each side.`,
      );
    }
    const preview = await makePreview(
      decoded,
      UPLOAD_LIMITS.previewMaxEdge,
      file.type === "image/png" || file.type === "image/webp",
    );
    const id = createId("img");
    try {
      await imageStore.put(id, "original", file);
      await imageStore.put(id, "preview", preview.blob);
    } catch {
      await imageStore.delete(id).catch(() => undefined);
      throw new ImageUploadError(
        "We couldn't save the image in your browser. Storage may be full or disabled (private browsing).",
      );
    }
    return {
      id,
      fileName: file.name || "image",
      mimeType: file.type,
      sizeBytes: file.size,
      width: decoded.width,
      height: decoded.height,
      previewWidth: preview.width,
      previewHeight: preview.height,
      uploadedAt: new Date().toISOString(),
    };
  } finally {
    decoded.close();
  }
}

/**
 * Loads a same-origin sample artwork (SVG or raster, e.g. from /public/samples),
 * rasterises it to a high-resolution JPEG and processes it like an upload.
 */
export async function processSampleImage(url: string, fileName: string): Promise<UploadedImage> {
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    throw new ImageUploadError("Couldn't load the sample image.");
  }
  const target = 3000;
  const scale = target / Math.max(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageUploadError("Your browser couldn't process the image.");
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await canvasToBlob(canvas, "image/jpeg", 0.92);
  canvas.width = canvas.height = 0;
  return processImageUpload(new File([blob], fileName, { type: "image/jpeg" }));
}
