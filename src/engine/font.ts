/**
 * Szövegrajzolás a pixelszínpadra. A rendszer monospace betűjét használjuk
 * 8 px-es méretben, de a kis logikai felbontás miatt a felskálázás során
 * pixeles lesz – és közben minden magyar ékezet magától működik.
 */

const STACK = 'ui-monospace, "Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace';

export type Align = 'left' | 'center' | 'right';

export function text(
  ctx: CanvasRenderingContext2D,
  str: string,
  x: number,
  y: number,
  color = '#ffffff',
  align: Align = 'left',
  size = 8,
): void {
  ctx.font = `${size}px ${STACK}`;
  ctx.textAlign = align === 'center' ? 'center' : align === 'right' ? 'right' : 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = color;
  ctx.fillText(str, Math.round(x), Math.round(y));
}

/** Fekete körvonallal – olvasható marad mozgó háttér fölött is. */
export function textShadow(
  ctx: CanvasRenderingContext2D,
  str: string,
  x: number,
  y: number,
  color = '#ffffff',
  align: Align = 'left',
  size = 8,
): void {
  text(ctx, str, x + 1, y + 1, '#000000', align, size);
  text(ctx, str, x, y, color, align, size);
}

export function textWidth(ctx: CanvasRenderingContext2D, str: string, size = 8): number {
  ctx.font = `${size}px ${STACK}`;
  return ctx.measureText(str).width;
}

/** Sortörés adott logikai szélességre. */
export function wrap(
  ctx: CanvasRenderingContext2D,
  str: string,
  maxW: number,
  size = 8,
): string[] {
  ctx.font = `${size}px ${STACK}`;
  const words = str.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = t;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function textBlock(
  ctx: CanvasRenderingContext2D,
  str: string,
  x: number,
  y: number,
  maxW: number,
  color = '#ffffff',
  align: Align = 'left',
  size = 8,
  lineH = size + 2,
): number {
  const lines = wrap(ctx, str, maxW, size);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineH, color, align, size));
  return lines.length * lineH;
}
