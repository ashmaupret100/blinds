import type { ControlSide, MountType, ProductTypeId } from "./product";

/** Metadata for an uploaded image. The binary data lives in the image store (IndexedDB). */
export interface UploadedImage {
  /** Key in the image store */
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  /** Pixel dimensions of the ORIGINAL file (kept untouched for production) */
  width: number;
  height: number;
  /** Pixel dimensions of the downscaled preview used for on-screen rendering */
  previewWidth: number;
  previewHeight: number;
  uploadedAt: string;
}

export interface BlindDimensions {
  widthIn: number;
  heightIn: number;
}

/**
 * How the picture is placed on the fabric.
 * zoom: 1 = image just covers the blind (cover fit). >1 zooms in.
 * offsetX / offsetY: -1..1, fraction of the available pan range (0 = centred).
 */
export interface ImageTransform {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

/** Normalised crop rectangle on the original image (0..1), derived from the transform. */
export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BlindOptions {
  fabricColorId: string;
  sheerOptionId: string;
  mountType: MountType;
  controlSide: ControlSide;
}

export interface DesignConfig {
  id: string;
  productType: ProductTypeId;
  name: string;
  image: UploadedImage | null;
  dimensions: BlindDimensions;
  transform: ImageTransform;
  options: BlindOptions;
  quantity: number;
  /** Set when this design is linked to an item already in the cart */
  cartItemId?: string;
  createdAt: string;
  updatedAt: string;
}

/** Visual-only state for the preview (not part of the order). */
export interface PreviewState {
  /** 0 = closed (privacy), 1 = bands aligned (view through) */
  bandAlignment: number;
  /** 1 = fully lowered, 0.15 = mostly raised */
  lowered: number;
  /** Show the flat print without bands */
  flatPrint: boolean;
  showDimensions: boolean;
}
