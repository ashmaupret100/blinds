import type { ImageTransform, PreviewState } from "@/types/design";
import type { ControlSide, MountType, ProductConfig } from "@/types/product";
import { computePlacement } from "./geometry";
import { computeSceneLayout, type Rect, type SceneLayout } from "./scene";
import { getMeshTexture, getWeaveTexture } from "./textures";

export interface RenderInput {
  widthIn: number;
  heightIn: number;
  mount: MountType;
  controlSide: ControlSide;
  fabricHex: string;
  sheerOpacity: number;
  image: HTMLImageElement | null;
  transform: ImageTransform;
  preview: PreviewState;
  product: ProductConfig;
}

export interface RenderMetrics {
  layout: SceneLayout;
  /** CSS pixels per inch */
  scale: number;
  /** Fully-lowered fabric in CSS pixels */
  fabricPx: Rect;
}

/** Per-canvas cache so the expensive "printed fabric" is only rebuilt when needed. */
export interface RenderCache {
  printKey?: string;
  print?: HTMLCanvasElement;
}

const imageIds = new WeakMap<object, number>();
let nextImageId = 1;
function imageKey(img: HTMLImageElement | null) {
  if (!img) return "none";
  let id = imageIds.get(img);
  if (!id) {
    id = nextImageId++;
    imageIds.set(img, id);
  }
  return String(id);
}

/* ---------- colour helpers ---------- */

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function shade(hex: string, amt: number, alpha = 1) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c: number) =>
    Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  return `rgba(${f(r)},${f(g)},${f(b)},${alpha})`;
}
function luminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/* ---------- printed fabric ---------- */

function buildPrint(
  input: RenderInput,
  pxW: number,
  pxH: number,
  cache: RenderCache,
): HTMLCanvasElement {
  const t = input.transform;
  const key = [
    imageKey(input.image),
    pxW,
    pxH,
    t.zoom.toFixed(4),
    t.offsetX.toFixed(4),
    t.offsetY.toFixed(4),
    input.fabricHex,
  ].join("|");
  if (cache.print && cache.printKey === key) return cache.print;

  const c = cache.print ?? document.createElement("canvas");
  c.width = pxW;
  c.height = pxH;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = input.fabricHex;
  ctx.fillRect(0, 0, pxW, pxH);

  if (input.image) {
    const img = input.image;
    const p = computePlacement(img.naturalWidth, img.naturalHeight, pxW, pxH, t);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, p.x, p.y, p.width, p.height);
  }

  // Bake a woven-fabric texture into the print.
  const pattern = ctx.createPattern(getWeaveTexture(), "repeat");
  if (pattern) {
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = input.image ? 0.28 : 0.4;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, pxW, pxH);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  cache.print = c;
  cache.printKey = key;
  return c;
}

/* ---------- scene pieces ---------- */

function drawWall(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#ECE6DC";
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w * 0.35, h * 0.2, 0, w * 0.35, h * 0.2, Math.max(w, h));
  g.addColorStop(0, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(120,100,80,0.10)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawOutdoor(ctx: CanvasRenderingContext2D, r: Rect, s: number) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, "#AFC8DA");
  sky.addColorStop(0.55, "#E4ECEE");
  sky.addColorStop(1, "#F1EEE6");
  ctx.fillStyle = sky;
  ctx.fillRect(r.x, r.y, r.w, r.h);

  const sun = ctx.createRadialGradient(r.x + r.w * 0.78, r.y + r.h * 0.18, 0, r.x + r.w * 0.78, r.y + r.h * 0.18, r.w * 0.6);
  sun.addColorStop(0, "rgba(255,248,225,0.9)");
  sun.addColorStop(1, "rgba(255,248,225,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(r.x, r.y, r.w, r.h);

  const hill = (baseY: number, amp: number, color: string, phase: number) => {
    ctx.beginPath();
    ctx.moveTo(r.x, r.y + r.h);
    const steps = 8;
    for (let i = 0; i <= steps; i++) {
      const x = r.x + (r.w * i) / steps;
      const y = r.y + r.h * baseY - Math.sin(i * 0.9 + phase) * amp * r.h - Math.cos(i * 1.7 + phase) * amp * 0.4 * r.h;
      if (i === 0) ctx.lineTo(x, y);
      else {
        const px = r.x + (r.w * (i - 0.5)) / steps;
        ctx.quadraticCurveTo(px, y - amp * 0.3 * r.h, x, y);
      }
    }
    ctx.lineTo(r.x + r.w, r.y + r.h);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  hill(0.62, 0.05, "rgba(150,170,160,0.55)", 0.3);
  hill(0.72, 0.06, "rgba(120,145,118,0.7)", 1.4);
  hill(0.84, 0.04, "#9AAE8A", 2.1);

  // window depth: inner shadow
  const depth = Math.max(4, 1.6 * s);
  const top = ctx.createLinearGradient(0, r.y, 0, r.y + depth);
  top.addColorStop(0, "rgba(60,45,30,0.28)");
  top.addColorStop(1, "rgba(60,45,30,0)");
  ctx.fillStyle = top;
  ctx.fillRect(r.x, r.y, r.w, depth);
  const left = ctx.createLinearGradient(r.x, 0, r.x + depth, 0);
  left.addColorStop(0, "rgba(60,45,30,0.2)");
  left.addColorStop(1, "rgba(60,45,30,0)");
  ctx.fillStyle = left;
  ctx.fillRect(r.x, r.y, depth, r.h);

  // mullions
  const bar = Math.max(2, 0.9 * s);
  ctx.fillStyle = "#F7F5F0";
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowBlur = bar;
  ctx.fillRect(r.x + r.w / 2 - bar / 2, r.y, bar, r.h);
  ctx.fillRect(r.x, r.y + r.h * 0.48 - bar / 2, r.w, bar);
  ctx.shadowBlur = 0;

  // glass reflection
  const refl = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
  refl.addColorStop(0, "rgba(255,255,255,0)");
  refl.addColorStop(0.42, "rgba(255,255,255,0)");
  refl.addColorStop(0.5, "rgba(255,255,255,0.16)");
  refl.addColorStop(0.58, "rgba(255,255,255,0)");
  ctx.fillStyle = refl;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.restore();
}

function drawCasing(ctx: CanvasRenderingContext2D, casing: Rect, opening: Rect, sill: Rect, s: number) {
  ctx.save();
  ctx.shadowColor = "rgba(70,50,30,0.22)";
  ctx.shadowBlur = 2.5 * s;
  ctx.shadowOffsetY = 0.8 * s;
  ctx.fillStyle = "#FBFAF6";
  ctx.fillRect(casing.x, casing.y, casing.w, casing.h);
  ctx.restore();

  // bevel
  ctx.strokeStyle = "rgba(0,0,0,0.07)";
  ctx.lineWidth = 1;
  const inset = 0.9 * s;
  ctx.strokeRect(casing.x + inset, casing.y + inset, casing.w - inset * 2, casing.h - inset * 2);
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.strokeRect(opening.x - 0.5, opening.y - 0.5, opening.w + 1, opening.h + 1);

  // sill
  ctx.save();
  ctx.shadowColor = "rgba(70,50,30,0.25)";
  ctx.shadowBlur = 1.5 * s;
  ctx.shadowOffsetY = 0.6 * s;
  const g = ctx.createLinearGradient(0, sill.y, 0, sill.y + sill.h);
  g.addColorStop(0, "#FFFFFF");
  g.addColorStop(1, "#ECE8E0");
  ctx.fillStyle = g;
  roundRect(ctx, sill.x, sill.y, sill.w, sill.h, 0.3 * s);
  ctx.fill();
  ctx.restore();
}

function drawChain(ctx: CanvasRenderingContext2D, x: number, top: number, length: number, s: number) {
  const r = Math.max(0.9, 0.17 * s);
  const gap = Math.max(r * 2.3, 0.42 * s);
  const strandGap = Math.max(r * 2.4, 0.4 * s);
  ctx.save();
  ctx.fillStyle = "#E4E0D8";
  ctx.strokeStyle = "rgba(90,80,70,0.45)";
  ctx.lineWidth = Math.max(0.5, r * 0.35);
  ctx.shadowColor = "rgba(0,0,0,0.2)";
  ctx.shadowBlur = r;
  for (const dx of [-strandGap / 2, strandGap / 2]) {
    for (let y = top; y < top + length; y += gap) {
      ctx.beginPath();
      ctx.arc(x + dx, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  // bottom loop
  const steps = 5;
  for (let i = 1; i < steps; i++) {
    const a = Math.PI - (Math.PI * i) / steps;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * (strandGap / 2), top + length + Math.sin(a) * (strandGap / 2), r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawDimension(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  label: string,
  fontPx: number,
) {
  const horizontal = Math.abs(y2 - y1) < Math.abs(x2 - x1);
  const tick = fontPx * 0.45;
  ctx.save();
  ctx.strokeStyle = "#8C8072";
  ctx.fillStyle = "#5E544A";
  ctx.lineWidth = 1;
  ctx.font = `500 ${fontPx}px ui-sans-serif, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(label).width + fontPx * 0.8;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;

  ctx.beginPath();
  if (horizontal) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(cx - tw / 2, y1);
    ctx.moveTo(cx + tw / 2, y1);
    ctx.lineTo(x2, y2);
    ctx.moveTo(x1, y1 - tick);
    ctx.lineTo(x1, y1 + tick);
    ctx.moveTo(x2, y2 - tick);
    ctx.lineTo(x2, y2 + tick);
  } else {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1, cy - fontPx);
    ctx.moveTo(x1, cy + fontPx);
    ctx.lineTo(x2, y2);
    ctx.moveTo(x1 - tick, y1);
    ctx.lineTo(x1 + tick, y1);
    ctx.moveTo(x2 - tick, y2);
    ctx.lineTo(x2 + tick, y2);
  }
  ctx.stroke();
  if (horizontal) ctx.fillText(label, cx, cy);
  else {
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(label, 0, 0);
  }
  ctx.restore();
}

/* ---------- main entry ---------- */

/**
 * Renders a realistic zebra blind scene into a canvas.
 * cssW/cssH: drawing size in CSS pixels. The canvas backing store must be cssW*dpr × cssH*dpr.
 */
export function renderBlind(
  ctx: CanvasRenderingContext2D,
  cssW: number,
  cssH: number,
  dpr: number,
  input: RenderInput,
  cache: RenderCache,
): RenderMetrics {
  const { product, preview } = input;
  const layout = computeSceneLayout(input.widthIn, input.heightIn, input.mount, product, {
    showDimensions: preview.showDimensions,
    framed: true,
  });
  const b = layout.bounds;
  const s = Math.min(cssW / b.w, cssH / b.h);
  const ox = (cssW - b.w * s) / 2;
  const oy = (cssH - b.h * s) / 2;
  const px = (r: Rect): Rect => ({
    x: ox + (r.x - b.x) * s,
    y: oy + (r.y - b.y) * s,
    w: r.w * s,
    h: r.h * s,
  });

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);
  drawWall(ctx, cssW, cssH);

  const casing = px(layout.casing);
  const opening = px(layout.opening);
  const sill = px(layout.sill);
  drawCasing(ctx, casing, opening, sill, s);
  drawOutdoor(ctx, opening, s);

  const cassette = px(layout.cassette);
  const fabric = px(layout.fabric);
  const lowered = Math.min(1, Math.max(0.12, preview.lowered));
  const visH = fabric.h * lowered;
  const railH = Math.max(3, product.bottomRailHeightIn * s);
  const fx = fabric.x;
  const fy = fabric.y;
  const fw = fabric.w;

  // Blind drop shadow (shadow only — drawn from an off-screen shape)
  ctx.save();
  ctx.shadowColor = "rgba(50,35,20,0.28)";
  ctx.shadowBlur = Math.max(6, 2.2 * s);
  const off = 100000;
  ctx.shadowOffsetX = off;
  ctx.shadowOffsetY = Math.max(2, 0.6 * s);
  ctx.fillStyle = "#000";
  ctx.fillRect(fx - off, cassette.y, fw, cassette.h + visH + railH);
  ctx.restore();

  // Printed fabric, sized to the fully-lowered fabric in device pixels.
  const maxSide = 4096;
  const pxScale = Math.min(dpr, maxSide / Math.max(fw, fabric.h));
  const printW = Math.max(1, Math.round(fw * pxScale));
  const printH = Math.max(1, Math.round(fabric.h * pxScale));
  const print = buildPrint(input, printW, printH, cache);
  const ps = printH / input.heightIn; // print px per fabric inch

  // Roller blinds wind from the top: the visible part is the bottom of the fabric.
  const f0 = input.heightIn * (1 - lowered); // first visible fabric inch
  const yOf = (f: number) => fy + (f - f0) * s;
  const drawPrintSlice = (a: number, b2: number) => {
    const sy = a * ps;
    const sh = (b2 - a) * ps;
    if (sh <= 0) return;
    ctx.drawImage(print, 0, sy, printW, sh, fx, yOf(a), fw, (b2 - a) * s);
  };

  ctx.save();
  ctx.beginPath();
  ctx.rect(fx, fy, fw, visH);
  ctx.clip();

  const sheerHex = input.fabricHex;
  const meshPattern = ctx.createPattern(getMeshTexture(), "repeat");

  if (preview.flatPrint) {
    drawPrintSlice(f0, input.heightIn);
  } else {
    const O = product.bands.opaqueIn;
    const S = product.bands.sheerIn;
    const P = O + S;
    const align = Math.min(1, Math.max(0, preview.bandAlignment));
    const startK = Math.floor(f0 / P);
    for (let k = startK; k * P < input.heightIn; k++) {
      const oa = k * P;
      const ob = Math.min(oa + O, input.heightIn);
      const sa = ob;
      const sb = Math.min(oa + P, input.heightIn);

      // --- sheer band (drawn first; the opaque band above casts a shadow on it)
      if (sb > sa && sb > f0) {
        const top = Math.max(sa, f0);
        // Rear layer's opaque band peeks through from the top when closed.
        const rearEnd = sa + (sb - sa) * (1 - align);
        if (rearEnd > top) {
          drawPrintSlice(top, rearEnd);
          ctx.fillStyle = "rgba(30,20,10,0.10)";
          ctx.fillRect(fx, yOf(top), fw, (rearEnd - top) * s);
        }
        const y = yOf(top);
        const h = (sb - top) * s;
        // Front sheer veil
        ctx.globalAlpha = input.sheerOpacity * 0.7;
        ctx.fillStyle = sheerHex;
        ctx.fillRect(fx, y, fw, h);
        // Rear sheer veil over the see-through part
        if (sb > rearEnd) {
          const vy = yOf(Math.max(rearEnd, top));
          ctx.globalAlpha = input.sheerOpacity * 0.45;
          ctx.fillRect(fx, vy, fw, yOf(sb) - vy);
        }
        ctx.globalAlpha = 1;
        if (meshPattern) {
          ctx.globalAlpha = 0.22;
          ctx.fillStyle = meshPattern;
          ctx.fillRect(fx, y, fw, h);
          ctx.globalAlpha = 1;
        }
        // contact shadow under the opaque band
        const sh = Math.min(h, Math.max(2, 0.45 * s));
        const g = ctx.createLinearGradient(0, yOf(sa), 0, yOf(sa) + sh);
        g.addColorStop(0, "rgba(30,20,10,0.22)");
        g.addColorStop(1, "rgba(30,20,10,0)");
        ctx.fillStyle = g;
        ctx.fillRect(fx, yOf(sa), fw, sh);
      }

      // --- opaque printed band
      if (ob > oa && ob > f0) {
        const top = Math.max(oa, f0);
        drawPrintSlice(top, ob);
        const y = yOf(oa);
        const h = (ob - oa) * s;
        const g = ctx.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, "rgba(255,255,255,0.10)");
        g.addColorStop(0.25, "rgba(255,255,255,0)");
        g.addColorStop(0.8, "rgba(0,0,0,0)");
        g.addColorStop(1, "rgba(0,0,0,0.10)");
        ctx.fillStyle = g;
        ctx.fillRect(fx, Math.max(y, fy), fw, h);
      }
    }
  }

  // Soft side-to-side light falloff and edge definition
  const light = ctx.createLinearGradient(fx, 0, fx + fw, 0);
  light.addColorStop(0, "rgba(0,0,0,0.07)");
  light.addColorStop(0.15, "rgba(255,255,255,0.04)");
  light.addColorStop(0.6, "rgba(255,255,255,0)");
  light.addColorStop(1, "rgba(0,0,0,0.08)");
  ctx.fillStyle = light;
  ctx.fillRect(fx, fy, fw, visH);
  ctx.restore();

  if (preview.flatPrint) {
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(fx + 0.75, fy + 0.75, fw - 1.5, visH - 1.5);
    ctx.restore();
  }

  // Bottom rail
  const railY = fy + visH;
  const railMid = luminance(input.fabricHex) > 0.5 ? shade(input.fabricHex, -0.08) : shade(input.fabricHex, 0.05);
  ctx.save();
  ctx.shadowColor = "rgba(40,25,10,0.3)";
  ctx.shadowBlur = Math.max(3, 0.8 * s);
  ctx.shadowOffsetY = Math.max(1, 0.35 * s);
  const rg = ctx.createLinearGradient(0, railY, 0, railY + railH);
  rg.addColorStop(0, shade(input.fabricHex, 0.2));
  rg.addColorStop(0.5, railMid);
  rg.addColorStop(1, shade(input.fabricHex, -0.25));
  ctx.fillStyle = rg;
  roundRect(ctx, fx - 0.15 * s, railY, fw + 0.3 * s, railH, railH / 2);
  ctx.fill();
  ctx.restore();

  // Cassette / headrail
  const dark = luminance(input.fabricHex) < 0.45;
  const cg = ctx.createLinearGradient(0, cassette.y, 0, cassette.y + cassette.h);
  cg.addColorStop(0, dark ? shade(input.fabricHex, 0.12) : "#FFFFFF");
  cg.addColorStop(0.55, dark ? input.fabricHex : shade(input.fabricHex, 0.55));
  cg.addColorStop(1, dark ? shade(input.fabricHex, -0.3) : shade(input.fabricHex, -0.12));
  ctx.save();
  ctx.shadowColor = "rgba(40,25,10,0.3)";
  ctx.shadowBlur = Math.max(4, 1 * s);
  ctx.shadowOffsetY = Math.max(1, 0.4 * s);
  ctx.fillStyle = cg;
  roundRect(ctx, cassette.x - 0.2 * s, cassette.y, cassette.w + 0.4 * s, cassette.h, Math.max(2, 0.5 * s));
  ctx.fill();
  ctx.restore();
  // end caps + seam highlight
  ctx.fillStyle = dark ? "rgba(0,0,0,0.25)" : "rgba(0,0,0,0.08)";
  const cap = Math.max(2, 0.6 * s);
  ctx.fillRect(cassette.x - 0.2 * s, cassette.y + 1, cap, cassette.h - 2);
  ctx.fillRect(cassette.x + cassette.w + 0.2 * s - cap, cassette.y + 1, cap, cassette.h - 2);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(cassette.x, cassette.y + cassette.h * 0.62, cassette.w, Math.max(0.5, 0.06 * s));

  // Bead chain on the control side
  const chainX = input.controlSide === "left" ? fx + Math.max(4, 0.9 * s) : fx + fw - Math.max(4, 0.9 * s);
  const chainLen = Math.min(input.heightIn * 0.62, 54) * s;
  drawChain(ctx, chainX, cassette.y + cassette.h, chainLen, s);

  if (preview.showDimensions) {
    const fontPx = Math.max(10, Math.min(14, 1.5 * s + 6));
    const dimY = cassette.y - Math.max(fontPx, (b.h * s) * 0.03);
    drawDimension(ctx, fx, dimY, fx + fw, dimY, `${trim(input.widthIn)}" W`, fontPx);
    const right = Math.max(casing.x + casing.w, sill.x + sill.w, fx + fw);
    const dimX = right + Math.max(fontPx, (b.w * s) * 0.035);
    drawDimension(ctx, dimX, fy, dimX, fy + fabric.h, `${trim(input.heightIn)}" H`, fontPx);
  }

  return { layout, scale: s, fabricPx: fabric };
}

function trim(n: number) {
  return String(Math.round(n * 1000) / 1000);
}

/** Aspect ratio (w/h) of the full scene, so containers can size the canvas without layout shift. */
export function sceneAspect(
  widthIn: number,
  heightIn: number,
  mount: MountType,
  product: ProductConfig,
  showDimensions: boolean,
) {
  const l = computeSceneLayout(widthIn, heightIn, mount, product, { showDimensions, framed: true });
  return l.bounds.w / l.bounds.h;
}
