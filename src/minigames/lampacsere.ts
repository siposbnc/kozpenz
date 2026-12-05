/**
 * LÁMPACSERE – Elios-ügy.
 * Cseréld a világító lámpákat, és számlázd ki háromszoros áron. Csak akkor ne,
 * amikor az uniós ellenőr lámpája épp arra világít.
 */

import { VH, VW, clear, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, intRange, mulberry32 } from '../engine/rng';
import { SZIN, benne, fejlec, idoCsik, lebegoFrissit, lebegoRajzol, uzenet, type Lebego } from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

type Allapot = 'uj' | 'kesz' | 'lecserelt';

interface Lampa {
  x: number;
  y: number;
  allapot: Allapot;
  /** mennyi ideig marad cserélhető */
  ido: number;
}

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 13) | 0);

  const lampak: Lampa[] = [];
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 5; i++) {
      lampak.push({
        x: 28 + i * 58,
        y: r === 0 ? 48 : 112,
        allapot: 'uj',
        ido: 0,
      });
    }
  }

  const cel = Math.round(12 * (0.85 + ctx.nehezseg * 0.25));
  let ido = 30;
  let szamla = 0;
  let gyanu = 0;
  let kesz = false;
  let spawnCd = 0.6;
  let t = 0;
  const lebegok: Lebego[] = [];

  // ellenőr
  let ex = 40;
  let edir = 1;
  const esebesseg = 42 * (0.8 + ctx.nehezseg * 0.3);
  const kup = 58;

  function kupBan(x: number): boolean {
    return Math.abs(x - ex) < kup / 2;
  }

  function befejez(): void {
    if (kesz) return;
    kesz = true;
    const telj = clamp(szamla / cel, 0, 1.3);
    sfx(szamla >= cel ? 'gyozelem' : 'veszites');
    setTimeout(() => ctx.vege(szamla >= cel, Math.min(1, telj)), 1400);
  }

  return {
    hud: () => `Kiszámlázva: ${szamla}/${cel}   Gyanú: ${gyanu}/3`,

    update(dt) {
      lebegoFrissit(lebegok, dt);
      if (kesz) return;
      t += dt;
      ido -= dt;

      ex += edir * esebesseg * dt;
      if (ex > VW - 24) {
        ex = VW - 24;
        edir = -1;
      } else if (ex < 24) {
        ex = 24;
        edir = 1;
      }

      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawnCd = Math.max(0.3, 0.9 - ctx.nehezseg * 0.15);
        const szabad = lampak.filter((l) => l.allapot === 'uj');
        if (szabad.length > 0) {
          const l = szabad[intRange(rng, 0, szabad.length - 1)];
          l.allapot = 'kesz';
          l.ido = 2.6;
        }
      }

      for (const l of lampak) {
        if (l.allapot === 'kesz') {
          l.ido -= dt;
          if (l.ido <= 0) l.allapot = 'uj';
        }
      }

      if (ctx.input.pointer.clicked) {
        const px = ctx.input.pointer.x;
        const py = ctx.input.pointer.y;
        for (const l of lampak) {
          if (!benne(px, py, l.x - 14, l.y - 22, 28, 44)) continue;
          if (l.allapot !== 'kesz') {
            sfx('tilos');
            break;
          }
          if (kupBan(l.x)) {
            gyanu++;
            l.allapot = 'uj';
            sfx('uto');
            lebegok.push({ x: l.x, y: l.y - 24, t: 1, txt: 'ELLENŐR!', szin: SZIN.veres });
            if (gyanu >= 3) {
              befejez();
              return;
            }
          } else {
            l.allapot = 'lecserelt';
            szamla++;
            sfx('penz');
            lebegok.push({ x: l.x, y: l.y - 24, t: 0.9, txt: '×3 ÁRON', szin: SZIN.arany });
          }
          break;
        }
      }

      if (ido <= 0 || szamla >= cel) befejez();
    },

    draw() {
      clear(c, '#10131f');
      // út
      rect(c, 0, 72, VW, 22, '#23242e');
      rect(c, 0, 136, VW, 24, '#23242e');
      for (let x = 6; x < VW; x += 26) {
        rect(c, x, 82, 12, 2, '#5a5c6b');
        rect(c, x, 146, 12, 2, '#5a5c6b');
      }

      // ellenőr fénykúpja
      c.fillStyle = 'rgba(120,195,240,0.14)';
      c.fillRect(ex - kup / 2, 0, kup, VH);
      rect(c, ex - kup / 2, 0, 1, VH, '#3a6f94');
      rect(c, ex + kup / 2 - 1, 0, 1, VH, '#3a6f94');

      for (const l of lampak) {
        // oszlop
        rect(c, l.x - 1, l.y - 6, 3, 26, '#6b6f80');
        rect(c, l.x - 6, l.y + 18, 13, 3, '#4d5162');
        // lámpafej
        const szin =
          l.allapot === 'lecserelt' ? '#3a3f52' : l.allapot === 'kesz' ? '#f2c231' : '#8a8a9e';
        rect(c, l.x - 7, l.y - 14, 15, 8, szin);
        frame(c, l.x - 7, l.y - 14, 15, 8, '#0a0b12');
        if (l.allapot === 'kesz') {
          c.fillStyle = 'rgba(242,194,49,0.16)';
          c.fillRect(l.x - 16, l.y - 20, 33, 22);
          if (Math.floor(t * 5) % 2 === 0)
            textShadow(c, 'CSERE', l.x, l.y - 24, SZIN.arany, 'center', 8);
        }
        if (l.allapot === 'lecserelt') {
          textShadow(c, 'sötét', l.x, l.y - 24, '#555a6e', 'center', 8);
        }
      }

      // ellenőr figura
      rect(c, ex - 4, 96, 9, 14, '#1d4f7a');
      rect(c, ex - 3, 90, 7, 6, '#f5d6a0');
      rect(c, ex + 5, 99, 6, 4, '#78c3f0');
      textShadow(c, 'OLAF', ex, 112, SZIN.kek, 'center', 8);

      fejlec(c, 'LÁMPACSERE', `${Math.ceil(ido)} s`, SZIN.arany);
      textShadow(c, `számla: ${szamla}/${cel}`, 3, 13, SZIN.arany, 'left', 8);
      textShadow(c, `gyanú: ${'!'.repeat(gyanu)}${'.'.repeat(3 - gyanu)}`, VW - 3, 13, SZIN.veres, 'right', 8);
      idoCsik(c, ido / 30);
      lebegoRajzol(c, lebegok);

      if (kesz) {
        uzenet(
          c,
          szamla >= cel
            ? ['KISZÁMLÁZVA', `${szamla} lámpa, háromszoros áron.`]
            : ['AZ ELLENŐR LEÍRTA', `Csak ${szamla} lámpa ment át.`],
          szamla >= cel ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const LAMPACSERE: MinijatekDef = {
  id: 'lampacsere',
  nev: 'Lámpacsere',
  rovid: 'Számlázd ki a lámpát, de ne az ellenőr szeme előtt.',
  utmutato: [
    'Kattints a sárgán villogó lámpákra: ezek cserélhetők, és háromszoros áron számlázhatók.',
    'Az OLAF-ellenőr kék fénykúpjában NE cserélj – három gyanú, és véget ér.',
    'Érd el a kiszámlázási célt 30 másodperc alatt.',
  ],
  forrasId: 'elios',
  zene: 'feszult',
  touchpad: 'nincs',
  keszit,
};
