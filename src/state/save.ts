/** Mentés localStorage-be, verziókövetéssel és offline haladással. */

import { BAL } from './balance';
import { SAVE_VERZIO, ujAllapot, type GameState } from './gameState';
import { termeles } from './selectors';

const KULCS = 'kozpenz.mentes';

export function ment(s: GameState): void {
  s.utolso = Date.now();
  s.v = SAVE_VERZIO;
  try {
    localStorage.setItem(KULCS, JSON.stringify(s));
  } catch {
    /* tele a tároló vagy privát mód – a játék fut tovább */
  }
}

/** Régi mentések felhozása az aktuális sémára. */
function migral(raw: Record<string, unknown>): GameState {
  const v = typeof raw.v === 'number' ? raw.v : 0;
  const s = ujAllapot(raw as Partial<GameState>);
  if (v < 2) {
    // 1 -> 2: a minijátékok és a hírfolyam külön listát kaptak
    s.minijatekok = Array.isArray(s.minijatekok) ? s.minijatekok : [];
    s.hirek = [];
  }
  if (v < 3) {
    // 2 -> 3: az összes megszerzett nemzeti tőke külön mezőbe került
    s.ntOsszes = Math.max(s.ntOsszes ?? 0, s.nt ?? 0);
    s.rekord = s.rekord ?? {};
  }
  if (v < 4) {
    // 3 -> 4: a Kormányinfó mindenkinek jár, és a botrányskála átszámozódott
    if (!s.minijatekok.includes('kormanyinfo')) s.minijatekok.push('kormanyinfo');
    s.botrany = Math.min(s.botrany, 60);
  }
  if (v < 5) {
    // 4 -> 5: a botrányokat már a leleplezés hozza, nem a botrányszint.
    // Régi mentésnél a leleplezés doom-mérő volt – ne robbanjon azonnal.
    s.leleplezes = Math.min(s.leleplezes, 40);
    s.botrany = Math.min(s.botrany, 70);
  }
  s.v = SAVE_VERZIO;
  return s;
}

export interface BetoltesEredmeny {
  allapot: GameState;
  /** offline eltelt idő másodpercben (0, ha új játék) */
  offlineSec: number;
  /** offline megtermelt közpénz */
  offlineBevetel: number;
  ujJatek: boolean;
}

export function betolt(): BetoltesEredmeny {
  let raw: Record<string, unknown> | null = null;
  try {
    const txt = localStorage.getItem(KULCS);
    if (txt) raw = JSON.parse(txt) as Record<string, unknown>;
  } catch {
    raw = null;
  }
  if (!raw) {
    return { allapot: ujAllapot(), offlineSec: 0, offlineBevetel: 0, ujJatek: true };
  }

  const s = migral(raw);

  // offline haladás
  const eltelt = Math.max(0, (Date.now() - (s.utolso || Date.now())) / 1000);
  const hasznos = Math.min(eltelt, BAL.offlineMaxOra * 3600);
  let bevetel = 0;
  if (hasznos > 30) {
    bevetel = termeles(s) * hasznos * BAL.offlineHatekonysag;
    s.penz += bevetel;
    s.osszLapatolt += bevetel;
    s.mindenkori += bevetel;
    // amíg nem játszottál, a botrány is csitult
    s.botrany = Math.max(0, s.botrany - hasznos * 0.05);
  }

  return {
    allapot: s,
    offlineSec: hasznos,
    offlineBevetel: bevetel,
    ujJatek: false,
  };
}

export function torol(): void {
  try {
    localStorage.removeItem(KULCS);
  } catch {
    /* nincs mit tenni */
  }
}

/* ---------------- export / import ---------------- */

export function exportal(s: GameState): string {
  const json = JSON.stringify(s);
  return btoa(encodeURIComponent(json));
}

export function importal(txt: string): GameState | null {
  try {
    const json = decodeURIComponent(atob(txt.trim()));
    const raw = JSON.parse(json) as Record<string, unknown>;
    if (typeof raw !== 'object' || raw === null) return null;
    return migral(raw);
  } catch {
    return null;
  }
}
