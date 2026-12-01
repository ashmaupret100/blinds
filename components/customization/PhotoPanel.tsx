"use client";

import { AlertCircle, RefreshCw, Trash2 } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/common/Button";
import { ACCEPT_ATTR, ImageDropzone } from "@/components/image-upload/ImageDropzone";
import { StoredImage } from "@/components/image-upload/StoredImage";
import { SAMPLE_DESIGNS } from "@/lib/config/samples";
import { formatBytes } from "@/lib/utils";
import type { DesignConfig } from "@/types/design";
import { PrintQuality } from "./PrintQuality";
import type { DesignUpload } from "./use-design-upload";

export function PhotoPanel({ design, uploader }: { design: DesignConfig; uploader: DesignUpload }) {
  const replaceRef = useRef<HTMLInputElement>(null);
  const busy = !!uploader.busy[design.id];
  const error = uploader.errors[design.id];
  const img = design.image;

  return (
    <div className="space-y-5">
      {error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-danger/25 bg-danger/5 px-3.5 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <p className="flex-1">{error}</p>
          <button type="button" className="text-xs underline" onClick={() => uploader.clearError(design.id)}>
            Dismiss
          </button>
        </div>
      )}

      {!img ? (
        <>
          <ImageDropzone onFile={(f) => uploader.upload(design.id, f)} busy={busy} />
          <div>
            <p className="mb-2.5 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">Or try a sample</p>
            <div className="grid grid-cols-4 gap-2">
              {SAMPLE_DESIGNS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={busy}
                  onClick={() => uploader.uploadSample(design.id, s)}
                  className="group overflow-hidden rounded-xl border border-line bg-linen transition hover:border-ink-muted disabled:opacity-50"
                  aria-label={`Use sample artwork: ${s.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG */}
                  <img src={s.src} alt="" className="aspect-square w-full object-cover transition group-hover:scale-105" />
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="flex gap-4">
            <StoredImage imageId={img.id} alt={`Uploaded image ${img.fileName}`} className="h-24 w-24 shrink-0 rounded-xl border border-line" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="truncate font-medium text-ink" title={img.fileName}>
                {img.fileName}
              </p>
              <p className="mt-0.5 text-ink-muted">
                {img.width} × {img.height}px · {formatBytes(img.sizeBytes)}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" loading={busy} onClick={() => replaceRef.current?.click()}>
                  {!busy && <RefreshCw className="h-3.5 w-3.5" aria-hidden />} Replace
                </Button>
                <Button size="sm" variant="danger" disabled={busy} onClick={() => uploader.remove(design.id)}>
                  <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove
                </Button>
              </div>
              <input
                ref={replaceRef}
                type="file"
                accept={ACCEPT_ATTR}
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploader.upload(design.id, f);
                  e.target.value = "";
                }}
              />
            </div>
          </div>
          <PrintQuality design={design} />
        </div>
      )}
    </div>
  );
}
