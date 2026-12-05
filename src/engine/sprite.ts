/**
 * Kódból generált pixelgrafika – nincs képfájl.
 * Egy sprite sorokból (stringek) és palettából áll; a karakter a palettakulcs,
 * a '.' átlátszó. A raszterizálás egyszer történik egy offscreen canvasra,
 * utána drawImage-dzsel bármekkorára nagyítható (nearest neighbour).
 */

export type Palette = Record<string, string>;

/** Közös NES-hangulatú paletta. Minden sprite ezt használja, ha nem ad sajátot. */
export const PAL: Palette = {
  '0': '#000000',
  '1': '#ffffff',
  '2': '#d94f2b', // vörös
  '3': '#f2a33c', // narancs
  '4': '#3fa95c', // zöld
  '5': '#4a90d9', // kék
  '6': '#f5d6a0', // bőrszín
  '7': '#3b3b4f', // sötétszürke
  '8': '#8a8a9e', // szürke
  '9': '#f2c231', // arany
  a: '#7a4a2b', // barna
  b: '#184a2b', // sötétzöld
  c: '#e8e8f0', // világos
  d: '#9b1c2e', // sötétvörös
  e: '#1b2a4a', // éjkék
  f: '#5a3a1a', // sötétbarna
  g: '#2a2d47', // panelkék
  h: '#6b4f8f', // lila
  i: '#c9c2b0', // beton
  j: '#78c3f0', // világoskék
};

export interface Sprite {
  canvas: HTMLCanvasElement;
  w: number;
  h: number;
}

const cache = new Map<string, Sprite>();

export function makeSprite(rows: readonly string[], pal: Palette = PAL, key?: string): Sprite {
  if (key) {
    const hit = cache.get(key);
    if (hit) return hit;
  }
  const h = rows.length;
  const w = rows.reduce((m, r) => Math.max(m, r.length), 0);
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, w);
  cv.height = Math.max(1, h);
  const ctx = cv.getContext('2d')!;
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = pal[ch];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  const sp: Sprite = { canvas: cv, w: cv.width, h: cv.height };
  if (key) cache.set(key, sp);
  return sp;
}

/** Sprite kirajzolása egy kontextusra, egész számú nagyítással. */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  sp: Sprite,
  x: number,
  y: number,
  scale = 1,
  flipX = false,
): void {
  if (!flipX) {
    ctx.drawImage(sp.canvas, Math.round(x), Math.round(y), sp.w * scale, sp.h * scale);
    return;
  }
  ctx.save();
  ctx.translate(Math.round(x) + sp.w * scale, Math.round(y));
  ctx.scale(-1, 1);
  ctx.drawImage(sp.canvas, 0, 0, sp.w * scale, sp.h * scale);
  ctx.restore();
}

/**
 * Önálló, DOM-ba illeszthető canvas elem egy sprite-ból – ezt használják
 * a menü-panelek ikonként (így a pixelgrafika mindenhol ugyanaz).
 */
export function spriteEl(rows: readonly string[], scale = 2, pal: Palette = PAL): HTMLCanvasElement {
  const sp = makeSprite(rows, pal);
  const cv = document.createElement('canvas');
  cv.width = sp.w * scale;
  cv.height = sp.h * scale;
  cv.className = 'ico';
  const ctx = cv.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sp.canvas, 0, 0, cv.width, cv.height);
  return cv;
}
