/**
 * Product catalogue types. Everything that describes *what can be ordered*
 * (limits, options, colours) lives here so new product types can be added
 * without touching the designer UI.
 */

export type ProductTypeId = "zebra";

export type MountType = "inside" | "outside";

export type ControlSide = "left" | "right";

export interface DimensionLimits {
  /** inches */
  minWidth: number;
  maxWidth: number;
  minHeight: number;
  maxHeight: number;
  /** Increment customers can order in, inches (e.g. 0.125 = 1/8") */
  step: number;
}

export interface PresetSize {
  id: string;
  label: string;
  widthIn: number;
  heightIn: number;
}

export interface FabricColor {
  id: string;
  name: string;
  /** Base fabric colour (used for bands without print, cassette, sheer tint) */
  hex: string;
  /** Optional per-sq-ft surcharge multiplier key used by pricing */
  premium?: boolean;
}

export interface SheerOption {
  id: string;
  name: string;
  description: string;
  /** 0..1 – how much light the sheer band blocks in the visualiser */
  opacity: number;
}

export interface BandSpec {
  /** Height of an opaque (printable) band, inches */
  opaqueIn: number;
  /** Height of a sheer band, inches */
  sheerIn: number;
}

export interface ProductConfig {
  id: ProductTypeId;
  name: string;
  description: string;
  limits: DimensionLimits;
  presets: PresetSize[];
  fabricColors: FabricColor[];
  sheerOptions: SheerOption[];
  mountTypes: { id: MountType; name: string; description: string }[];
  controlSides: { id: ControlSide; name: string }[];
  bands: BandSpec;
  /** Cassette / headrail height for the visualiser, inches */
  cassetteHeightIn: number;
  bottomRailHeightIn: number;
  maxQuantity: number;
}
