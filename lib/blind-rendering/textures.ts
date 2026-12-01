/** Procedurally generated fabric textures, created once and reused. */

let weave: HTMLCanvasElement | null = null;
let mesh: HTMLCanvasElement | null = null;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Opaque fabric weave: fine noise + faint horizontal/vertical threads. Grey around 128 for overlay blending. */
export function getWeaveTexture(): HTMLCanvasElement {
  if (weave) return weave;
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const rand = seeded(42);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const thread = (y % 3 === 0 ? 10 : 0) + (x % 4 === 0 ? 6 : 0);
      const v = 128 + (rand() - 0.5) * 34 - thread;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  weave = c;
  return c;
}

/** Sheer voile: fine vertical threads with a faint cross weave, on transparent background. */
export function getMeshTexture(): HTMLCanvasElement {
  if (mesh) return mesh;
  const size = 6;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(0, 0, 1, size);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(0, 0, size, 1);
  ctx.fillStyle = "rgba(0,0,0,0.06)";
  ctx.fillRect(3, 0, 1, size);
  mesh = c;
  return c;
}
