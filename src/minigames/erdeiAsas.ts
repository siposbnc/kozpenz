/**
 * ERDEI ÁSÁS – Seszták-ügy.
 * Első szakasz: elrejted a bödönöket az erdőben. Második szakasz: ki kell ásnod
 * őket, mielőtt a nyomozók odaérnek. A fák egyformák, a memóriád nem.
 */

import { VH, VW, clear, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, intRange, mulberry32 } from '../engine/rng';
import { S } from '../state/gameState';
import {
  SZIN,
  benne,
  fejlec,
  idoCsik,
  lebegoFrissit,
  lebegoRajzol,
  uzenet,
  type Lebego,
} from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

const KOL = 8;
const SOR = 4;
const TW = 34;
const TH = 32;
const X0 = Math.floor((VW - KOL * TW) / 2);
const Y0 = 22;

interface Mezo {
  enyem: boolean;
  kiasva: boolean;
  elvitte: boolean;
  /** nyomozó ásás előrehaladása 0..1, -1 = nincs */
  nyomozo: number;
  /** fa-variáció a rajzhoz */
  v: number;
}

type Szakasz = 'rejt' | 'as' | 'kesz';

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 7) | 0);
  const bodonPlusz = S.haver['sesztak'] ?? 0;
  const osszBodon = clamp(5 + bodonPlusz, 5, 10);

  const mezok: Mezo[] = Array.from({ length: KOL * SOR }, () => ({
    enyem: false,
    kiasva: false,
    elvitte: false,
    nyomozo: -1,
    v: intRange(rng, 0, 2),
  }));

  const REJT_IDO = 9;
  let szakasz: Szakasz = 'rejt';
  let ido = REJT_IDO;
  let elrejtve = 0;
  let megszerzett = 0;
  let asasCd = 0;
  let nyomozoCd = 2.2;
  let villan = 0;
  let villanIdx = -1;
  const lebegok: Lebego[] = [];
  let kesz = false;

  const nyomozoSebesseg = 1 / (1.9 / ctx.nehezseg);
  const nyomozoGyakorisag = Math.max(0.7, 1.9 / ctx.nehezseg);

  function mezoIndex(px: number, py: number): number {
    for (let i = 0; i < mezok.length; i++) {
      const x = X0 + (i % KOL) * TW;
      const y = Y0 + Math.floor(i / KOL) * TH;
      if (benne(px, py, x, y, TW - 2, TH - 2)) return i;
    }
    return -1;
  }

  function befejez(): void {
    if (kesz) return;
    kesz = true;
    szakasz = 'kesz';
    const t = megszerzett / osszBodon;
    setTimeout(() => ctx.vege(t >= 0.5, t), 1400);
  }

  return {
    hud: () =>
      szakasz === 'rejt'
        ? `Elrejtve: ${elrejtve}/${osszBodon}`
        : `Megszerzett bödön: ${megszerzett}/${osszBodon}`,

    update(dt) {
      lebegoFrissit(lebegok, dt);
      if (villan > 0) villan -= dt;
      if (kesz) return;

      ido -= dt;

      if (szakasz === 'rejt') {
        if (ctx.input.pointer.clicked) {
          const i = mezoIndex(ctx.input.pointer.x, ctx.input.pointer.y);
          if (i >= 0 && !mezok[i].enyem && elrejtve < osszBodon) {
            mezok[i].enyem = true;
            elrejtve++;
            villan = 0.35;
            villanIdx = i;
            sfx('as');
            if (elrejtve >= osszBodon) ido = Math.min(ido, 1.2);
          }
        }
        if (ido <= 0) {
          // aki nem rejtett el mindent, annak a maradék véletlen helyre kerül
          while (elrejtve < osszBodon) {
            const i = intRange(rng, 0, mezok.length - 1);
            if (!mezok[i].enyem) {
              mezok[i].enyem = true;
              elrejtve++;
            }
          }
          szakasz = 'as';
          ido = 22;
          sfx('riaszto');
        }
        return;
      }

      // --- ásás szakasz ---
      asasCd = Math.max(0, asasCd - dt);
      nyomozoCd -= dt;

      if (nyomozoCd <= 0) {
        nyomozoCd = nyomozoGyakorisag;
        const szabad = mezok
          .map((m, i) => ({ m, i }))
          .filter((o) => !o.m.kiasva && !o.m.elvitte && o.m.nyomozo < 0);
        if (szabad.length > 0) {
          // a nyomozók kicsit "szimatolnak": nagyobb eséllyel igazi helyre mennek
          const sajat = szabad.filter((o) => o.m.enyem);
          const cel =
            sajat.length > 0 && Math.random() < 0.45
              ? sajat[intRange(rng, 0, sajat.length - 1)]
              : szabad[intRange(rng, 0, szabad.length - 1)];
          cel.m.nyomozo = 0;
        }
      }

      for (const m of mezok) {
        if (m.nyomozo >= 0 && !m.kiasva && !m.elvitte) {
          m.nyomozo += nyomozoSebesseg * dt;
          if (m.nyomozo >= 1) {
            m.nyomozo = -1;
            m.kiasva = true;
            if (m.enyem) {
              m.elvitte = true;
              sfx('uto');
            }
          }
        }
      }

      if (ctx.input.pointer.clicked && asasCd <= 0) {
        const i = mezoIndex(ctx.input.pointer.x, ctx.input.pointer.y);
        if (i >= 0 && !mezok[i].kiasva) {
          mezok[i].kiasva = true;
          mezok[i].nyomozo = -1;
          asasCd = 0.3;
          if (mezok[i].enyem) {
            megszerzett++;
            sfx('penz');
            lebegok.push({
              x: X0 + (i % KOL) * TW + TW / 2,
              y: Y0 + Math.floor(i / KOL) * TH,
              t: 0.9,
              txt: 'BÖDÖN!',
              szin: SZIN.arany,
            });
          } else {
            sfx('as');
            lebegok.push({
              x: X0 + (i % KOL) * TW + TW / 2,
              y: Y0 + Math.floor(i / KOL) * TH,
              t: 0.6,
              txt: 'üres',
              szin: SZIN.szurke,
            });
          }
        }
      }

      const hatra = mezok.filter((m) => m.enyem && !m.kiasva).length;
      if (ido <= 0 || hatra === 0) befejez();
    },

    draw() {
      clear(c, SZIN.ejszaka);
      // talaj
      rect(c, 0, Y0 - 6, VW, VH - Y0, '#1a2a18');

      for (let i = 0; i < mezok.length; i++) {
        const m = mezok[i];
        const x = X0 + (i % KOL) * TW;
        const y = Y0 + Math.floor(i / KOL) * TH;
        const w = TW - 2;
        const h = TH - 2;

        if (m.kiasva) {
          rect(c, x, y, w, h, '#2a1d10');
          rect(c, x + 6, y + h - 14, w - 12, 11, '#120c06');
          if (m.elvitte) {
            textShadow(c, '×', x + w / 2, y + 6, SZIN.veres, 'center', 8);
            textShadow(c, 'LEFOGLALVA', x + w / 2, y + h - 12, SZIN.veres, 'center', 8);
          } else if (m.enyem) {
            rect(c, x + 9, y + h - 13, w - 18, 9, SZIN.arany);
          }
        } else {
          // bokros erdőfolt
          rect(c, x, y, w, h, m.v === 0 ? '#203a22' : m.v === 1 ? '#1b3a2c' : '#243a1e');
          rect(c, x + 4 + m.v, y + 5, 5, 5, SZIN.fuMely);
          rect(c, x + w - 11, y + 9 + m.v, 6, 6, '#2f7a46');
          rect(c, x + w / 2 - 2, y + h - 10, 4, 7, '#3b2a14');
          rect(c, x + w / 2 - 7, y + h - 18, 14, 9, '#2f7a46');
        }

        if (m.nyomozo >= 0) {
          rect(c, x, y, w, 3, SZIN.veres);
          rect(c, x, y, Math.round(w * m.nyomozo), 3, '#ff8080');
          textShadow(c, 'NVVH', x + w / 2, y + h / 2 - 4, SZIN.veres, 'center', 8);
        }

        if (szakasz === 'rejt' && m.enyem) {
          const mutat = villan > 0 && villanIdx === i;
          rect(c, x + w / 2 - 6, y + h / 2 - 5, 12, 10, mutat ? SZIN.arany : '#3b2a14');
          if (mutat) textShadow(c, 'Ft', x + w / 2, y + h / 2 - 4, '#000', 'center', 8);
        }

        frame(c, x, y, w, h, '#0c140c');
      }

      if (szakasz === 'rejt') {
        fejlec(c, 'REJTSD EL A BÖDÖNÖKET', `${Math.ceil(ido)} s`, SZIN.arany);
        textShadow(
          c,
          'Jegyezd meg, hova tetted! Mindjárt jönnek a nyomozók.',
          VW / 2,
          VH - 14,
          SZIN.feher,
          'center',
          8,
        );
        idoCsik(c, ido / REJT_IDO, SZIN.arany);
      } else if (szakasz === 'as') {
        fejlec(c, 'ÁSD KI, AMÍG LEHET', `${Math.ceil(ido)} s`, SZIN.veres);
        idoCsik(c, ido / 22, SZIN.veres);
      }

      lebegoRajzol(c, lebegok);

      if (szakasz === 'kesz') {
        const t = megszerzett / osszBodon;
        uzenet(
          c,
          [
            t >= 0.5 ? 'MEGÚSZTAD' : 'A NYOMOZÓK NYERTEK',
            `Megszerzett bödön: ${megszerzett} / ${osszBodon}`,
          ],
          t >= 0.5 ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const ERDEI_ASAS: MinijatekDef = {
  id: 'erdei_asas',
  nev: 'Erdei ásás',
  rovid: 'Rejts el, aztán ássál ki. Gyorsabban, mint a hivatal.',
  utmutato: [
    'Első szakasz: kattints a fákra, oda kerül egy-egy bödön készpénz.',
    'Második szakasz: kattints ugyanoda, hogy kiásd – a nyomozók is ásnak.',
    'A bödönök felét meg kell szerezned.',
  ],
  forrasId: 'sesztak',
  zene: 'feszult',
  touchpad: 'nincs',
  keszit,
};
