/**
 * ADRIA – jacht-egyensúly és felvételtörlés.
 * Két dolgot kell egyszerre csinálni: egyensúlyban tartani a hajót,
 * és törölni a felvételeket, amíg ki nem kerülnek.
 */

import { VH, VW, clear, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, intRange, mulberry32, range } from '../engine/rng';
import { SZIN, benne, fejlec, idoCsik, lebegoFrissit, lebegoRajzol, uzenet, type Lebego } from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

interface Felvetel {
  x: number;
  y: number;
  t: number;
  max: number;
}

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 29) | 0);

  let doles = 0; // -1..1
  let dolesV = 0;
  let ido = 35;
  let kikerult = 0;
  let torolt = 0;
  let kesz = false;
  let gyozott = false;
  let t = 0;
  let spawnCd = 1;
  let szelCd = 2;
  let szel = 0;
  const felvetelek: Felvetel[] = [];
  const lebegok: Lebego[] = [];

  const nehez = ctx.nehezseg;

  function befejez(win: boolean): void {
    if (kesz) return;
    kesz = true;
    gyozott = win;
    sfx(win ? 'gyozelem' : 'veszites');
    const telj = win
      ? clamp(1 - kikerult * 0.28 - Math.abs(doles) * 0.1, 0.25, 1)
      : clamp(torolt / 12, 0, 0.4);
    setTimeout(() => ctx.vege(win, telj), 1400);
  }

  return {
    hud: () => `Törölt felvétel: ${torolt} · kikerült: ${kikerult}/3`,

    update(dt) {
      lebegoFrissit(lebegok, dt);
      if (kesz) return;
      t += dt;
      ido -= dt;

      // széllökés: egyszeri lökés, nem folyamatos erő
      szelCd -= dt;
      if (szelCd <= 0) {
        szelCd = range(rng, 1.6, 3.2) / nehez;
        szel = (Math.random() < 0.5 ? -1 : 1) * range(rng, 0.45, 0.85) * (0.8 + nehez * 0.35);
        dolesV += szel;
        lebegok.push({
          x: szel < 0 ? 46 : VW - 46,
          y: 34,
          t: 0.9,
          txt: szel < 0 ? '<< SZÉLLÖKÉS' : 'SZÉLLÖKÉS >>',
          szin: SZIN.kek,
        });
      }

      // a hajó magától is vissza akar állni; a játékos ezt segíti
      let eroo = -doles * 2.2;
      if (ctx.input.held('left')) eroo -= 2.6;
      if (ctx.input.held('right')) eroo += 2.6;
      dolesV += eroo * dt;
      dolesV *= 0.97;
      doles = clamp(doles + dolesV * dt, -1.2, 1.2);
      if (Math.abs(doles) >= 1.15) {
        befejez(false);
        return;
      }

      // felvételek
      spawnCd -= dt;
      if (spawnCd <= 0) {
        spawnCd = Math.max(0.5, range(rng, 1.1, 1.9) / nehez);
        felvetelek.push({
          x: intRange(rng, 24, VW - 50),
          y: intRange(rng, 96, VH - 40),
          t: Math.max(1.5, 3.4 - nehez * 0.5),
          max: Math.max(1.5, 3.4 - nehez * 0.5),
        });
      }

      for (let i = felvetelek.length - 1; i >= 0; i--) {
        felvetelek[i].t -= dt;
        if (felvetelek[i].t <= 0) {
          felvetelek.splice(i, 1);
          kikerult++;
          sfx('uto');
          lebegok.push({ x: VW / 2, y: 60, t: 1, txt: 'KIKERÜLT EGY VIDEÓ!', szin: SZIN.veres });
          if (kikerult >= 3) {
            befejez(false);
            return;
          }
        }
      }

      if (ctx.input.pointer.clicked) {
        for (let i = felvetelek.length - 1; i >= 0; i--) {
          const f = felvetelek[i];
          if (benne(ctx.input.pointer.x, ctx.input.pointer.y, f.x, f.y, 24, 20)) {
            felvetelek.splice(i, 1);
            torolt++;
            sfx('talalat');
            lebegok.push({ x: f.x + 12, y: f.y, t: 0.7, txt: 'TÖRÖLVE', szin: SZIN.arany });
            break;
          }
        }
      }

      if (ido <= 0) befejez(true);
    },

    draw() {
      clear(c, '#14325e');
      // ég és nap
      rect(c, 0, 0, VW, 70, '#1b4a86');
      rect(c, 250, 18, 16, 16, '#f2c231');
      // tenger
      rect(c, 0, 70, VW, VH - 70, '#123a63');
      for (let i = 0; i < 9; i++) {
        const y = 76 + i * 12;
        const off = Math.sin(t * 1.6 + i) * 8;
        rect(c, 0, y, VW, 2, i % 2 === 0 ? '#1a4e82' : '#17436f');
        rect(c, 40 + off + i * 20, y, 12, 2, '#2f6fa8');
      }

      // hajó
      c.save();
      c.translate(VW / 2, 126);
      c.rotate(doles * 0.32);
      rect(c, -78, -6, 156, 20, '#e8e8f0');
      rect(c, -78, 10, 156, 6, '#c2c6d6');
      rect(c, -40, -26, 70, 21, '#d8dce8');
      frame(c, -40, -26, 70, 21, '#9aa0b5');
      rect(c, -34, -22, 14, 10, '#4a90d9');
      rect(c, -14, -22, 14, 10, '#4a90d9');
      rect(c, 6, -22, 14, 10, '#4a90d9');
      rect(c, 44, -40, 3, 34, '#8a8a9e');
      rect(c, 47, -40, 20, 12, '#f0872a');
      c.restore();

      // felvételek (telefonok a fedélzeten)
      for (const f of felvetelek) {
        const arany = f.t / f.max;
        rect(c, f.x, f.y, 24, 20, '#101320');
        frame(c, f.x, f.y, 24, 20, arany < 0.35 ? SZIN.veres : SZIN.feher);
        rect(c, f.x + 2, f.y + 2, 20, 12, '#2a4a6a');
        rect(c, f.x + 5, f.y + 5, 5, 5, '#f5d6a0');
        rect(c, f.x + 13, f.y + 7, 7, 4, '#c9c2b0');
        rect(c, f.x + 2, f.y + 16, Math.round(20 * arany), 2, arany < 0.35 ? SZIN.veres : SZIN.arany);
        if (arany < 0.35 && Math.floor(t * 8) % 2 === 0)
          textShadow(c, '!', f.x + 12, f.y - 9, SZIN.veres, 'center', 8);
      }

      // egyensúly-mérő
      rect(c, VW / 2 - 60, 16, 120, 8, '#000');
      rect(c, VW / 2 - 1, 14, 2, 12, '#5a5e72');
      const px = VW / 2 + doles * 50;
      rect(c, px - 3, 16, 6, 8, Math.abs(doles) > 0.8 ? SZIN.veres : SZIN.arany);
      textShadow(c, 'dőlés', VW / 2 - 64, 15, SZIN.szurke, 'right', 8);

      fejlec(c, 'ADRIA', `${Math.ceil(ido)} s`, SZIN.arany);
      textShadow(c, `törölt: ${torolt}`, 3, 28, SZIN.arany, 'left', 8);
      textShadow(
        c,
        `kikerült: ${'!'.repeat(kikerult)}${'.'.repeat(3 - kikerult)}`,
        VW - 3,
        28,
        SZIN.veres,
        'right',
        8,
      );
      textShadow(c, '← → egyensúly · kattints a telefonokra', VW / 2, VH - 14, SZIN.feher, 'center', 8);
      idoCsik(c, ido / 35, SZIN.kek);
      lebegoRajzol(c, lebegok);

      if (kesz) {
        uzenet(
          c,
          gyozott
            ? ['LEMENT A NAP', `${torolt} felvétel törölve, a hajó áll.`]
            : kikerult >= 3
              ? ['KIKERÜLTEK A VIDEÓK', 'A kampány utolsó hetében.']
              : ['FELBORULT A HAJÓ', 'Legalább a felvételek is elsüllyedtek.'],
          gyozott ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const ADRIA: MinijatekDef = {
  id: 'adria',
  nev: 'Adria',
  rovid: 'Egyensúly és felvételtörlés egyszerre.',
  utmutato: [
    'Balra/jobbra nyíllal tartsd egyensúlyban a hajót – a széllökések megdöntik.',
    'Kattints a felvillanó telefonokra, hogy töröld a felvételt, mielőtt kikerül.',
    'Három kikerült videó vagy egy felborulás a vég.',
  ],
  forrasId: 'borkai',
  zene: 'meta',
  touchpad: 'balra-jobbra',
  keszit,
};
