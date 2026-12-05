/** Származtatott értékek: termelés, botrány-ráták, összesített hatások. */

import { BERUHAZASOK, BERUHAZAS_MAP } from '../content/generators';
import { HAVEROK, SZETTEK } from '../content/haverok';
import { LEXEK } from '../content/lex';
import { FEJLESZTES_MAP, type Hatas } from '../content/upgrades';
import { BAL } from './balance';
import { on, S, type GameState } from './gameState';

export interface Osszesitett {
  kattMult: number;
  genMult: Record<string, number>;
  osszMult: number;
  csillapitas: number;
  csillapitasMult: number;
  leplezesMult: number;
  minijatekMult: number;
  kattPasszivSzazalek: number;
  hoMult: number;
}

function uresOsszesitett(): Osszesitett {
  return {
    kattMult: 1,
    genMult: {},
    osszMult: 1,
    csillapitas: BAL.csillapitasAlap,
    csillapitasMult: 1,
    leplezesMult: 1,
    minijatekMult: 1,
    kattPasszivSzazalek: 0,
    hoMult: 1,
  };
}

function alkalmaz(acc: Osszesitett, h: Hatas | undefined): void {
  if (!h) return;
  if (h.kattMult) acc.kattMult *= h.kattMult;
  if (h.osszMult) acc.osszMult *= h.osszMult;
  if (h.csillapitas) acc.csillapitas += h.csillapitas;
  if (h.csillapitasMult) acc.csillapitasMult *= h.csillapitasMult;
  if (h.leplezesMult) acc.leplezesMult *= h.leplezesMult;
  if (h.minijatekMult) acc.minijatekMult *= h.minijatekMult;
  if (h.kattPasszivSzazalek) acc.kattPasszivSzazalek += h.kattPasszivSzazalek;
  if (h.hoMult) acc.hoMult *= h.hoMult;
  if (h.genMult) {
    for (const [k, v] of Object.entries(h.genMult)) {
      acc.genMult[k] = (acc.genMult[k] ?? 1) * v;
    }
  }
}

let cache: Osszesitett | null = null;
on('valtozott', () => {
  cache = null;
});

export function osszesit(s: GameState = S): Osszesitett {
  if (s === S && cache) return cache;
  const acc = uresOsszesitett();

  for (const id of s.fejl) alkalmaz(acc, FEJLESZTES_MAP[id]?.hatas);

  for (const h of HAVEROK) {
    const sz = s.haver[h.id] ?? 0;
    if (sz > 0) alkalmaz(acc, h.hatas(sz));
  }

  for (const szett of SZETTEK) {
    if (szett.tagok.every((t) => (s.haver[t] ?? 0) > 0)) alkalmaz(acc, szett.hatas);
  }

  for (const lex of LEXEK) {
    const sz = s.lex[lex.id] ?? 0;
    if (sz > 0 && lex.hatas) alkalmaz(acc, lex.hatas(sz));
  }

  // állandó bónusz az eddig összegyűjtött nemzeti tőkéből
  if (s.ntOsszes > 0) acc.osszMult *= 1 + (s.ntOsszes * BAL.ntSzazalek) / 100;

  if (s === S) cache = acc;
  return acc;
}

/** Egy beruházás-típus teljes hozama Ft/s. */
export function genHozam(s: GameState, genId: string, o = osszesit(s)): number {
  const b = BERUHAZAS_MAP[genId];
  const db = s.gen[genId] ?? 0;
  if (!b || db <= 0) return 0;
  return b.alapHozam * db * (o.genMult[genId] ?? 1) * o.osszMult;
}

/** Teljes passzív termelés Ft/s. */
export function termeles(s: GameState = S, o = osszesit(s)): number {
  let sum = 0;
  for (const b of BERUHAZASOK) sum += genHozam(s, b.id, o);
  return sum;
}

/** Egy lapátolás hozama forintban. */
export function kattHozam(s: GameState = S, o = osszesit(s)): number {
  const alap = BAL.kattAlap * o.kattMult * o.osszMult;
  const passziv = (termeles(s, o) * o.kattPasszivSzazalek) / 100;
  return alap + passziv;
}

/** Botránytermelés pont/s. */
export function hoTermeles(s: GameState = S, o = osszesit(s)): number {
  let sum = 0;
  for (const b of BERUHAZASOK) sum += (s.gen[b.id] ?? 0) * b.ho;
  return sum * o.hoMult;
}

/** Tényleges csillapítás pont/s – a leleplezés rontja. */
export function csillapitas(s: GameState = S, o = osszesit(s)): number {
  const rontas = 1 - (s.leleplezes / BAL.leplezesMax) * BAL.leplezesCsillapitasRontas;
  return o.csillapitas * o.csillapitasMult * Math.max(0.25, rontas);
}

/** Leleplezés növekedése pont/s. */
export function leplezesSebesseg(s: GameState = S, o = osszesit(s)): number {
  const alap = BAL.leplezesAlap + (s.botrany / BAL.botranyMax) * BAL.leplezesBotranyHatas;
  return alap * o.leplezesMult;
}

/** A botrányszint nettó változása pont/s (tájékoztató). */
export function botranyRata(s: GameState = S, o = osszesit(s)): number {
  return hoTermeles(s, o) - csillapitas(s, o);
}

/** Nemzeti tőke, amit a futam zárásakor kapsz. */
export function ntNyeremeny(s: GameState = S, arany = 1): number {
  const alap = Math.pow(Math.max(0, s.osszLapatolt) / BAL.ntAlap, BAL.ntKitevo);
  return Math.max(s.osszLapatolt > BAL.ntAlap ? 1 : 0, Math.floor(alap * arany));
}

/** Minijáték alapjutalma forintban (a teljesítmény ezt skálázza). */
export function minijatekAlapjutalom(s: GameState = S, o = osszesit(s)): number {
  const perSec = termeles(s, o);
  const minimum = kattHozam(s, o) * 60;
  return Math.max(minimum, perSec * BAL.minijatekJutalomSec) * o.minijatekMult;
}
