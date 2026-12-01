import { imageStore } from "@/lib/storage/image-store";

/**
 * Ref-counted cache of decoded preview images. Several components (studio
 * preview, design tabs, cart thumbnails) can share one decoded image, and
 * object URLs are revoked as soon as nobody uses them — no leaks.
 */
interface Entry {
  refs: number;
  promise: Promise<HTMLImageElement>;
  url?: string;
  releaseTimer?: ReturnType<typeof setTimeout>;
}

const cache = new Map<string, Entry>();

async function load(id: string, entry: Entry): Promise<HTMLImageElement> {
  const blob = await imageStore.get(id, "preview");
  if (!blob) throw new Error("Image not found in storage.");
  const url = URL.createObjectURL(blob);
  entry.url = url;
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return img;
}

export function acquireImage(id: string): Promise<HTMLImageElement> {
  let entry = cache.get(id);
  if (!entry) {
    entry = { refs: 0, promise: Promise.resolve(null as unknown as HTMLImageElement) };
    const e = entry;
    e.promise = load(id, e).catch((err) => {
      if (e.url) URL.revokeObjectURL(e.url);
      cache.delete(id);
      throw err;
    });
    cache.set(id, e);
  }
  if (entry.releaseTimer) {
    clearTimeout(entry.releaseTimer);
    entry.releaseTimer = undefined;
  }
  entry.refs++;
  return entry.promise;
}

export function releaseImage(id: string) {
  const entry = cache.get(id);
  if (!entry) return;
  entry.refs = Math.max(0, entry.refs - 1);
  if (entry.refs === 0) {
    // Short grace period so switching tabs doesn't re-decode.
    entry.releaseTimer = setTimeout(() => {
      if (entry.refs === 0) {
        if (entry.url) URL.revokeObjectURL(entry.url);
        cache.delete(id);
      }
    }, 5000);
  }
}

export function evictImage(id: string) {
  const entry = cache.get(id);
  if (!entry) return;
  if (entry.releaseTimer) clearTimeout(entry.releaseTimer);
  if (entry.url) URL.revokeObjectURL(entry.url);
  cache.delete(id);
}
