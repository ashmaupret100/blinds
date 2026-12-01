import type { BlindOptions } from "@/types/design";

export interface SampleDesign {
  id: string;
  title: string;
  caption: string;
  src: string;
  fileName: string;
  widthIn: number;
  heightIn: number;
  options: Partial<BlindOptions>;
}

/** Sample artwork bundled with the site (used for inspiration + "try a sample"). */
export const SAMPLE_DESIGNS: SampleDesign[] = [
  {
    id: "sunset-dunes",
    title: "Desert Dusk",
    caption: "Bedroom · 36\" × 48\"",
    src: "/samples/sunset-dunes.svg",
    fileName: "desert-dusk.jpg",
    widthIn: 36,
    heightIn: 48,
    options: { fabricColorId: "sand", sheerOptionId: "soft" },
  },
  {
    id: "coastal-waves",
    title: "Coastal Morning",
    caption: "Living room · 60\" × 40\"",
    src: "/samples/coastal-waves.svg",
    fileName: "coastal-morning.jpg",
    widthIn: 60,
    heightIn: 40,
    options: { fabricColorId: "ivory", sheerOptionId: "light" },
  },
  {
    id: "botanical",
    title: "Quiet Botanical",
    caption: "Studio · 40\" × 44\"",
    src: "/samples/botanical.svg",
    fileName: "quiet-botanical.jpg",
    widthIn: 40,
    heightIn: 44,
    options: { fabricColorId: "linen", sheerOptionId: "light" },
  },
  {
    id: "modern-arches",
    title: "Modern Arches",
    caption: "Nursery · 30\" × 36\"",
    src: "/samples/modern-arches.svg",
    fileName: "modern-arches.jpg",
    widthIn: 30,
    heightIn: 36,
    options: { fabricColorId: "ivory", sheerOptionId: "dim" },
  },
];

export function getSample(id: string | null | undefined) {
  return SAMPLE_DESIGNS.find((s) => s.id === id) ?? null;
}
