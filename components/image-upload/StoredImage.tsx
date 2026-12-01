"use client";

import { useEffect, useState } from "react";
import { imageStore } from "@/lib/storage/image-store";
import { cn } from "@/lib/utils";

/** Shows the full (uncropped) stored preview of an uploaded image. */
export function StoredImage({ imageId, alt, className }: { imageId: string; alt: string; className?: string }) {
  const [src, setSrc] = useState<{ id: string; url: string } | null>(null);

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    imageStore.get(imageId, "preview").then((blob) => {
      if (cancelled || !blob) return;
      url = URL.createObjectURL(blob);
      setSrc({ id: imageId, url });
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [imageId]);

  const current = src && src.id === imageId ? src.url : null;
  return (
    <div className={cn("overflow-hidden bg-linen", className)}>
      {current && (
        // eslint-disable-next-line @next/next/no-img-element -- blob URL, not optimisable by next/image
        <img src={current} alt={alt} className="h-full w-full object-contain" />
      )}
    </div>
  );
}
