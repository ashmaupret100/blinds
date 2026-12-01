import type { CropRect, ImageTransform } from "@/types/design";
import { clamp } from "@/lib/utils";

export const ZOOM_MIN = 1;
export const ZOOM_MAX = 4;

export const DEFAULT_TRANSFORM: ImageTransform = { zoom: 1, offsetX: 0, offsetY: 0 };

export interface Placement {
  /** Position/size of the drawn image relative to the fabric origin, in fabric units */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Half of the overflow on each axis — how far the image can pan */
  panRangeX: number;
  panRangeY: number;
}

/**
 * Places an image on the fabric using a uniform "cover" scale so the picture
 * is never stretched. Units are whatever the fabric is measured in (inches or px).
 */
export function computePlacement(
  imageW: number,
  imageH: number,
  fabricW: number,
  fabricH: number,
  t: ImageTransform,
): Placement {
  const zoom = clamp(t.zoom, ZOOM_MIN, ZOOM_MAX);
  const scale = Math.max(fabricW / imageW, fabricH / imageH) * zoom;
  const width = imageW * scale;
  const height = imageH * scale;
  const panRangeX = Math.max(0, (width - fabricW) / 2);
  const panRangeY = Math.max(0, (height - fabricH) / 2);
  return {
    x: (fabricW - width) / 2 + clamp(t.offsetX, -1, 1) * panRangeX,
    y: (fabricH - height) / 2 + clamp(t.offsetY, -1, 1) * panRangeY,
    width,
    height,
    panRangeX,
    panRangeY,
  };
}

/** Normalised crop (0..1) on the source image that ends up printed on the blind. */
export function computeCropRect(
  imageW: number,
  imageH: number,
  fabricW: number,
  fabricH: number,
  t: ImageTransform,
): CropRect {
  const p = computePlacement(imageW, imageH, fabricW, fabricH, t);
  const r = (n: number) => Math.round(n * 10000) / 10000;
  return {
    x: r(-p.x / p.width),
    y: r(-p.y / p.height),
    width: r(fabricW / p.width),
    height: r(fabricH / p.height),
  };
}

/** Approximate print resolution in pixels per inch for the chosen crop. */
export function effectivePpi(
  originalW: number,
  originalH: number,
  widthIn: number,
  heightIn: number,
  t: ImageTransform,
): number {
  const crop = computeCropRect(originalW, originalH, widthIn, heightIn, t);
  return (originalW * crop.width) / widthIn;
}

export function clampTransform(t: ImageTransform): ImageTransform {
  return {
    zoom: clamp(t.zoom, ZOOM_MIN, ZOOM_MAX),
    offsetX: clamp(t.offsetX, -1, 1),
    offsetY: clamp(t.offsetY, -1, 1),
  };
}
