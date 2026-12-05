/**
 * A Lex-fa: kormányváltás után is megmaradó „törvények”, Nemzeti Tőkéből.
 * (A nevek a magyar politikai zsargon „lex ...” fordulatát figurázzák ki,
 * amikor egyetlen ügy kedvéért módosítanak jogszabályt.)
 */

import { ft } from '../ui/format';
import type { Hatas } from './upgrades';

/** A Lex Startpakk által adott kezdőpénz – az actions.ts is ezt használja. */
export function kezdopenzOsszeg(szint: number): number {
  return szint > 0 ? 2.5e7 * szint * Math.pow(10, szint - 1) : 0;
}

export interface Lex {
  id: string;
  nev: string;
  leiras: string;
  maxSzint: number;
  /** ár nemzeti tőkében */
  ar: (szint: number) => number;
  hatas?: (szint: number) => Hatas;
  hatasSzoveg: (szint: number) => string;
  /** kódban kezelt különleges hatások */
  kulcs?: 'kezdopenz' | 'kezdogen' | 'bukasvedelem' | 'emigracio';
}

const ar = (alap: number) => (szint: number) =>
  Math.max(1, Math.ceil(alap * Math.pow(szint + 1, 1.55)));

export const LEXEK: Lex[] = [
  {
    id: 'lex_prosperitas',
    nev: 'Lex Prosperitás',
    leiras: 'Törvénybe foglaljuk, hogy a gazdaság erősödik. Ettől tényleg erősödik – a miénk.',
    maxSzint: 25,
    ar: ar(3),
    hatas: (sz) => ({ osszMult: 1 + 0.1 * sz }),
    hatasSzoveg: (sz) => `+${Math.round(10 * sz)}% teljes termelés`,
  },
  {
    id: 'lex_lapat',
    nev: 'Lex Lapát',
    leiras: 'A kézi közpénz-újraelosztás stratégiai ágazat, ezért adókedvezményt kap.',
    maxSzint: 15,
    ar: ar(2),
    hatas: (sz) => ({ kattMult: 1 + 0.6 * sz }),
    hatasSzoveg: (sz) => `+${Math.round(60 * sz)}% lapátolás`,
  },
  {
    id: 'lex_hirzarlat',
    nev: 'Lex Hírzárlat',
    leiras: 'A közérdeklődés nem alapjog. Legalábbis nem ebben a bekezdésben.',
    maxSzint: 12,
    ar: ar(4),
    hatas: (sz) => ({ csillapitasMult: 1 + 0.1 * sz }),
    hatasSzoveg: (sz) => `+${Math.round(10 * sz)}% botránycsillapítás`,
  },
  {
    id: 'lex_elevules',
    nev: 'Lex Elévülés',
    leiras: 'Visszamenőleges hatállyal rövidítjük le az elévülési időt. Pont a megfelelő ügyekre.',
    maxSzint: 10,
    ar: ar(5),
    hatas: (sz) => ({ leplezesMult: Math.pow(0.92, sz) }),
    hatasSzoveg: (sz) => `−${Math.round((1 - Math.pow(0.92, sz)) * 100)}% leleplezési sebesség`,
  },
  {
    id: 'lex_diszkrecio',
    nev: 'Lex Diszkréció',
    leiras: 'A nagyberuházások adatai nemzetbiztonsági szempontból érzékenyek. Mind.',
    maxSzint: 10,
    ar: ar(5),
    hatas: (sz) => ({ hoMult: 1 - 0.05 * sz }),
    hatasSzoveg: (sz) => `−${Math.round(5 * sz)}% botránytermelés`,
  },
  {
    id: 'lex_treining',
    nev: 'Lex Médiatréning',
    leiras: 'Minden államtitkár kötelező felkészítést kap arról, hogyan ne válaszoljon.',
    maxSzint: 10,
    ar: ar(4),
    hatas: (sz) => ({ minijatekMult: 1 + 0.18 * sz }),
    hatasSzoveg: (sz) => `+${Math.round(18 * sz)}% minijáték-jutalom`,
  },
  {
    id: 'lex_startpakk',
    nev: 'Lex Startpakk',
    leiras: 'Az új ciklust nem nulláról kezdjük. Egy kis alapítványi maradvány mindig jól jön.',
    maxSzint: 10,
    ar: ar(6),
    kulcs: 'kezdopenz',
    hatasSzoveg: (sz) =>
      sz === 0 ? 'nincs kezdőpénz' : `kormányváltás után ${ft(kezdopenzOsszeg(sz))} kezdőpénz`,
  },
  {
    id: 'lex_orokseg',
    nev: 'Lex Örökség',
    leiras: 'A strómanok nem mondanak le. A strómanok maradnak.',
    maxSzint: 8,
    ar: ar(8),
    kulcs: 'kezdogen',
    hatasSzoveg: (sz) => `új futam kezdésekor ${sz * 3} stróman és ${sz} közbeszerzési iroda`,
  },
  {
    id: 'lex_vesztartalek',
    nev: 'Lex Vésztartalék',
    leiras: 'Minden rendes ember tart otthon egy bödönt. Arra az esetre.',
    maxSzint: 6,
    ar: ar(7),
    kulcs: 'bukasvedelem',
    hatasSzoveg: (sz) => `bukott botrány esetén −${Math.round(sz * 3)}% veszteség`,
  },
  {
    id: 'lex_dubaj',
    nev: 'Lex Dubaj',
    leiras: 'Kettős állampolgárság, egy irányú repülőjegy. Teljesen legális.',
    maxSzint: 5,
    ar: ar(9),
    kulcs: 'emigracio',
    hatasSzoveg: (sz) => `emigrációnál +${Math.round(sz * 9)}% nemzeti tőke`,
  },
];

export const LEX_MAP: Record<string, Lex> = Object.fromEntries(LEXEK.map((l) => [l.id, l]));
