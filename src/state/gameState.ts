/** A játék állapota + apró esemény-busz. */

export const SAVE_VERZIO = 5;

export interface GameState {
  v: number;
  /** elkölthető közpénz */
  penz: number;
  /** a mostani futamban összelapátolt */
  osszLapatolt: number;
  /** minden futamban összesen */
  mindenkori: number;
  botrany: number;
  leleplezes: number;
  /** beruházás id -> darab */
  gen: Record<string, number>;
  /** megvett fejlesztések */
  fejl: string[];
  /** haver id -> szint (0 = nincs beszervezve) */
  haver: Record<string, number>;
  /** lex id -> szint */
  lex: Record<string, number>;
  /** nemzeti tőke (prestige valuta) */
  nt: number;
  /** összes eddig szerzett nemzeti tőke */
  ntOsszes: number;
  /** megszerzett kitüntetések */
  kit: string[];
  /** feloldott minijátékok */
  minijatekok: string[];
  /** minijáték id -> legjobb pontszám */
  rekord: Record<string, number>;
  kattSzam: number;
  /** a mostani futam hossza másodpercben */
  futamIdo: number;
  /** eddigi kormányváltások száma */
  valtasok: number;
  /** utolsó mentés ideje (ms) */
  utolso: number;
  hang: boolean;
  zene: boolean;
  /** épp várakozó botrány (minijáték id) */
  aktivBotrany: string | null;
  aktivBotranyId: string | null;
  botranyCooldown: number;
  /** megoldott / bukott botrányok a mostani futamban */
  megoldott: number;
  bukott: number;
  /** már látott botrányok (hogy ne ugyanaz jöjjön) */
  voltBotranyok: string[];
  /** a legutóbbi futam vége: 'maradas' | 'emigracio' | null */
  utolsoVeg: string | null;
  /** hírfolyam-sorok */
  hirek: string[];
}

export function ujAllapot(reszleges?: Partial<GameState>): GameState {
  return {
    v: SAVE_VERZIO,
    penz: 0,
    osszLapatolt: 0,
    mindenkori: 0,
    botrany: 0,
    leleplezes: 0,
    gen: {},
    fejl: [],
    haver: {},
    lex: {},
    nt: 0,
    ntOsszes: 0,
    kit: [],
    // a sajtótájékoztatót bárki megtarthatja – ez az alapértelmezett botránykezelés
    minijatekok: ['kormanyinfo'],
    rekord: {},
    kattSzam: 0,
    futamIdo: 0,
    valtasok: 0,
    utolso: Date.now(),
    hang: true,
    zene: true,
    aktivBotrany: null,
    aktivBotranyId: null,
    botranyCooldown: 25,
    megoldott: 0,
    bukott: 0,
    voltBotranyok: [],
    utolsoVeg: null,
    hirek: [],
    ...reszleges,
  };
}

/* ---------------- esemény-busz ---------------- */

export type GameEvent =
  | 'valtozott' // bármi, ami újrarajzolást igényel
  | 'vasarlas'
  | 'botrany'
  | 'botranyVege'
  | 'kitunetes'
  | 'haverFelold'
  | 'minijatekFelold'
  | 'kormanyvaltas'
  | 'hir';

type Listener = (payload?: unknown) => void;

const listeners = new Map<GameEvent, Set<Listener>>();

export function on(ev: GameEvent, fn: Listener): () => void {
  let s = listeners.get(ev);
  if (!s) {
    s = new Set();
    listeners.set(ev, s);
  }
  s.add(fn);
  return () => s!.delete(fn);
}

export function emit(ev: GameEvent, payload?: unknown): void {
  const s = listeners.get(ev);
  if (!s) return;
  for (const fn of Array.from(s)) fn(payload);
}

/* ---------------- a futó állapot ---------------- */

export let S: GameState = ujAllapot();

export function setState(next: GameState): void {
  S = next;
  emit('valtozott');
}
