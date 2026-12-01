import { UPLOAD_LIMITS } from "@/lib/config/product-config";
import { formatBytes } from "@/lib/utils";

export function validateImageFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const typeOk = (UPLOAD_LIMITS.acceptedMimeTypes as readonly string[]).includes(file.type);
  const extOk = UPLOAD_LIMITS.acceptedExtensions.some((ext) => name.endsWith(ext));
  if (!typeOk && !extOk) {
    return "That file type isn't supported. Please upload a JPG, PNG or WEBP image.";
  }
  if (file.size === 0) return "That file appears to be empty.";
  if (file.size > UPLOAD_LIMITS.maxFileSizeBytes) {
    return `That image is ${formatBytes(file.size)}. The maximum size is ${formatBytes(
      UPLOAD_LIMITS.maxFileSizeBytes,
    )}.`;
  }
  return null;
}
