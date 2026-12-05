/** Minden állapotváltozás ezen a rétegen megy keresztül. */

import { BOTRANYOK, BOTRANY_MAP, NYOMOZAS, type Botrany } from '../content/botranyok';
import { BERUHAZAS_MAP, koltseg, tobbetVesz } from '../content/generators';
import { HAVER_MAP, haverAr } from '../content/haverok';
import { KITUNTETESEK } from '../content/kitunetesek';
import { LEX_MAP, kezdopenzOsszeg } from '../content/lex';
import { FEJLESZTES_MAP } from '../content/upgrades';
import { sfx } from '../engine/audio';
import { clamp } from '../engine/rng';
import { BAL } from './balance';
import { emit, S, type GameState } from './gameState';
import {
  csillapitas,
  hoTermeles,
  kattHozam,
  leplezesSebesseg,
  minijatekAlapjutalom,
  ntNyeremeny,
  osszesit,
  termeles,
} from './selectors';

/* ---------------- bevétel ---------------- */

function bevetel(s: GameState, osszeg: number): void {
  s.penz += osszeg;
  s.osszLapatolt += osszeg;
  s.mindenkori += osszeg;
}

export function lapatol(): number {
  const n = kattHozam(S);
  bevetel(S, n);
  S.kattSzam++;
  // Kósa képessége: kis esély egy váratlan "bödön-leletre"
  const kosa = S.haver['kosa'] ?? 0;
  if (kosa > 0 && Math.random() < kosa * 0.03) {
    const bonusz = n * 25;
    bevetel(S, bonusz);
    hozzaadHir(`Váratlan lelet: egy bödönben ${Math.round(bonusz / 1e6)} millió forint.`);
    sfx('penz');
  }
  return n;
}

/* ---------------- vásárlás ---------------- */

export function vesz(genId: string, mennyi = 1): number {
  const b = BERUHAZAS_MAP[genId];
  if (!b) return 0;
  const db = S.gen[genId] ?? 0;
  if (mennyi === 1) {
    const ar = koltseg(b, db);
    if (S.penz < ar) {
      sfx('tilos');
      return 0;
    }
    S.penz -= ar;
    S.gen[genId] = db + 1;
  } else {
    const { db: n, ar } = tobbetVesz(b, db, S.penz, mennyi);
    if (n === 0) {
      sfx('tilos');
      return 0;
    }
    S.penz -= ar;
    S.gen[genId] = db + n;
    mennyi = n;
  }
  if (db === 0 && b.minijatek) feloldMinijatek(b.minijatek);
  sfx('vesz');
  emit('vasarlas', genId);
  emit('valtozott');
  return mennyi;
}

export function veszFejlesztes(id: string): boolean {
  const f = FEJLESZTES_MAP[id];
  if (!f || S.fejl.includes(id) || S.penz < f.koltseg) {
    sfx('tilos');
    return false;
  }
  S.penz -= f.koltseg;
  S.fejl.push(id);
  sfx('vesz');
  emit('vasarlas', id);
  emit('valtozott');
  return true;
}

export function beszervez(haverId: string): boolean {
  const h = HAVER_MAP[haverId];
  if (!h) return false;
  const szint = S.haver[haverId] ?? 0;
  if (szint >= h.maxSzint) return false;
  const ar = haverAr(h, szint);
  if (S.penz < ar) {
    sfx('tilos');
    return false;
  }
  S.penz -= ar;
  S.haver[haverId] = szint + 1;
  if (szint === 0) {
    if (h.minijatek) feloldMinijatek(h.minijatek);
    hozzaadHir(`Új szereplő a körben: ${h.nev} – „${h.cim}”.`);
    emit('haverFelold', haverId);
  }
  sfx('vesz');
  emit('vasarlas', haverId);
  emit('valtozott');
  return true;
}

export function veszLex(id: string): boolean {
  const l = LEX_MAP[id];
  if (!l) return false;
  const szint = S.lex[id] ?? 0;
  if (szint >= l.maxSzint) return false;
  const ar = l.ar(szint);
  if (S.nt < ar) {
    sfx('tilos');
    return false;
  }
  S.nt -= ar;
  S.lex[id] = szint + 1;
  sfx('vesz');
  emit('vasarlas', id);
  emit('valtozott');
  return true;
}

/* ---------------- feloldások, hírek, kitüntetések ---------------- */

export function feloldMinijatek(id: string): void {
  if (S.minijatekok.includes(id)) return;
  S.minijatekok.push(id);
  emit('minijatekFelold', id);
  emit('valtozott');
}

export function hozzaadHir(txt: string): void {
  S.hirek.unshift(txt);
  if (S.hirek.length > 12) S.hirek.length = 12;
  emit('hir', txt);
}

export function ellenorizKituntetesek(): void {
  for (const k of KITUNTETESEK) {
    if (S.kit.includes(k.id)) continue;
    if (k.teljesult(S)) {
      S.kit.push(k.id);
      emit('kitunetes', k);
      hozzaadHir(`Kitüntetés: „${k.nev}”.`);
    }
  }
}

/* ---------------- botrányok ---------------- */

function valasztBotrany(): Botrany | null {
  const elerheto = BOTRANYOK.filter((b) => S.minijatekok.includes(b.minijatek));
  if (elerheto.length === 0) return null;
  const ujak = elerheto.filter((b) => !S.voltBotranyok.includes(b.id));
  const pool = ujak.length > 0 ? ujak : elerheto;
  return pool[Math.floor(Math.random() * pool.length)];
}

function inditBotrany(b: Botrany): void {
  S.aktivBotrany = b.minijatek;
  S.aktivBotranyId = b.id;
  if (!S.voltBotranyok.includes(b.id)) S.voltBotranyok.push(b.id);
  S.botranyCooldown = BAL.botranyCooldown;
  hozzaadHir(b.cim);
  sfx('riaszto');
  emit('botrany', b);
}

/** A nyomozás küszöbét elérte-e a botrányszint. */
export function nyomozasEsedekes(): boolean {
  return S.botrany >= BAL.nyomozasKuszob && S.futamIdo >= BAL.nyomozasMinFutamIdo;
}

export interface BotranyEredmeny {
  gyoztes: boolean;
  /** 0..1 teljesítmény */
  teljesitmeny: number;
  jutalom: number;
  veszteseg: number;
  /** ha a nyomozást buktad el */
  vege: boolean;
  szoveg: string;
}

export function lezarBotrany(gyoztes: boolean, teljesitmeny: number): BotranyEredmeny {
  const t = clamp(teljesitmeny, 0, 1);
  const bId = S.aktivBotranyId;
  const nyomozas = bId === 'nyomozas';
  const b = nyomozas ? NYOMOZAS : bId ? BOTRANY_MAP[bId] : null;
  const sulyossag = b?.sulyossag ?? 1;
  const o = osszesit(S);

  let jutalom = 0;
  let veszteseg = 0;
  let vege = false;
  let szoveg: string;

  if (gyoztes) {
    jutalom = minijatekAlapjutalom(S, o) * sulyossag * (0.55 + 0.9 * t);
    bevetel(S, jutalom);
    S.botrany = Math.max(
      0,
      S.botrany - BAL.gyozelemBotranyLeiras * (0.6 + 0.4 * t) * (nyomozas ? 2.2 : 1),
    );
    S.leleplezes = Math.max(0, S.leleplezes - BAL.gyozelemLeplezesLeiras * (nyomozas ? 3 : 1));
    S.megoldott++;
    szoveg = nyomozas
      ? 'A sajtótájékoztató után a nyomozás „adatgyűjtési szakaszba” került. Mehetsz tovább.'
      : 'Az ügy lekerült a címlapról. Két nap, és már senki nem emlékszik rá.';
    sfx('gyozelem');
  } else if (nyomozas) {
    vege = true;
    szoveg = 'A nyomozás nem állt meg. Jön a kormányváltás.';
    S.bukott++;
    sfx('veszites');
  } else {
    const szajer = S.haver['szajer'] ?? 0;
    const lexVed = S.lex['lex_vesztartalek'] ?? 0;
    const vedelem = clamp(szajer * 0.1 + lexVed * 0.03, 0, 0.8);
    veszteseg = S.penz * BAL.bukasPenzVeszteseg * sulyossag * (1 - vedelem);
    S.penz = Math.max(0, S.penz - veszteseg);
    S.botrany = clamp(S.botrany - 12, 0, 96);
    S.leleplezes = Math.min(BAL.leplezesMax, S.leleplezes + 7);
    S.bukott++;
    szoveg =
      vedelem > 0.05
        ? 'Elbuktad – de a vésztartalék és a jó kríziskezelés miatt kevesebbet vitt el.'
        : 'Elbuktad. A pénz egy része lába kelt, a leleplezés gyorsult.';
    sfx('veszites');
  }

  S.aktivBotrany = null;
  S.aktivBotranyId = null;
  S.botranyCooldown = BAL.botranyCooldown;
  ellenorizKituntetesek();
  emit('botranyVege', { gyoztes, vege });
  emit('valtozott');

  return { gyoztes, teljesitmeny: t, jutalom, veszteseg, vege, szoveg };
}

/** Botrány kihagyása: drága, de nem kell játszani. */
export function kihagyBotrany(): void {
  const veszteseg = S.penz * BAL.kihagyasPenzVeszteseg;
  S.penz = Math.max(0, S.penz - veszteseg);
  S.botrany = Math.min(BAL.kihagyasBotranyMarad, S.botrany);
  S.leleplezes = Math.min(BAL.leplezesMax, S.leleplezes + 4);
  S.aktivBotrany = null;
  S.aktivBotranyId = null;
  S.botranyCooldown = BAL.botranyCooldown;
  hozzaadHir('A szóvivő szerint az ügy nem érdemel reakciót. (Botrány kihagyva.)');
  emit('botranyVege', { gyoztes: false, vege: false, kihagyva: true });
  emit('valtozott');
}

/* ---------------- kormányváltás (prestige) ---------------- */

export type VegMod = 'maradas' | 'emigracio';

export interface ValtasEredmeny {
  nt: number;
  mod: VegMod;
  kezdoPenz: number;
}

export function kormanyvaltas(mod: VegMod): ValtasEredmeny {
  const lexDubaj = S.lex['lex_dubaj'] ?? 0;
  const arany =
    mod === 'maradas' ? BAL.maradasNtArany : BAL.emigracioNtArany * (1 + lexDubaj * 0.09);
  const nyert = ntNyeremeny(S, arany);

  const startpakk = S.lex['lex_startpakk'] ?? 0;
  const orokseg = S.lex['lex_orokseg'] ?? 0;
  let kezdoPenz = kezdopenzOsszeg(startpakk);
  if (mod === 'emigracio') kezdoPenz += S.penz * BAL.emigracioKezdoPenzArany;

  // megmaradó, ciklusokon átívelő dolgok
  const megtart = {
    nt: S.nt + nyert,
    ntOsszes: S.ntOsszes + nyert,
    lex: S.lex,
    kit: S.kit,
    minijatekok: S.minijatekok,
    rekord: S.rekord,
    valtasok: S.valtasok + 1,
    mindenkori: S.mindenkori,
    hang: S.hang,
    zene: S.zene,
    utolsoVeg: mod,
  };

  // új futam
  S.penz = kezdoPenz;
  S.osszLapatolt = 0;
  S.botrany = 0;
  S.leleplezes = 0;
  S.gen = orokseg > 0 ? { stroman: orokseg * 3, kozbeszerzes: orokseg } : {};
  S.fejl = [];
  S.haver = {};
  S.kattSzam = 0;
  S.futamIdo = 0;
  S.megoldott = 0;
  S.bukott = 0;
  S.voltBotranyok = [];
  S.aktivBotrany = null;
  S.aktivBotranyId = null;
  S.botranyCooldown = 25;
  S.hirek = [];
  Object.assign(S, megtart);

  hozzaadHir(
    mod === 'maradas'
      ? 'Kormányváltás. Maradtál, és vállaltad a nyomozást – a nemzeti tőke a tiéd.'
      : 'Kormányváltás. Egy irányú repülőjegy, kettős állampolgárság, új élet.',
  );
  ellenorizKituntetesek();
  emit('kormanyvaltas', { nt: nyert, mod });
  emit('valtozott');
  return { nt: nyert, mod, kezdoPenz };
}

/**
 * Hosszabb szünet (háttérbe tett fül) utáni behozás: csak pénz csökkentett
 * hatásfokkal, a botrány pedig csitul. Így nem zuhan rá a játékosra egy
 * nyomozás csak azért, mert átváltott egy másik fülre.
 */
export function szunetBehozas(sec: number): number {
  const o = osszesit(S);
  const bevet = termeles(S, o) * sec * BAL.offlineHatekonysag;
  if (bevet > 0) bevetel(S, bevet);
  S.futamIdo += sec;
  S.botrany = clamp(S.botrany - sec * 0.05, 0, BAL.botranyMax);
  S.botranyCooldown = Math.max(0, S.botranyCooldown - sec);
  return bevet;
}

/* ---------------- a fő óra ---------------- */

let kitAkku = 0;
let hirAkku = 0;

export function tick(dt: number): void {
  const o = osszesit(S);

  // termelés
  const perSec = termeles(S, o);
  if (perSec > 0) bevetel(S, perSec * dt);

  S.futamIdo += dt;

  // botrány és leleplezés csak akkor mozog, ha nincs nyitott ügy
  if (!S.aktivBotrany) {
    const netto = hoTermeles(S, o) - csillapitas(S, o);
    S.botrany = clamp(S.botrany + netto * dt, 0, BAL.botranyMax);
    S.leleplezes = clamp(S.leleplezes + leplezesSebesseg(S, o) * dt, 0, BAL.leplezesMax);
    S.botranyCooldown -= dt;

    if (nyomozasEsedekes()) {
      inditBotrany(NYOMOZAS);
    } else if (S.voltBotranyok.length === 0 && S.botrany >= 30 && S.futamIdo >= 45) {
      // a futam első botránya garantáltan beesik, hogy a játékos lássa, mi a tét
      const b = valasztBotrany();
      if (b) inditBotrany(b);
    } else if (S.botrany >= BAL.botranyKuszob && S.botranyCooldown <= 0) {
      const esely = BAL.botranyEselyMax * (S.botrany / BAL.botranyMax);
      if (Math.random() < esely * dt) {
        const b = valasztBotrany();
        if (b) inditBotrany(b);
        else S.botranyCooldown = 10; // nincs feloldott minijáték – várunk
      }
    }
  }

  kitAkku += dt;
  if (kitAkku >= 1.5) {
    kitAkku = 0;
    ellenorizKituntetesek();
  }

  hirAkku += dt;
  if (hirAkku >= 25) {
    hirAkku = 0;
    emit('hir');
  }
}
