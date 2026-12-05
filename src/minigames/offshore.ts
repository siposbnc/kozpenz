/**
 * OFFSHORE FUTÁR – a pénz útja.
 * Végy fel minden csomagot a postafiók-cégeknél, aztán ki a kijáraton,
 * mielőtt az auditorok elkapnak. A pénz nem eltűnik, csak világot látni megy.
 */

import { VW, clear, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, intRange, mulberry32, shuffle } from '../engine/rng';
import { SZIN, fejlec, idoCsik, uzenet } from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

const T = 20;
const KOL = 16;
const SOR = 9;

const PALYA = [
  '################',
  '#P..#....#....c#',
  '#.#.#.##.#.##.##',
  '#.#...#..#..#..#',
  '#.####.####.#.##',
  '#c...#....#..c.#',
  '##.#.#.##.#.##.#',
  '#..#.c..#....#E#',
  '################',
];

interface Lepo {
  cx: number;
  cy: number;
  px: number;
  py: number;
  dx: number;
  dy: number;
  seb: number;
}

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 23) | 0);

  const falak: boolean[][] = [];
  const csomagok: Array<{ cx: number; cy: number; megvan: boolean }> = [];
  let start = { cx: 1, cy: 1 };
  let kijarat = { cx: 14, cy: 7 };

  for (let y = 0; y < SOR; y++) {
    const row = PALYA[y] ?? '################';
    falak[y] = [];
    for (let x = 0; x < KOL; x++) {
      const ch = row[x] ?? '#';
      falak[y][x] = ch === '#';
      if (ch === 'P') start = { cx: x, cy: y };
      if (ch === 'E') kijarat = { cx: x, cy: y };
      if (ch === 'c') csomagok.push({ cx: x, cy: y, megvan: false });
    }
  }

  const fal = (x: number, y: number) => x < 0 || y < 0 || x >= KOL || y >= SOR || falak[y][x];

  const jatekos: Lepo = {
    cx: start.cx,
    cy: start.cy,
    px: start.cx * T + T / 2,
    py: start.cy * T + T / 2,
    dx: 0,
    dy: 0,
    seb: 86,
  };

  const auditorHelyek = shuffle(
    [
      { cx: 8, cy: 1 },
      { cx: 3, cy: 5 },
      { cx: 12, cy: 3 },
      { cx: 6, cy: 7 },
    ],
    rng,
  ).slice(0, ctx.nehezseg >= 1.3 ? 4 : 3);

  const auditorok: Lepo[] = auditorHelyek.map((h) => ({
    cx: h.cx,
    cy: h.cy,
    px: h.cx * T + T / 2,
    py: h.cy * T + T / 2,
    dx: 0,
    dy: 0,
    seb: 46 * (0.85 + ctx.nehezseg * 0.2),
  }));

  let ido = 42;
  let eletek = 3;
  let serthetetlen = 0;
  let kesz = false;
  let gyozott = false;
  let t = 0;

  function lepteto(l: Lepo, dt: number, valaszt: (l: Lepo) => void): void {
    const celX = l.cx * T + T / 2;
    const celY = l.cy * T + T / 2;
    const d = Math.abs(l.px - celX) + Math.abs(l.py - celY);
    if (d < 0.9) {
      l.px = celX;
      l.py = celY;
      valaszt(l);
      if (l.dx !== 0 || l.dy !== 0) {
        const nx = l.cx + l.dx;
        const ny = l.cy + l.dy;
        if (!fal(nx, ny)) {
          l.cx = nx;
          l.cy = ny;
        } else {
          l.dx = 0;
          l.dy = 0;
        }
      }
    }
    const tx = l.cx * T + T / 2;
    const ty = l.cy * T + T / 2;
    const mx = Math.sign(tx - l.px);
    const my = Math.sign(ty - l.py);
    l.px += mx * l.seb * dt;
    l.py += my * l.seb * dt;
    if (Math.sign(tx - l.px) !== mx) l.px = tx;
    if (Math.sign(ty - l.py) !== my) l.py = ty;
  }

  function befejez(win: boolean): void {
    if (kesz) return;
    kesz = true;
    gyozott = win;
    sfx(win ? 'gyozelem' : 'veszites');
    const megvan = csomagok.filter((cs) => cs.megvan).length;
    const telj = win
      ? clamp(0.5 + (eletek / 3) * 0.3 + (ido / 42) * 0.2, 0.3, 1)
      : clamp(megvan / Math.max(1, csomagok.length) * 0.45, 0, 0.45);
    setTimeout(() => ctx.vege(win, telj), 1400);
  }

  return {
    hud: () =>
      `Csomag: ${csomagok.filter((cs) => cs.megvan).length}/${csomagok.length} · ♥${eletek}`,

    update(dt) {
      if (kesz) return;
      t += dt;
      ido -= dt;
      if (serthetetlen > 0) serthetetlen -= dt;

      lepteto(jatekos, dt, (l) => {
        if (ctx.input.held('left') && !fal(l.cx - 1, l.cy)) {
          l.dx = -1;
          l.dy = 0;
        } else if (ctx.input.held('right') && !fal(l.cx + 1, l.cy)) {
          l.dx = 1;
          l.dy = 0;
        } else if (ctx.input.held('up') && !fal(l.cx, l.cy - 1)) {
          l.dx = 0;
          l.dy = -1;
        } else if (ctx.input.held('down') && !fal(l.cx, l.cy + 1)) {
          l.dx = 0;
          l.dy = 1;
        } else if (fal(l.cx + l.dx, l.cy + l.dy)) {
          l.dx = 0;
          l.dy = 0;
        }
      });

      for (const a of auditorok) {
        lepteto(a, dt, (l) => {
          const lehet: Array<[number, number]> = [];
          if (!fal(l.cx - 1, l.cy)) lehet.push([-1, 0]);
          if (!fal(l.cx + 1, l.cy)) lehet.push([1, 0]);
          if (!fal(l.cx, l.cy - 1)) lehet.push([0, -1]);
          if (!fal(l.cx, l.cy + 1)) lehet.push([0, 1]);
          if (lehet.length === 0) return;
          // ne forduljon vissza, ha van más út
          const elore = lehet.filter(([dx, dy]) => !(dx === -l.dx && dy === -l.dy));
          const pool = elore.length > 0 ? elore : lehet;
          // kis esély a játékos felé fordulni
          if (Math.random() < 0.35) {
            pool.sort(
              (p, q) =>
                Math.abs(l.cx + p[0] - jatekos.cx) +
                Math.abs(l.cy + p[1] - jatekos.cy) -
                (Math.abs(l.cx + q[0] - jatekos.cx) + Math.abs(l.cy + q[1] - jatekos.cy)),
            );
            const v = pool[0];
            l.dx = v[0];
            l.dy = v[1];
          } else {
            const v = pool[intRange(rng, 0, pool.length - 1)];
            l.dx = v[0];
            l.dy = v[1];
          }
        });
      }

      // csomagfelvétel
      for (const cs of csomagok) {
        if (!cs.megvan && cs.cx === jatekos.cx && cs.cy === jatekos.cy) {
          cs.megvan = true;
          sfx('penz');
        }
      }

      // ütközés
      if (serthetetlen <= 0) {
        for (const a of auditorok) {
          if (Math.hypot(a.px - jatekos.px, a.py - jatekos.py) < 11) {
            eletek--;
            serthetetlen = 1.6;
            sfx('uto');
            jatekos.cx = start.cx;
            jatekos.cy = start.cy;
            jatekos.px = start.cx * T + T / 2;
            jatekos.py = start.cy * T + T / 2;
            jatekos.dx = 0;
            jatekos.dy = 0;
            if (eletek <= 0) {
              befejez(false);
              return;
            }
            break;
          }
        }
      }

      const mind = csomagok.every((cs) => cs.megvan);
      if (mind && jatekos.cx === kijarat.cx && jatekos.cy === kijarat.cy) {
        befejez(true);
        return;
      }
      if (ido <= 0) befejez(false);
    },

    draw() {
      clear(c, '#0c0f1a');

      for (let y = 0; y < SOR; y++) {
        for (let x = 0; x < KOL; x++) {
          const px = x * T;
          const py = y * T;
          if (falak[y][x]) {
            rect(c, px, py, T, T, '#060810');
            rect(c, px + 2, py + 2, T - 4, T - 4, '#1a1f3d');
            rect(c, px + 2, py + 2, T - 4, 2, '#2e3666');
          } else {
            rect(c, px, py, T, T, '#0f1830');
            rect(c, px + T / 2 - 1, py + T / 2 - 1, 2, 2, '#23325c');
          }
        }
      }

      // kijárat
      const mind = csomagok.every((cs) => cs.megvan);
      const kx = kijarat.cx * T;
      const ky = kijarat.cy * T;
      rect(c, kx, ky, T, T, mind ? '#2f7a46' : '#4a2030');
      frame(c, kx, ky, T, T, mind ? '#7fd79b' : SZIN.veres);
      textShadow(c, mind ? 'KI' : 'ZÁR', kx + T / 2, ky + 6, SZIN.feher, 'center', 8);

      // csomagok
      for (const cs of csomagok) {
        if (cs.megvan) continue;
        const px = cs.cx * T + T / 2;
        const py = cs.cy * T + T / 2;
        const bob = Math.sin(t * 5 + cs.cx) * 1.5;
        rect(c, px - 6, py - 4 + bob, 12, 9, SZIN.arany);
        frame(c, px - 6, py - 4 + bob, 12, 9, '#6b5410');
        rect(c, px - 1, py - 4 + bob, 2, 9, '#6b5410');
      }

      // auditorok
      for (const a of auditorok) {
        rect(c, a.px - 5, a.py - 7, 10, 13, '#1d4f7a');
        rect(c, a.px - 4, a.py - 11, 8, 5, '#f5d6a0');
        rect(c, a.px + 4, a.py - 4, 5, 4, '#c9c2b0');
      }

      // játékos
      if (!(serthetetlen > 0 && Math.floor(t * 12) % 2 === 0)) {
        rect(c, jatekos.px - 6, jatekos.py - 5, 12, 10, '#7a4a2b');
        frame(c, jatekos.px - 6, jatekos.py - 5, 12, 10, '#3b2410');
        rect(c, jatekos.px - 2, jatekos.py - 8, 4, 3, '#3b2410');
      }

      fejlec(
        c,
        'OFFSHORE FUTÁR',
        `${Math.ceil(ido)} s   csomag ${csomagok.filter((cs) => cs.megvan).length}/${csomagok.length}`,
        SZIN.arany,
      );
      for (let i = 0; i < eletek; i++) rect(c, VW - 10 - i * 8, 14, 6, 6, SZIN.veres);
      idoCsik(c, ido / 42);

      if (kesz) {
        uzenet(
          c,
          gyozott
            ? ['MEGÉRKEZETT', 'A pénz kiköltözött. Teljesen legális.']
            : ['AZ AUDITOR ELKAPTA', 'A konténer a kikötőben marad.'],
          gyozott ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const OFFSHORE: MinijatekDef = {
  id: 'offshore',
  nev: 'Offshore futár',
  rovid: 'Vidd ki a csomagokat a labirintuson át.',
  utmutato: [
    'Nyilakkal (vagy a gombokkal) mozogsz. Vedd fel az összes arany csomagot.',
    'Ha minden csomag nálad van, a kijárat kinyílik.',
    'Az auditorok elkapása életbe kerül – háromból.',
  ],
  forrasId: 'mnb_alapitvany',
  zene: 'hajsza',
  touchpad: 'irany',
  keszit,
};
