/** Minijátékokon átnyúló apró rajz- és logikai segédek. */

import { VH, VW, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';

export const SZIN = {
  eg: '#1b2a4a',
  ejszaka: '#0d1326',
  fold: '#5a3a1a',
  foldVilagos: '#7a4a2b',
  fu: '#2f7a46',
  fuMely: '#184a2b',
  arany: '#f2c231',
  veres: '#d13a3a',
  feher: '#e9ecf7',
  szurke: '#8a8a9e',
  kek: '#4a90d9',
  narancs: '#f0872a',
  beton: '#c9c2b0',
  panel: '#151726',
} as const;

/** Felső sáv: cím balra, idő/pont jobbra. */
export function fejlec(
  ctx: CanvasRenderingContext2D,
  bal: string,
  jobb: string,
  szin: string = SZIN.arany,
): void {
  rect(ctx, 0, 0, VW, 12, '#00000099');
  textShadow(ctx, bal, 3, 2, szin, 'left', 8);
  textShadow(ctx, jobb, VW - 3, 2, SZIN.feher, 'right', 8);
}

/** Visszaszámláló csík a kép alján. */
export function idoCsik(
  ctx: CanvasRenderingContext2D,
  arany: number,
  szin: string = SZIN.narancs,
): void {
  rect(ctx, 0, VH - 4, VW, 4, '#000');
  rect(ctx, 0, VH - 4, Math.max(0, VW * arany), 4, szin);
}

/** Középre írt, keretezett üzenet. */
export function uzenet(
  ctx: CanvasRenderingContext2D,
  sorok: string[],
  szin: string = SZIN.feher,
): void {
  const h = sorok.length * 11 + 14;
  const y = Math.floor(VH / 2 - h / 2);
  rect(ctx, 24, y, VW - 48, h, '#000000cc');
  frame(ctx, 24, y, VW - 48, h, szin);
  sorok.forEach((s, i) =>
    textShadow(ctx, s, VW / 2, y + 8 + i * 11, i === 0 ? szin : SZIN.feher, 'center', 8),
  );
}

/** Lebegő szöveg (pl. „+1,2 Mrd”) kezelése. */
export interface Lebego {
  x: number;
  y: number;
  t: number;
  txt: string;
  szin: string;
}

export function lebegoFrissit(list: Lebego[], dt: number): void {
  for (const l of list) {
    l.t -= dt;
    l.y -= dt * 18;
  }
  for (let i = list.length - 1; i >= 0; i--) if (list[i].t <= 0) list.splice(i, 1);
}

export function lebegoRajzol(ctx: CanvasRenderingContext2D, list: Lebego[]): void {
  for (const l of list) textShadow(ctx, l.txt, l.x, l.y, l.szin, 'center', 8);
}

/** Egyszerű téglalap-találat teszt. */
export function benne(
  px: number,
  py: number,
  x: number,
  y: number,
  w: number,
  h: number,
): boolean {
  return px >= x && px <= x + w && py >= y && py <= y + h;
}

/** 0..1 teljesítmény -> csillagos szöveg. */
export function teljesitmenySzoveg(t: number): string {
  if (t >= 0.95) return 'HIBÁTLAN';
  if (t >= 0.75) return 'KIVÁLÓ';
  if (t >= 0.5) return 'ELFOGADHATÓ';
  if (t >= 0.25) return 'GYENGE';
  return 'KATASZTRÓFA';
}
