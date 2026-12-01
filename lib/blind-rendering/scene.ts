import type { MountType, ProductConfig } from "@/types/product";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** All scene geometry in INCHES. The renderer scales it to pixels. */
export interface SceneLayout {
  bounds: Rect;
  /** Outer edge of the window trim */
  casing: Rect;
  /** Glass / opening inside the trim */
  opening: Rect;
  sill: Rect;
  cassette: Rect;
  /** Fully-lowered fabric (print area = width × height ordered) */
  fabric: Rect;
  casingWidth: number;
}

const CASING = 3.5;

export function computeSceneLayout(
  widthIn: number,
  heightIn: number,
  mount: MountType,
  product: ProductConfig,
  opts: { showDimensions: boolean; framed: boolean } = { showDimensions: true, framed: true },
): SceneLayout {
  const cass = product.cassetteHeightIn;
  let opening: Rect;
  let cassette: Rect;

  if (mount === "inside") {
    opening = { x: 0, y: 0, w: widthIn, h: heightIn + cass };
    cassette = { x: 0, y: 0, w: widthIn, h: cass };
  } else {
    const ow = Math.max(widthIn * 0.6, widthIn - 4);
    const oh = Math.max(heightIn * 0.6, heightIn - 3);
    opening = { x: (widthIn - ow) / 2, y: cass + 2.5, w: ow, h: oh };
    cassette = { x: 0, y: 0, w: widthIn, h: cass };
  }
  const fabric: Rect = { x: 0, y: cass, w: widthIn, h: heightIn };

  const casing: Rect = {
    x: opening.x - CASING,
    y: opening.y - CASING,
    w: opening.w + CASING * 2,
    h: opening.h + CASING * 2,
  };
  const sill: Rect = {
    x: casing.x - 1.5,
    y: casing.y + casing.h - 1.25,
    w: casing.w + 3,
    h: 1.75,
  };

  // Union of everything visible, plus wall margin and space for dimension labels.
  const minX = Math.min(casing.x, sill.x, cassette.x);
  const minY = Math.min(casing.y, cassette.y);
  const maxX = Math.max(casing.x + casing.w, sill.x + sill.w, fabric.x + fabric.w);
  const maxY = Math.max(sill.y + sill.h, fabric.y + fabric.h + product.bottomRailHeightIn);
  const span = Math.max(maxX - minX, maxY - minY);
  const margin = opts.framed ? Math.max(3, span * 0.06) : 1;
  const dimSpace = opts.showDimensions ? Math.max(4, span * 0.075) : 0;

  const bounds: Rect = {
    x: minX - margin,
    y: minY - margin - dimSpace,
    w: maxX - minX + margin * 2 + dimSpace,
    h: maxY - minY + margin * 2 + dimSpace,
  };

  return { bounds, casing, opening, sill, cassette, fabric, casingWidth: CASING };
}
