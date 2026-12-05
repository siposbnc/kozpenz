/**
 * Alacsony felbontású (320x180) pixelszínpad, egész számú nagyítással.
 * Logikai koordinátákban rajzolunk; a transzformáció végzi a felskálázást,
 * simítás nélkül – ettől lesz igazi 8 bites a kép.
 */

export const VW = 320;
export const VH = 180;

export interface Stage {
  cv: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  scale: number;
  /** képernyő-koordináta → logikai koordináta */
  toLogical(clientX: number, clientY: number): { x: number; y: number };
  resize(): void;
  destroy(): void;
}

export function createStage(parentWidth: () => number): Stage {
  const cv = document.createElement('canvas');
  cv.className = 'stage-canvas';
  const ctx = cv.getContext('2d', { alpha: false })!;
  const stage: Stage = {
    cv,
    ctx,
    scale: 1,
    toLogical(clientX, clientY) {
      const r = cv.getBoundingClientRect();
      return {
        x: ((clientX - r.left) / Math.max(1, r.width)) * VW,
        y: ((clientY - r.top) / Math.max(1, r.height)) * VH,
      };
    },
    resize() {
      const avail = Math.max(160, parentWidth());
      const dpr = Math.min(3, Math.max(1, Math.round(window.devicePixelRatio || 1)));
      // egész nagyítás, hogy a pixelek ne mosódjanak el
      const s = Math.max(1, Math.floor((avail * dpr) / VW));
      stage.scale = s;
      cv.width = VW * s;
      cv.height = VH * s;
      cv.style.width = `${Math.floor((VW * s) / dpr)}px`;
      cv.style.height = `${Math.floor((VH * s) / dpr)}px`;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.imageSmoothingEnabled = false;
    },
    destroy() {
      window.removeEventListener('resize', onResize);
      cv.remove();
    },
  };
  const onResize = () => stage.resize();
  window.addEventListener('resize', onResize);
  stage.resize();
  return stage;
}

/** Teljes képernyő kitöltése egy színnel (logikai méretben). */
export function clear(ctx: CanvasRenderingContext2D, color = '#000'): void {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, VW, VH);
}

export function rect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

export function frame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  t = 1,
): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), t);
  ctx.fillRect(Math.round(x), Math.round(y + h - t), Math.round(w), t);
  ctx.fillRect(Math.round(x), Math.round(y), t, Math.round(h));
  ctx.fillRect(Math.round(x + w - t), Math.round(y), t, Math.round(h));
}
