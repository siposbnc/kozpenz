/**
 * ERESZCSATORNA – a brüsszeli menekülés.
 * Lefelé csúszol a csatornán. A kivilágított ablaknál nem szabad ott lenni,
 * de álltában fogy a szorítás. Lentről az újságíró vakuja figyel.
 */

import { VH, VW, clear, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, intRange, mulberry32 } from '../engine/rng';
import { SZIN, fejlec, uzenet } from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

const MELYSEG = 1400; // logikai pixel az utcáig
const PIPE_X = 150;

interface Ablak {
  y: number;
  x: number;
  periodus: number;
  fazis: number;
  nyitvaArany: number;
}

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 11) | 0);

  let y = 30;
  let grip = 100;
  let eletek = 3;
  let serthetetlen = 0;
  let t = 0;
  let kesz = false;
  let gyozott = false;
  let rezges = 0;
  let vegOk: 'leert' | 'elkaptak' | 'lezuhant' = 'leert';

  const ablakok: Ablak[] = [];
  for (let i = 0; i < 16; i++) {
    ablakok.push({
      y: 120 + i * 78 + intRange(rng, -14, 14),
      x: i % 2 === 0 ? PIPE_X - 62 : PIPE_X + 26,
      periodus: 2.6 + rng() * 2.2 - ctx.nehezseg * 0.4,
      fazis: rng() * 4,
      nyitvaArany: clamp(0.38 + ctx.nehezseg * 0.08, 0.3, 0.62),
    });
  }

  function vilagit(a: Ablak): boolean {
    const p = Math.max(1, a.periodus);
    return ((t + a.fazis) % p) / p < a.nyitvaArany;
  }

  function befejez(win: boolean): void {
    if (kesz) return;
    kesz = true;
    gyozott = win;
    sfx(win ? 'gyozelem' : 'veszites');
    const telj = win ? clamp(eletek / 3 - (1 - grip / 100) * 0.25, 0.15, 1) : clamp(y / MELYSEG, 0, 0.45);
    setTimeout(() => ctx.vege(win, telj), 1500);
  }

  return {
    hud: () => `Mélység: ${Math.round((y / MELYSEG) * 100)}%  Szorítás: ${Math.round(grip)}%  ♥${eletek}`,

    update(dt) {
      if (kesz) return;
      t += dt;
      if (serthetetlen > 0) serthetetlen -= dt;
      if (rezges > 0) rezges -= dt;

      const le = ctx.input.held('action') || ctx.input.held('down') || ctx.input.pointer.down;
      if (le) {
        y += 118 * dt;
        grip -= 1.5 * dt;
      } else {
        grip -= 5.5 * dt;
      }
      if (ctx.input.held('up')) {
        y = Math.max(0, y - 55 * dt);
        grip -= 7 * dt;
      }

      grip = clamp(grip, 0, 100);
      if (grip <= 0) {
        vegOk = 'lezuhant';
        befejez(false);
        return;
      }

      // kivilágított ablak
      if (serthetetlen <= 0) {
        for (const a of ablakok) {
          if (Math.abs(a.y - y) < 14 && vilagit(a)) {
            eletek--;
            serthetetlen = 1.4;
            rezges = 0.3;
            y = Math.max(0, y - 26);
            grip = Math.max(10, grip - 8);
            sfx('uto');
            if (eletek <= 0) {
              vegOk = 'elkaptak';
              befejez(false);
              return;
            }
            break;
          }
        }
      }

      if (y >= MELYSEG) befejez(true);
    },

    draw() {
      clear(c, '#0a0d1a');
      const kamera = clamp(y - 70, 0, MELYSEG + 60 - VH);
      const sx = rezges > 0 ? intRange(mulberry32((t * 1000) | 0), -1, 1) : 0;

      // falazat
      for (let i = -1; i < 14; i++) {
        const by = Math.floor(-((kamera % 16) | 0) + i * 16);
        rect(c, 0, by, VW, 15, i % 2 === 0 ? '#2b2733' : '#312d3b');
        for (let bx = (i % 2) * 14; bx < VW; bx += 28) rect(c, bx + sx, by, 2, 15, '#1e1b26');
      }

      // ereszcsatorna
      rect(c, PIPE_X + sx, 0, 8, VH, '#6b6f80');
      rect(c, PIPE_X + 2 + sx, 0, 2, VH, '#9aa0b5');
      for (let i = 0; i < 12; i++) {
        const cy = Math.floor(-((kamera % 48) | 0) + i * 48);
        rect(c, PIPE_X - 2 + sx, cy, 12, 3, '#4d5162');
      }

      // ablakok
      for (const a of ablakok) {
        const ay = a.y - kamera;
        if (ay < -40 || ay > VH + 20) continue;
        const vil = vilagit(a);
        rect(c, a.x + sx, ay - 12, 36, 26, vil ? '#f2d98a' : '#141726');
        frame(c, a.x + sx, ay - 12, 36, 26, '#0a0b12');
        rect(c, a.x + 17 + sx, ay - 12, 2, 26, '#0a0b12');
        if (vil) {
          // fénykúp a csatorna felé
          c.fillStyle = 'rgba(242,217,138,0.22)';
          const kezd = a.x < PIPE_X ? a.x + 36 : PIPE_X;
          const szel = a.x < PIPE_X ? PIPE_X - a.x - 28 : a.x - PIPE_X;
          c.fillRect(kezd + sx, ay - 16, Math.max(4, szel), 34);
          textShadow(c, 'RENDŐRSÉG', a.x + 18 + sx, ay - 22, SZIN.veres, 'center', 8);
        }
      }

      // utca
      const utcaY = MELYSEG - kamera;
      if (utcaY < VH + 20) {
        rect(c, 0, utcaY, VW, VH, '#15181f');
        rect(c, 0, utcaY, VW, 3, '#3a3f52');
        textShadow(c, 'UTCA', 20, utcaY + 8, SZIN.szurke, 'left', 8);
        // újságíró
        rect(c, 230, utcaY + 6, 10, 16, '#2b3a5a');
        rect(c, 231, utcaY + 2, 8, 6, '#f5d6a0');
        rect(c, 240, utcaY + 8, 7, 5, '#c9c2b0');
        if (Math.floor(t * 2) % 2 === 0)
          textShadow(c, 'VAKU', 244, utcaY - 4, SZIN.feher, 'left', 8);
      }

      // figura
      const py = y - kamera;
      const blink = serthetetlen > 0 && Math.floor(t * 12) % 2 === 0;
      if (!blink) {
        rect(c, PIPE_X - 5 + sx, py - 8, 10, 12, '#3b3b4f'); // test
        rect(c, PIPE_X - 4 + sx, py - 14, 8, 7, '#f5d6a0'); // fej
        rect(c, PIPE_X - 4 + sx, py - 14, 8, 2, '#8a8a9e'); // haj
        rect(c, PIPE_X - 8 + sx, py - 7, 4, 3, '#f5d6a0'); // kar
        rect(c, PIPE_X + 6 + sx, py - 7, 4, 3, '#f5d6a0');
        rect(c, PIPE_X - 5 + sx, py + 4, 3, 6, '#23263a'); // láb
        rect(c, PIPE_X + 2 + sx, py + 4, 3, 6, '#23263a');
      }

      // HUD
      fejlec(c, 'LE AZ ERESZCSATORNÁN', `${Math.round((y / MELYSEG) * 100)}%`, SZIN.arany);
      rect(c, 3, 14, 60, 6, '#000');
      rect(c, 4, 15, Math.round(0.58 * grip), 4, grip < 30 ? SZIN.veres : SZIN.kek);
      textShadow(c, 'szorítás', 66, 13, SZIN.szurke, 'left', 8);
      for (let i = 0; i < eletek; i++) rect(c, VW - 10 - i * 8, 14, 6, 6, SZIN.veres);

      if (kesz) {
        uzenet(
          c,
          gyozott
            ? ['LEÉRTÉL', 'A lépcsőházat soha nem is láttad.']
            : vegOk === 'lezuhant'
              ? ['ELENGEDTED', 'A szorítás elfogyott. Csúszós az a cső.']
              : ['ELKAPTAK', 'Holnap sajtótájékoztató lesz.'],
          gyozott ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const ERESZCSATORNA: MinijatekDef = {
  id: 'ereszcsatorna',
  nev: 'Ereszcsatorna',
  rovid: 'Csúszás lefelé, amíg nem néz oda senki.',
  utmutato: [
    'Tartsd lenyomva a SPACE-t (vagy a vásznat), hogy csúszz lefelé.',
    'Kivilágított ablak előtt ne legyél – de álltában fogy a szorításod.',
    'Három próbálkozásod van, az utcáig kell leérni.',
  ],
  forrasId: 'szajer',
  zene: 'hajsza',
  touchpad: 'nincs',
  keszit,
};
