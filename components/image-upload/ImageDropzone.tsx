"use client";

import { ImageUp, Loader2 } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { UPLOAD_LIMITS } from "@/lib/config/product-config";
import { cn, formatBytes } from "@/lib/utils";

interface ImageDropzoneProps {
  onFile: (file: File) => void;
  busy?: boolean;
  compact?: boolean;
  className?: string;
  children?: ReactNode;
}

export const ACCEPT_ATTR = [...UPLOAD_LIMITS.acceptedMimeTypes, ...UPLOAD_LIMITS.acceptedExtensions].join(",");

/** Drag-and-drop + click-to-browse image picker. Validation happens in processImageUpload. */
export function ImageDropzone({ onFile, busy, compact, className }: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hintId = useId();

  const pick = (files: FileList | null) => {
    const f = files?.[0];
    if (f) onFile(f);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        if (!busy) pick(e.dataTransfer.files);
      }}
      className={cn(
        "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors",
        compact ? "gap-2 px-4 py-6" : "gap-3 px-6 py-10",
        dragging ? "border-brass bg-brass/5" : "border-line bg-white hover:border-ink-muted/40",
        className,
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-linen text-accent">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <ImageUp className="h-5 w-5" aria-hidden />}
      </span>
      <div>
        <p className="font-medium text-ink">
          {busy ? "Preparing your image…" : dragging ? "Drop to upload" : "Drag & drop your picture"}
        </p>
        <p id={hintId} className="mt-1 text-xs text-ink-muted">
          JPG, PNG or WEBP · up to {formatBytes(UPLOAD_LIMITS.maxFileSizeBytes)}
        </p>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        aria-describedby={hintId}
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-soft transition hover:bg-accent-hover disabled:opacity-50"
      >
        Choose from device
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTR}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          pick(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
