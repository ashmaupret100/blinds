import type { ProductConfig } from "@/types/product";

/**
 * PLACEHOLDER product specification.
 * These values are NOT real manufacturing specs — replace with the
 * manufacturer's actual limits, band sizes and colour range.
 */
export const ZEBRA_PRODUCT: ProductConfig = {
  id: "zebra",
  name: "Custom Printed Zebra Blind",
  description:
    "Dual-layer roller blind with alternating printed opaque bands and sheer mesh bands.",
  limits: {
    minWidth: 12,
    maxWidth: 96,
    minHeight: 12,
    maxHeight: 120,
    step: 0.125,
  },
  presets: [
    { id: "p-24x36", label: '24" × 36"', widthIn: 24, heightIn: 36 },
    { id: "p-36x48", label: '36" × 48"', widthIn: 36, heightIn: 48 },
    { id: "p-48x60", label: '48" × 60"', widthIn: 48, heightIn: 60 },
    { id: "p-60x72", label: '60" × 72"', widthIn: 60, heightIn: 72 },
    { id: "p-72x84", label: '72" × 84"', widthIn: 72, heightIn: 84 },
  ],
  fabricColors: [
    { id: "ivory", name: "Ivory", hex: "#F4EFE6" },
    { id: "linen", name: "Linen", hex: "#E6DCCB" },
    { id: "dove", name: "Dove Grey", hex: "#CFCBC4" },
    { id: "sand", name: "Sand", hex: "#D6C3A3" },
    { id: "charcoal", name: "Charcoal", hex: "#4A4744", premium: true },
    { id: "espresso", name: "Espresso", hex: "#5A4334", premium: true },
  ],
  sheerOptions: [
    {
      id: "light",
      name: "Light Filtering",
      description: "Airy sheer bands with a soft view outside.",
      opacity: 0.32,
    },
    {
      id: "soft",
      name: "Soft Diffusion",
      description: "Balanced privacy with gentle daylight.",
      opacity: 0.5,
    },
    {
      id: "dim",
      name: "Room Dimming",
      description: "Denser sheer bands for added privacy.",
      opacity: 0.7,
    },
  ],
  mountTypes: [
    {
      id: "inside",
      name: "Inside Mount",
      description: "Fits inside the window frame for a clean, built-in look.",
    },
    {
      id: "outside",
      name: "Outside Mount",
      description: "Mounts on the wall above the frame and covers it.",
    },
  ],
  controlSides: [
    { id: "left", name: "Left" },
    { id: "right", name: "Right" },
  ],
  bands: { opaqueIn: 3, sheerIn: 2 },
  cassetteHeightIn: 3.5,
  bottomRailHeightIn: 1.25,
  maxQuantity: 20,
};

export const UPLOAD_LIMITS = {
  acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"] as const,
  acceptedExtensions: [".jpg", ".jpeg", ".png", ".webp"] as const,
  maxFileSizeBytes: 30 * 1024 * 1024,
  /** Smallest image we accept at all */
  minPixels: 300,
  /** Long edge of the on-screen preview copy */
  previewMaxEdge: 2400,
  /** Effective print resolution thresholds (pixels per inch of the crop) */
  quality: { good: 90, fair: 50 },
};

export const MAX_DESIGNS = 12;

export function getFabricColor(id: string) {
  return (
    ZEBRA_PRODUCT.fabricColors.find((c) => c.id === id) ??
    ZEBRA_PRODUCT.fabricColors[0]
  );
}

export function getSheerOption(id: string) {
  return (
    ZEBRA_PRODUCT.sheerOptions.find((s) => s.id === id) ??
    ZEBRA_PRODUCT.sheerOptions[0]
  );
}
