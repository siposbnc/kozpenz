/**
 * STADION FELCSÚTON – elhelyezési feladvány.
 * A lelátónak a pálya mellé kell kerülnie, a faluban viszont házak vannak.
 * A kisajátítás megy, de a lakossági tűrés véges.
 */

import { VH, VW, clear, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, intRange, mulberry32 } from '../engine/rng';
import { SZIN, fejlec, idoCsik, lebegoFrissit, lebegoRajzol, uzenet, type Lebego } from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

const KOL = 10;
const SOR = 6;
const CW = 30;
const CH = 22;
const X0 = 10;
const Y0 = 29;

type Tartalom = 'ures' | 'haz' | 'templom' | 'fa' | 'palya' | 'lelato';

const HELY_PER_LELATO = 800;

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 31) | 0);

  const rács: Tartalom[] = new Array(KOL * SOR).fill('ures');
  const idx = (x: number, y: number) => y * KOL + x;

  // pálya a közepén
  for (let y = 2; y <= 3; y++) for (let x = 3; x <= 6; x++) rács[idx(x, y)] = 'palya';

  // falu
  const hazakSzama = 12;
  let rakva = 0;
  let proba = 0;
  while (rakva < hazakSzama && proba < 300) {
    proba++;
    const x = intRange(rng, 0, KOL - 1);
    const y = intRange(rng, 0, SOR - 1);
    if (rács[idx(x, y)] !== 'ures') continue;
    rács[idx(x, y)] = 'haz';
    rakva++;
  }
  // templom (nem bontható)
  for (let i = 0; i < 2; i++) {
    for (let p = 0; p < 60; p++) {
      const x = intRange(rng, 0, KOL - 1);
      const y = intRange(rng, 0, SOR - 1);
      if (rács[idx(x, y)] === 'ures' || rács[idx(x, y)] === 'haz') {
        rács[idx(x, y)] = 'templom';
        break;
      }
    }
  }
  for (let i = 0; i < 5; i++) {
    for (let p = 0; p < 60; p++) {
      const x = intRange(rng, 0, KOL - 1);
      const y = intRange(rng, 0, SOR - 1);
      if (rács[idx(x, y)] === 'ures') {
        rács[idx(x, y)] = 'fa';
        break;
      }
    }
  }

  const celLelato = 5;
  const celKapacitas = celLelato * HELY_PER_LELATO;
  const turesKeret = Math.max(3, 6 - Math.round(ctx.nehezseg));
  let tures = turesKeret;
  let lelatok = 0;
  let ido = 45;
  let kesz = false;
  let gyozott = false;
  let t = 0;
  const lebegok: Lebego[] = [];

  function szomszedPalyaVagyLelato(x: number, y: number): boolean {
    const sz: Array<[number, number]> = [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ];
    return sz.some(([sx, sy]) => {
      if (sx < 0 || sy < 0 || sx >= KOL || sy >= SOR) return false;
      const v = rács[idx(sx, sy)];
      return v === 'palya' || v === 'lelato';
    });
  }

  function rakhato(gx: number, gy: number): { ok: boolean; bontas: number; ok_ok: string } {
    if (gx < 0 || gy < 0 || gx + 1 >= KOL || gy + 1 >= SOR)
      return { ok: false, bontas: 0, ok_ok: 'kilóg a faluból' };
    let bontas = 0;
    let csatlakozik = false;
    for (let dy = 0; dy < 2; dy++) {
      for (let dx = 0; dx < 2; dx++) {
        const v = rács[idx(gx + dx, gy + dy)];
        if (v === 'palya') return { ok: false, bontas: 0, ok_ok: 'a pályára nem lehet' };
        if (v === 'templom') return { ok: false, bontas: 0, ok_ok: 'a templomot nem bontjuk' };
        if (v === 'lelato') return { ok: false, bontas: 0, ok_ok: 'ott már van lelátó' };
        if (v === 'haz') bontas++;
        if (szomszedPalyaVagyLelato(gx + dx, gy + dy)) csatlakozik = true;
      }
    }
    if (!csatlakozik)
      return { ok: false, bontas, ok_ok: 'a lelátónak a pályához kell kapcsolódnia' };
    if (bontas > tures) return { ok: false, bontas, ok_ok: 'nincs ennyi lakossági tűrés' };
    return { ok: true, bontas, ok_ok: '' };
  }

  function befejez(win: boolean): void {
    if (kesz) return;
    kesz = true;
    gyozott = win;
    sfx(win ? 'gyozelem' : 'veszites');
    const telj = win
      ? clamp(0.55 + (tures / turesKeret) * 0.25 + (ido / 45) * 0.2, 0.35, 1)
      : clamp(lelatok / celLelato * 0.45, 0, 0.45);
    setTimeout(() => ctx.vege(win, telj), 1400);
  }

  return {
    hud: () =>
      `Kapacitás: ${lelatok * HELY_PER_LELATO}/${celKapacitas} · tűrés: ${tures}/${turesKeret}`,

    update(dt) {
      lebegoFrissit(lebegok, dt);
      if (kesz) return;
      t += dt;
      ido -= dt;

      if (ctx.input.pointer.clicked) {
        const gx = Math.floor((ctx.input.pointer.x - X0) / CW);
        const gy = Math.floor((ctx.input.pointer.y - Y0) / CH);
        const r = rakhato(gx, gy);
        if (r.ok) {
          for (let dy = 0; dy < 2; dy++)
            for (let dx = 0; dx < 2; dx++) rács[idx(gx + dx, gy + dy)] = 'lelato';
          tures -= r.bontas;
          lelatok++;
          sfx('vesz');
          if (r.bontas > 0)
            lebegok.push({
              x: X0 + gx * CW + CW,
              y: Y0 + gy * CH,
              t: 1,
              txt: `−${r.bontas} tűrés`,
              szin: SZIN.veres,
            });
        } else {
          sfx('tilos');
          lebegok.push({
            x: VW / 2,
            y: VH - 30,
            t: 1.1,
            txt: r.ok_ok,
            szin: SZIN.veres,
          });
        }
      }

      if (lelatok >= celLelato) befejez(true);
      else if (ido <= 0) befejez(false);
    },

    draw() {
      clear(c, '#11200f');
      rect(c, 0, Y0 - 8, VW, SOR * CH + 16, '#16280f');

      for (let y = 0; y < SOR; y++) {
        for (let x = 0; x < KOL; x++) {
          const px = X0 + x * CW;
          const py = Y0 + y * CH;
          const v = rács[idx(x, y)];
          rect(c, px, py, CW - 1, CH - 1, '#1e3a18');
          if (v === 'palya') {
            rect(c, px, py, CW - 1, CH - 1, '#2f7a46');
            rect(c, px + 2, py + 2, CW - 5, CH - 5, '#388a50');
          } else if (v === 'haz') {
            rect(c, px + 4, py + 7, CW - 9, CH - 10, '#c9c2b0');
            rect(c, px + 2, py + 3, CW - 5, 5, '#9b1c2e');
            rect(c, px + 10, py + 12, 5, 7, '#5a3a1a');
          } else if (v === 'templom') {
            rect(c, px + 7, py + 5, CW - 15, CH - 8, '#e8e8f0');
            rect(c, px + 12, py + 1, 3, 5, '#f2c231');
            rect(c, px + 11, py + 2, 5, 1, '#f2c231');
          } else if (v === 'fa') {
            rect(c, px + 13, py + 12, 3, 7, '#5a3a1a');
            rect(c, px + 8, py + 4, 13, 9, '#2f7a46');
          } else if (v === 'lelato') {
            rect(c, px, py, CW - 1, CH - 1, '#3a3f63');
            for (let i = 0; i < 3; i++)
              rect(c, px + 2, py + 3 + i * 5, CW - 5, 3, i % 2 === 0 ? '#f0872a' : '#e8e8f0');
          }
          frame(c, px, py, CW - 1, CH - 1, '#0d1a0b');
        }
      }

      // szellemkép
      if (!kesz) {
        const gx = Math.floor((ctx.input.pointer.x - X0) / CW);
        const gy = Math.floor((ctx.input.pointer.y - Y0) / CH);
        if (gx >= -1 && gy >= -1 && gx < KOL && gy < SOR) {
          const r = rakhato(gx, gy);
          c.fillStyle = r.ok ? 'rgba(240,135,42,0.45)' : 'rgba(209,58,58,0.3)';
          c.fillRect(X0 + gx * CW, Y0 + gy * CH, CW * 2 - 1, CH * 2 - 1);
        }
      }

      fejlec(c, 'STADIONÉPÍTÉS', `${Math.ceil(ido)} s`, SZIN.arany);
      textShadow(
        c,
        `kapacitás: ${lelatok * HELY_PER_LELATO} / ${celKapacitas}`,
        3,
        14,
        SZIN.arany,
        'left',
        8,
      );
      textShadow(
        c,
        `lakossági tűrés: ${'■'.repeat(tures)}${'□'.repeat(turesKeret - tures)}`,
        VW - 3,
        14,
        tures > 0 ? SZIN.fu : SZIN.veres,
        'right',
        8,
      );
      textShadow(c, 'Kattints: 2×2 lelátó a pálya mellé', VW / 2, VH - 14, SZIN.feher, 'center', 8);
      idoCsik(c, ido / 45);
      lebegoRajzol(c, lebegok);

      if (kesz) {
        uzenet(
          c,
          gyozott
            ? ['ÁTADÁSRA KÉSZ', `${celKapacitas} ülőhely egy faluban.`]
            : ['A PROJEKT ELAKADT', `Csak ${lelatok * HELY_PER_LELATO} ülőhely épült meg.`],
          gyozott ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const STADION: MinijatekDef = {
  id: 'stadion',
  nev: 'Stadion Felcsúton',
  rovid: 'Illeszd a lelátót a falu házai közé.',
  utmutato: [
    'Kattintással 2×2-es lelátót építesz. A lelátónak a pályához vagy másik lelátóhoz kell kapcsolódnia.',
    'A házak bonthatók, de minden ház egy lakossági tűrésbe kerül. A templom nem bontható.',
    'Öt lelátó kell a célkapacitáshoz.',
  ],
  forrasId: 'pancho',
  zene: 'meta',
  touchpad: 'nincs',
  keszit,
};
