/** Kitüntetések: vicces teljesítmények. Tisztán kozmetikai gyűjtögetés. */

import type { GameState } from '../state/gameState';

export interface Kitunetes {
  id: string;
  nev: string;
  leiras: string;
  teljesult: (s: GameState) => boolean;
}

const db = (s: GameState, id: string) => s.gen[id] ?? 0;

export const KITUNTETESEK: Kitunetes[] = [
  {
    id: 'k_elso',
    nev: 'Az első lapát',
    leiras: 'Egyszer mindenki elkezdi.',
    teljesult: (s) => s.kattSzam >= 1,
  },
  {
    id: 'k_szaz_katt',
    nev: 'Kézi közpénz-újraelosztó',
    leiras: 'Száz lapátolás, nulla kérdés.',
    teljesult: (s) => s.kattSzam >= 100,
  },
  {
    id: 'k_ezer_katt',
    nev: 'Magyar Érdemrend Lapátkeresztje',
    leiras: 'Ezer lapátolás. A csuklód a nemzet szolgálatában.',
    teljesult: (s) => s.kattSzam >= 1000,
  },
  {
    id: 'k_milliard',
    nev: 'Első milliárd',
    leiras: 'Innen már csak felfelé – és oldalra, offshore.',
    teljesult: (s) => s.osszLapatolt >= 1e9,
  },
  {
    id: 'k_billio',
    nev: 'Billiós klub',
    leiras: 'Ennyi pénzt már nem is lehet elásni. Vagy mégis?',
    teljesult: (s) => s.osszLapatolt >= 1e12,
  },
  {
    id: 'k_billiard',
    nev: 'Billiárd, nem a játék',
    leiras: '10^15 forint. A számológép is megkérdezi, hogy komolyan.',
    teljesult: (s) => s.osszLapatolt >= 1e15,
  },
  {
    id: 'k_stromanhad',
    nev: 'Stróman-hadsereg',
    leiras: 'Ötven ügyvezető, egy lépcsőház.',
    teljesult: (s) => db(s, 'stroman') >= 50,
  },
  {
    id: 'k_kisvasut',
    nev: 'Utas nélkül is megy',
    leiras: 'Tíz kisvasút, nulla utas, maximális támogatás.',
    teljesult: (s) => db(s, 'kisvasut') >= 10,
  },
  {
    id: 'k_stadionok',
    nev: 'Stadionország',
    leiras: 'Tíz stadion. A falvak lassan elfogynak.',
    teljesult: (s) => db(s, 'stadion') >= 10,
  },
  {
    id: 'k_sotetseg',
    nev: 'Sötétségbe borult megye',
    leiras: 'Húsz közvilágítási projekt. Egy sem világít.',
    teljesult: (s) => db(s, 'kozvilagitas') >= 20,
  },
  {
    id: 'k_majorsag',
    nev: 'Szerény gazdasági épület',
    leiras: 'Megépítetted a majorságot. Édesapád nagyon örül.',
    teljesult: (s) => db(s, 'majorsag') >= 1,
  },
  {
    id: 'k_elso_haver',
    nev: 'Haveri kapitalizmus',
    leiras: 'Az első haver beszervezve.',
    teljesult: (s) => Object.values(s.haver).some((v) => v > 0),
  },
  {
    id: 'k_teljes_haver',
    nev: 'Mindenki a csapatban',
    leiras: 'Az összes haver beszervezve. Hatalmas lépcsőház.',
    teljesult: (s) => Object.values(s.haver).filter((v) => v > 0).length >= 12,
  },
  {
    id: 'k_otcsillag',
    nev: 'Ötcsillagos haver',
    leiras: 'Valakit a maximumra fejlesztettél.',
    teljesult: (s) => Object.values(s.haver).some((v) => v >= 5),
  },
  {
    id: 'k_elso_botrany',
    nev: 'Megúszta',
    leiras: 'Az első botrány is csak egy sajtótájékoztató.',
    teljesult: (s) => s.megoldott >= 1,
  },
  {
    id: 'k_ot_botrany',
    nev: 'Teflonbevonat',
    leiras: 'Öt botrány, nulla következmény.',
    teljesult: (s) => s.megoldott >= 5,
  },
  {
    id: 'k_tiz_botrany',
    nev: 'Semmi nem ragad',
    leiras: 'Tíz botrány egyetlen ciklusban. Ez már rekord.',
    teljesult: (s) => s.megoldott >= 10,
  },
  {
    id: 'k_bukas',
    nev: 'Mindenkivel megesik',
    leiras: 'Elbuktál egy botrányt. Holnap új nap.',
    teljesult: (s) => s.bukott >= 1,
  },
  {
    id: 'k_valtas',
    nev: 'Kormányváltás',
    leiras: 'Az első ciklus véget ért. 2026-ban ez másoknak is összejött.',
    teljesult: (s) => s.valtasok >= 1,
  },
  {
    id: 'k_harom_valtas',
    nev: 'Örök visszatérő',
    leiras: 'Három ciklus, három újrakezdés, ugyanaz a lapát.',
    teljesult: (s) => s.valtasok >= 3,
  },
  {
    id: 'k_lex',
    nev: 'Törvényhozó',
    leiras: 'Az első Lex megszavazva. Egyéni képviselői indítvány, éjfél után.',
    teljesult: (s) => Object.values(s.lex).some((v) => v > 0),
  },
  {
    id: 'k_minijatekok',
    nev: 'Nyolcból nyolc',
    leiras: 'Minden minijátékot feloldottál.',
    teljesult: (s) => s.minijatekok.length >= 8,
  },
  {
    id: 'k_nulla_botrany',
    nev: 'Makulátlan',
    leiras: 'Egy milliárd fölött is nulla közeli botrányszint. Gratulálunk, Habony.',
    teljesult: (s) => s.osszLapatolt >= 1e9 && s.botrany < 5,
  },
  {
    id: 'k_szazharom',
    nev: 'Minden fejlesztés',
    leiras: 'Az összes fejlesztés megvásárolva egyetlen ciklusban.',
    teljesult: (s) => s.fejl.length >= 40,
  },
];

export const KITUNTETES_MAP: Record<string, Kitunetes> = Object.fromEntries(
  KITUNTETESEK.map((k) => [k.id, k]),
);
