/**
 * KORMÁNYINFÓ – kártyás kommunikációs csata (ez a végjáték főpróbája is).
 * Az újságírók kérdései dokumentált ügyekről szólnak; te kommunikációs
 * kártyákat játszol ki ellenük. Aki ugyanazt mondja harmadszor, annak már
 * nem hiszik el.
 */

import { VH, VW, clear, frame, rect } from '../engine/canvas';
import { textBlock, textShadow, wrap } from '../engine/font';
import { sfx } from '../engine/audio';
import { clamp, mulberry32, shuffle } from '../engine/rng';
import { SZIN, benne, fejlec, uzenet } from './common';
import type { MinijatekCtx, MinijatekDef, MinijatekPelda } from './types';

type Tipus = 'penz' | 'eu' | 'szemely' | 'jogi' | 'barmi';

interface Kartya {
  id: string;
  nev: string;
  ero: number;
  tipus: Tipus;
  koltseg: number;
  /** melléfogás esetén ennyi extra nyomás */
  visszaut?: number;
  sugo: string;
}

interface Kerdes {
  txt: string;
  tipus: Tipus;
  nyomas: number;
  forrasId: string;
}

const PAKLI: Kartya[] = [
  {
    id: 'sorosozas',
    nev: 'Sorosozás',
    ero: 14,
    tipus: 'eu',
    koltseg: 1,
    sugo: 'A kormánykommunikáció örökzöld témaváltása. Uniós kérdésre jó.',
  },
  { id: 'brusszel', nev: 'Brüsszel', ero: 16, tipus: 'eu', koltseg: 1, sugo: 'Uniós kérdésre erős.' },
  {
    id: 'baloldal',
    nev: 'A baloldal is lopott',
    ero: 19,
    tipus: 'barmi',
    koltseg: 1,
    visszaut: 5,
    sugo: 'Mindenre jó, de visszaüt egy kicsit.',
  },
  { id: 'nemismerem', nev: '„Nem ismerem az illetőt”', ero: 15, tipus: 'szemely', koltseg: 1, sugo: 'Személyes kérdésre.' },
  { id: 'nememlekszem', nev: '„Nem emlékszem”', ero: 10, tipus: 'barmi', koltseg: 1, sugo: 'Mindig elmondható.' },
  { id: 'maganugy', nev: '„Ez magánügy”', ero: 14, tipus: 'szemely', koltseg: 1, sugo: 'Személyes kérdésre.' },
  { id: 'eljaras', nev: '„Folyamatban lévő eljárás”', ero: 16, tipus: 'jogi', koltseg: 1, sugo: 'Jogi kérdésre erős.' },
  { id: 'sugalmazo', nev: '„A kérdés sugalmazó”', ero: 9, tipus: 'barmi', koltseg: 0, sugo: 'Ingyen van, de gyenge.' },
  { id: 'migracio', nev: 'Migráció', ero: 18, tipus: 'barmi', koltseg: 1, visszaut: 4, sugo: 'Témaváltás, apró kockázattal.' },
  { id: 'vizsgalat', nev: '„A vizsgálat kiderít mindent”', ero: 15, tipus: 'jogi', koltseg: 1, sugo: 'Jogi kérdésre.' },
  { id: 'nemkozerdeku', nev: '„Nem közérdekű adat”', ero: 17, tipus: 'penz', koltseg: 1, sugo: 'Pénzügyi kérdésre erős.' },
  { id: 'fejlesztes', nev: '„Fejlesztés, nem költés”', ero: 14, tipus: 'penz', koltseg: 1, sugo: 'Pénzügyi kérdésre.' },
  { id: 'rezsi', nev: 'Rezsicsökkentés', ero: 12, tipus: 'barmi', koltseg: 1, sugo: 'Örökzöld.' },
  { id: 'siker', nev: 'Sikeres kormányzás', ero: 13, tipus: 'barmi', koltseg: 1, sugo: 'Semmitmondó, de működik.' },
  {
    id: 'joisten',
    nev: 'A Jóisten és a szerencse',
    ero: 22,
    tipus: 'penz',
    koltseg: 2,
    visszaut: 6,
    sugo: 'Nagyon erős, de drága és visszaüt.',
  },
  { id: 'onokis', nev: '„Önök is kaptak Brüsszelből”', ero: 15, tipus: 'eu', koltseg: 1, sugo: 'Uniós kérdésre.' },
];

const KERDESEK: Kerdes[] = [
  {
    txt: 'Honnan van pénz a hatvanpusztai birtok több milliárdos építkezésére?',
    tipus: 'penz',
    nyomas: 22,
    forrasId: 'hatvanpuszta',
  },
  {
    txt: 'Miért érkezett egyetlen ajánlat a ménesi campus közel 14 milliárdos felújítására?',
    tipus: 'penz',
    nyomas: 20,
    forrasId: 'garancsi_egy_ajanlat',
  },
  {
    txt: 'Hol van az MNB alapítványaiba kiszervezett közvagyon, aminek jelentős része nem lelhető fel?',
    tipus: 'penz',
    nyomas: 26,
    forrasId: 'mnb_alapitvany',
  },
  {
    txt: 'Miért maradtak települések sötétben az uniós pénzből végzett lámpacsere után?',
    tipus: 'eu',
    nyomas: 22,
    forrasId: 'elios',
  },
  {
    txt: 'Mit keresett közel 6,45 milliárd forint készpénz erdőkben elásva és széfekben?',
    tipus: 'penz',
    nyomas: 28,
    forrasId: 'sesztak',
  },
  {
    txt: 'Miért tette az Egyesült Államok korrupcióra hivatkozva szankciós listára a kabinetfőnököt?',
    tipus: 'szemely',
    nyomas: 24,
    forrasId: 'rogan',
  },
  {
    txt: 'Mi történt a kulturális kassza 17,3 milliárdjával, amit a gyanú szerint a céltól eltérően használtak fel?',
    tipus: 'penz',
    nyomas: 26,
    forrasId: 'nka',
  },
  {
    txt: 'Hogyan lett a kisvasútra ígért napi több ezer utasból évi tizenegyezer?',
    tipus: 'eu',
    nyomas: 18,
    forrasId: 'kisvasut',
  },
  {
    txt: 'Ki finanszírozta a miniszterelnök édesapjának milliárdos építkezését?',
    tipus: 'szemely',
    nyomas: 24,
    forrasId: 'hatvanpuszta',
  },
  {
    txt: 'Mit szól ahhoz a vádhoz, hogy végrehajtói kinevezésekért kenőpénz járt?',
    tipus: 'jogi',
    nyomas: 24,
    forrasId: 'volner_schadl',
  },
  {
    txt: 'Miért az ereszcsatornán hagyta el a lezárás alatt tartott lakást?',
    tipus: 'szemely',
    nyomas: 16,
    forrasId: 'szajer',
  },
  {
    txt: 'Kinek a jachtján készültek az adriai felvételek?',
    tipus: 'szemely',
    nyomas: 18,
    forrasId: 'borkai',
  },
];

const TIPUS_NEV: Record<Tipus, string> = {
  penz: 'PÉNZ',
  eu: 'UNIÓ',
  szemely: 'SZEMÉLYES',
  jogi: 'JOGI',
  barmi: 'ÁLTALÁNOS',
};

function keszit(ctx: MinijatekCtx): MinijatekPelda {
  const c = ctx.stage.ctx;
  const rng = mulberry32((Date.now() / 17) | 0);
  const fonok = ctx.nehezseg >= 1.8; // nyomozás-változat

  const korokSzama = fonok ? 8 : 5;
  const maxHiteles = 100;
  let hiteles = fonok ? 78 : 100;
  let kor = 1;
  let figyelem = 3;
  let vedelem = 0;
  let visszautOsszeg = 0;
  let kesz = false;
  let gyozott = false;
  let kerdes: Kerdes = KERDESEK[0];
  const hasznalt: Record<string, number> = {};
  let kez: Kartya[] = [];
  let uzenetSor = '';
  let uzenetT = 0;
  let allapot: 'jatek' | 'kiertekel' = 'jatek';
  let kiertekelT = 0;
  const kerdesPool = shuffle([...KERDESEK], rng);
  let hover = -1;

  function huzKez(): void {
    const pool = shuffle([...PAKLI], rng);
    kez = pool.slice(0, 4);
  }

  function ujKor(): void {
    kerdes = kerdesPool[(kor - 1) % kerdesPool.length];
    vedelem = 0;
    visszautOsszeg = 0;
    figyelem = 3;
    huzKez();
    allapot = 'jatek';
  }

  function kartyaEro(k: Kartya): number {
    const ism = hasznalt[k.id] ?? 0;
    const ismFaktor = Math.pow(0.6, ism);
    const tipusFaktor = k.tipus === kerdes.tipus ? 1.5 : k.tipus === 'barmi' ? 1 : 0.6;
    return Math.round(k.ero * ismFaktor * tipusFaktor);
  }

  function kartyaRect(i: number): [number, number, number, number] {
    const w = 72;
    const h = 46;
    const gap = 4;
    const teljes = 4 * w + 3 * gap;
    const x0 = Math.floor((VW - teljes) / 2);
    return [x0 + i * (w + gap), VH - h - 8, w, h];
  }

  function jatszik(i: number): void {
    const k = kez[i];
    if (!k || figyelem < k.koltseg) {
      sfx('tilos');
      return;
    }
    const e = kartyaEro(k);
    vedelem += e;
    figyelem -= k.koltseg;
    hasznalt[k.id] = (hasznalt[k.id] ?? 0) + 1;
    if (k.visszaut) visszautOsszeg += k.visszaut;
    const rossz = k.tipus !== 'barmi' && k.tipus !== kerdes.tipus;
    uzenetSor = rossz
      ? `„${k.nev}” – nem erre kérdeztek. (+${e} védelem)`
      : k.visszaut
        ? `„${k.nev}” (+${e} védelem, de +${k.visszaut} nyomás)`
        : `„${k.nev}” (+${e} védelem)`;
    uzenetT = 2;
    kez.splice(i, 1);
    sfx('lap');
    if (figyelem <= 0) kiertekel();
  }

  function kiertekel(): void {
    allapot = 'kiertekel';
    kiertekelT = 1.5;
    const marad = Math.max(0, kerdes.nyomas + visszautOsszeg - vedelem);
    if (marad > 0) {
      hiteles -= marad;
      sfx('uto');
      uzenetSor = `Az újságírók nem elégedtek meg: −${marad} hitelesség.`;
    } else {
      hiteles = Math.min(maxHiteles, hiteles + 2);
      sfx('talalat');
      uzenetSor = 'A kérdés lekerült a napirendről.';
    }
    uzenetT = 2.4;
  }

  function befejez(win: boolean): void {
    if (kesz) return;
    kesz = true;
    gyozott = win;
    sfx(win ? 'gyozelem' : 'veszites');
    const telj = win ? clamp(hiteles / maxHiteles, 0.2, 1) : clamp(kor / korokSzama, 0, 0.4);
    setTimeout(() => ctx.vege(win, telj), 1600);
  }

  ujKor();

  return {
    hud: () =>
      `Kör ${Math.min(kor, korokSzama)}/${korokSzama} · hitelesség ${Math.max(0, Math.round(hiteles))} · védelem ${vedelem}/${kerdes.nyomas + visszautOsszeg} · figyelem ${figyelem}`,

    update(dt) {
      if (uzenetT > 0) uzenetT -= dt;
      if (kesz) return;

      // hover a súgóhoz
      hover = -1;
      for (let i = 0; i < kez.length; i++) {
        const [x, y, w, h] = kartyaRect(i);
        if (benne(ctx.input.pointer.x, ctx.input.pointer.y, x, y, w, h)) hover = i;
      }

      if (allapot === 'jatek') {
        if (ctx.input.pointer.clicked && hover >= 0) jatszik(hover);
        else if (ctx.input.pressed('action')) kiertekel();
      } else {
        kiertekelT -= dt;
        if (kiertekelT <= 0) {
          if (hiteles <= 0) {
            befejez(false);
            return;
          }
          if (kor >= korokSzama) {
            befejez(true);
            return;
          }
          kor++;
          ujKor();
        }
      }
    },

    draw() {
      clear(c, '#12141f');
      // pódium háttér
      rect(c, 0, 0, VW, 58, '#1a1d2e');
      rect(c, 0, 58, VW, 2, '#3a3f63');
      for (let i = 0; i < 7; i++) {
        const x = 12 + i * 44;
        rect(c, x, 44, 10, 14, '#2b3a5a'); // újságírók
        rect(c, x + 1, 38, 8, 6, '#f5d6a0');
        rect(c, x + 9, 46, 6, 4, '#c9c2b0');
      }

      fejlec(
        c,
        fonok ? 'NYOMOZÁS – SAJTÓTÁJÉKOZTATÓ' : 'KORMÁNYINFÓ',
        `${Math.min(kor, korokSzama)}/${korokSzama}. kérdés`,
        fonok ? SZIN.veres : SZIN.arany,
      );

      // kérdés
      rect(c, 4, 13, VW - 8, 30, '#0c0e18');
      frame(c, 4, 13, VW - 8, 30, '#3a3f63');
      textShadow(c, `[${TIPUS_NEV[kerdes.tipus]}]`, 7, 15, SZIN.kek, 'left', 8);
      textBlock(c, kerdes.txt, 7, 24, VW - 16, SZIN.feher, 'left', 8, 9);

      // mérők
      rect(c, 4, 62, 120, 7, '#000');
      rect(c, 5, 63, Math.max(0, Math.round(1.18 * clamp(hiteles, 0, 100))), 5, hiteles < 30 ? SZIN.veres : SZIN.kek);
      textShadow(c, `hitelesség ${Math.max(0, Math.round(hiteles))}`, 128, 61, SZIN.szurke, 'left', 8);

      rect(c, 4, 74, 120, 7, '#000');
      const nyomas = kerdes.nyomas + visszautOsszeg;
      const arany = clamp(vedelem / nyomas, 0, 1);
      rect(c, 5, 75, Math.round(118 * arany), 5, arany >= 1 ? SZIN.fu : SZIN.narancs);
      textShadow(
        c,
        `védelem ${vedelem}/${nyomas}`,
        128,
        73,
        arany >= 1 ? SZIN.fu : SZIN.narancs,
        'left',
        8,
      );

      textShadow(c, `figyelem: ${'●'.repeat(figyelem)}${'○'.repeat(Math.max(0, 3 - figyelem))}`, 4, 86, SZIN.arany, 'left', 8);

      if (uzenetT > 0) {
        const sorok = wrap(c, uzenetSor, VW - 16, 8);
        sorok.forEach((s, i) => textShadow(c, s, VW / 2, 98 + i * 9, SZIN.feher, 'center', 8));
      }

      // kártyák
      for (let i = 0; i < kez.length; i++) {
        const [x, y, w, h] = kartyaRect(i);
        const k = kez[i];
        const jo = k.tipus === kerdes.tipus;
        const futja = figyelem >= k.koltseg;
        rect(c, x, y, w, h, futja ? (jo ? '#1f3a28' : '#1c1f33') : '#15161f');
        frame(c, x, y, w, h, hover === i ? SZIN.arany : jo ? SZIN.fu : '#3a3f63');
        textBlock(c, k.nev, x + 3, y + 3, w - 6, futja ? SZIN.feher : '#5a5e72', 'left', 8, 8);
        textShadow(c, `+${kartyaEro(k)}`, x + 3, y + h - 11, jo ? SZIN.fu : SZIN.arany, 'left', 8);
        textShadow(
          c,
          k.koltseg === 0 ? 'ingyen' : `${k.koltseg} figy.`,
          x + w - 3,
          y + h - 11,
          SZIN.szurke,
          'right',
          8,
        );
        if (k.visszaut) textShadow(c, '!', x + w - 6, y + 2, SZIN.veres, 'left', 8);
      }

      if (hover >= 0 && kez[hover]) {
        textShadow(c, kez[hover].sugo, VW / 2, VH - 60, SZIN.szurke, 'center', 8);
      } else if (allapot === 'jatek') {
        textShadow(c, 'SPACE: ennyi volt a válasz', VW / 2, VH - 60, SZIN.szurke, 'center', 8);
      }

      if (kesz) {
        uzenet(
          c,
          gyozott
            ? ['TÚLÉLTED A KORMÁNYINFÓT', 'Senki nem tudja, mi volt a kérdés.']
            : ['ELFOGYOTT A HITELESSÉG', fonok ? 'Jön a kormányváltás.' : 'Holnap folytatják.'],
          gyozott ? SZIN.arany : SZIN.veres,
        );
      }
    },
  };
}

export const KORMANYINFO: MinijatekDef = {
  id: 'kormanyinfo',
  nev: 'Kormányinfó',
  rovid: 'Kártyás kérdés-válasz. Aki ügyesen kerül, az nyer.',
  utmutato: [
    'Minden körben egy kérdés jön egy valódi ügyről. Kattints a kártyákra, hogy védelmet gyűjts.',
    'A kérdés típusához illő kártya 1,5-szer, a nem illő csak 0,6-szor annyit ér.',
    'Ugyanazt a kártyát másodszor már kevésbé hiszik el. SPACE: lezárod a választ.',
  ],
  forrasId: 'rogan',
  zene: 'feszult',
  touchpad: 'nincs',
  keszit,
};
