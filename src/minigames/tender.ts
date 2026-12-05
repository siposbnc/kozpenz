/**
 * TENDER-TETRIS – közbeszerzés.
 * A kiírás alakja pontosan a te cégedre van szabva. Már csak be kell illeszteni
 * a céges elemeket a feltételrendszerbe, mielőtt lejár a határidő.
 */

import { VH, clear, frame, rect } from '../engine/canvas';
import { textShadow } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, intRange, mulberry32, pick, shuffle } from '../engine/rng';
import { SZIN, fejlec, idoCsik, uzenet } from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

const N = 6;
const CELL = 20;
const GX = 14;
const GY = 30;

type Cella = [number, number];

const ALAKOK: Cella[][] = [
  [[0, 0]],
  [
    [0, 0],
    [1, 0],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
  ],
  [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [1, 1],
  ],
];

export const KIIRASOK: string[] = [
  'A nyertesnek rendelkeznie kell legalább 1 db működő kisvasúttal Felcsúton.',
  'Referencia: legalább három, egyetlen ajánlattal elnyert beruházás.',
  'A pályázónak igazolnia kell, hogy a tulajdonosa polgári körben focizott.',
  'Elvárás: a projektköltség menet közbeni 40%-os emelésének képessége.',
  'A beadási határidő a kiírás megjelenése után 14 óra.',
  'A nyertes székhelye lehetőleg egy felcsúti lépcsőházban legyen.',
  'Kötelező vállalás: a lámpatestek árát csak a szállító ismerheti.',
  'A pályázónak legalább egy rokonát ügyvezetőnek kell kineveznie.',
];

function normal(cells: Cella[]): Cella[] {
  const minX = Math.min(...cells.map((c) => c[0]));
  const minY = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - minX, y - minY] as Cella);
}

function forgat(cells: Cella[]): Cella[] {
  return normal(cells.map(([x, y]) => [-y, x] as Cella));
}

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 19) | 0);

  const cel: boolean[] = new Array(N * N).fill(false);
  const kitoltve: boolean[] = new Array(N * N).fill(false);
  let darabok: Cella[][] = [];

  // A célalakot úgy állítjuk elő, hogy darabokból lepakoljuk – így biztosan megoldható.
  const cellaCel = Math.round(20 + ctx.nehezseg * 4);
  let probak = 0;
  while (cel.filter(Boolean).length < cellaCel && probak < 400) {
    probak++;
    let alak = pick(ALAKOK, rng);
    const forgatas = intRange(rng, 0, 3);
    for (let i = 0; i < forgatas; i++) alak = forgat(alak);
    const w = Math.max(...alak.map((a) => a[0])) + 1;
    const h = Math.max(...alak.map((a) => a[1])) + 1;
    const ox = intRange(rng, 0, N - w);
    const oy = intRange(rng, 0, N - h);
    const idxs = alak.map(([x, y]) => (oy + y) * N + (ox + x));
    if (idxs.some((i) => cel[i])) continue;
    idxs.forEach((i) => (cel[i] = true));
    darabok.push(normal(alak));
  }
  darabok = shuffle(darabok, rng);

  const kiiras = pick(KIIRASOK, rng);
  const osszes = cel.filter(Boolean).length;
  let ido = 45;
  let kesz = false;
  let aktiv = 0;
  let rezeg = 0;

  function jelenlegi(): Cella[] | null {
    return darabok[aktiv] ?? null;
  }

  function rakhato(alak: Cella[], ox: number, oy: number): boolean {
    return alak.every(([x, y]) => {
      const cx = ox + x;
      const cy = oy + y;
      if (cx < 0 || cy < 0 || cx >= N || cy >= N) return false;
      const i = cy * N + cx;
      return cel[i] && !kitoltve[i];
    });
  }

  function befejez(): void {
    if (kesz) return;
    kesz = true;
    const t = clamp(kitoltve.filter(Boolean).length / osszes, 0, 1);
    sfx(t >= 0.999 ? 'gyozelem' : 'veszites');
    setTimeout(() => ctx.vege(t >= 0.999, t), 1400);
  }

  return {
    hud: () => `Kitöltve: ${kitoltve.filter(Boolean).length}/${osszes} · elem: ${darabok.length - aktiv}`,

    update(dt) {
      if (kesz) return;
      ido -= dt;
      if (rezeg > 0) rezeg -= dt;

      if (ctx.input.pressed('action') || ctx.input.pressed('up')) {
        const a = jelenlegi();
        if (a) {
          darabok[aktiv] = forgat(a);
          sfx('valaszt');
        }
      }
      if (ctx.input.pressed('right') || ctx.input.pressed('down')) {
        if (darabok.length - aktiv > 1) {
          // a jelenlegi elemet a sor végére tesszük
          const a = darabok.splice(aktiv, 1)[0];
          darabok.push(a);
          sfx('valaszt');
        }
      }

      if (ctx.input.pointer.clicked) {
        const a = jelenlegi();
        if (a) {
          const gx = Math.floor((ctx.input.pointer.x - GX) / CELL);
          const gy = Math.floor((ctx.input.pointer.y - GY) / CELL);
          if (rakhato(a, gx, gy)) {
            a.forEach(([x, y]) => (kitoltve[(gy + y) * N + (gx + x)] = true));
            aktiv++;
            sfx('vesz');
          } else {
            rezeg = 0.2;
            sfx('tilos');
          }
        }
      }

      if (kitoltve.filter(Boolean).length >= osszes || ido <= 0 || aktiv >= darabok.length) {
        befejez();
      }
    },

    draw() {
      clear(c, '#12141f');
      fejlec(c, 'KÖZBESZERZÉSI KIÍRÁS', `${Math.ceil(ido)} s`, SZIN.arany);

      // rács
      for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
          const i = y * N + x;
          const px = GX + x * CELL;
          const py = GY + y * CELL;
          if (!cel[i]) {
            rect(c, px, py, CELL - 1, CELL - 1, '#16182a');
          } else if (kitoltve[i]) {
            rect(c, px, py, CELL - 1, CELL - 1, '#2f7a46');
            frame(c, px, py, CELL - 1, CELL - 1, '#7fd79b');
          } else {
            rect(c, px, py, CELL - 1, CELL - 1, '#2a2d47');
            frame(c, px, py, CELL - 1, CELL - 1, '#4a5080');
          }
        }
      }
      frame(c, GX - 2, GY - 2, N * CELL + 3, N * CELL + 3, SZIN.arany);

      // szellemkép a kurzor alatt
      const a = jelenlegi();
      if (a) {
        const gx = Math.floor((ctx.input.pointer.x - GX) / CELL);
        const gy = Math.floor((ctx.input.pointer.y - GY) / CELL);
        const ok = rakhato(a, gx, gy);
        for (const [x, y] of a) {
          const cx = gx + x;
          const cy = gy + y;
          if (cx < 0 || cy < 0 || cx >= N || cy >= N) continue;
          c.fillStyle = ok ? 'rgba(127,215,155,0.5)' : 'rgba(209,58,58,0.4)';
          c.fillRect(GX + cx * CELL, GY + cy * CELL, CELL - 1, CELL - 1);
        }
      }

      // jobb oldali panel
      const px0 = GX + N * CELL + 10;
      textShadow(c, 'A KIÍRÁS:', px0, 30, SZIN.kek, 'left', 8);
      const sorok: string[] = [];
      let akt = '';
      for (const sz of kiiras.split(' ')) {
        if ((akt + ' ' + sz).length > 21) {
          sorok.push(akt);
          akt = sz;
        } else akt = akt ? `${akt} ${sz}` : sz;
      }
      if (akt) sorok.push(akt);
      sorok.forEach((s, i) => textShadow(c, s, px0, 40 + i * 9, SZIN.feher, 'left', 8));

      const yB = 40 + sorok.length * 9 + 8;
      textShadow(c, 'A CÉGED ELEME:', px0, yB, SZIN.arany, 'left', 8);
      if (a) {
        const ox = rezeg > 0 ? intRange(mulberry32(Date.now() | 0), -1, 1) : 0;
        for (const [x, y] of a) {
          rect(c, px0 + ox + x * 11, yB + 12 + y * 11, 10, 10, SZIN.narancs);
          frame(c, px0 + ox + x * 11, yB + 12 + y * 11, 10, 10, '#0a0b12');
        }
      }
      textShadow(c, 'SPACE: forgat', px0, VH - 34, SZIN.szurke, 'left', 8);
      textShadow(c, '→ : másik elem', px0, VH - 25, SZIN.szurke, 'left', 8);
      textShadow(c, `hátra: ${Math.max(0, darabok.length - aktiv)} elem`, px0, VH - 16, SZIN.szurke, 'left', 8);

      idoCsik(c, ido / 45);

      if (kesz) {
        const teljes = kitoltve.filter(Boolean).length >= osszes;
        uzenet(
          c,
          teljes
            ? ['ÉRVÉNYES AJÁNLAT', 'Egyetlen pályázó, teljes megfelelés.']
            : ['ÉRVÉNYTELEN', `${kitoltve.filter(Boolean).length}/${osszes} feltétel teljesült.`],
          teljes ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const TENDER: MinijatekDef = {
  id: 'tender',
  nev: 'Tender-Tetris',
  rovid: 'Illeszd a céget a kiírás alakjába.',
  utmutato: [
    'A kiírás alakja a rácson látszik. Kattints, hogy oda helyezd a cég éppen aktuális elemét.',
    'SPACE: forgatás. Jobbra nyíl: másik elem a sorból.',
    'Akkor nyersz, ha minden feltétel-cella kitöltődik, és nem lóg ki semmi.',
  ],
  forrasId: 'garancsi_egy_ajanlat',
  zene: 'meta',
  touchpad: 'irany',
  keszit,
};
