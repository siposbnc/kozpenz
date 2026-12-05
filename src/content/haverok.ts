/**
 * Haverok: gyűjthető kártyák. Mindegyik valós közéleti szereplő (vagy intézmény),
 * és csak a sources.ts-ben dokumentált ügyére utalunk. A „képességek” nyilvánvalóan
 * kitalált játékmechanikák.
 */

import type { Hatas } from './upgrades';
import {
  P_ALAPITVANY,
  P_BORKAI,
  P_GARANCSI,
  P_HABONY,
  P_HANKO,
  P_KOSA,
  P_MESZAROS,
  P_ROGAN,
  P_SESZTAK,
  P_SZAJER,
  P_TIBORCZ,
  P_VEGREHAJTO,
} from './sprites';

export interface Haver {
  id: string;
  nev: string;
  /** becenév a kártyán */
  cim: string;
  leiras: string;
  ikon: readonly string[];
  forrasId: string;
  /** ennyi összlapátolt forinttól beszervezhető */
  felold: number;
  /** beszervezés ára */
  alapAr: number;
  maxSzint: number;
  /** az általa feloldott minijáték */
  minijatek?: string;
  /** szint szerinti hatás */
  hatas: (szint: number) => Hatas;
  /** a hatás szövegesen */
  hatasSzoveg: (szint: number) => string;
  /** különleges, kódban kezelt képesség kulcsa */
  kepesseg?: 'menekules' | 'bodon' | 'szerencse';
}

export const HAVEROK: Haver[] = [
  {
    id: 'sesztak',
    nev: 'Seszták Miklós',
    cim: 'az erdőjáró',
    leiras:
      'A volt fejlesztési miniszter ellen folyó eljárásban a nyomozók közel 6,45 milliárd forint készpénzt találtak – erdőkben elásva, raktárakban és széfekben. Tőle tanulod meg, hol van a jó homokos talaj.',
    ikon: P_SESZTAK,
    forrasId: 'sesztak',
    felold: 9e6,
    alapAr: 4e6,
    maxSzint: 5,
    minijatek: 'erdei_asas',
    kepesseg: 'bodon',
    hatas: (sz) => ({ csillapitasMult: 1 + 0.05 * sz, minijatekMult: 1 + 0.08 * sz }),
    hatasSzoveg: (sz) =>
      `+${Math.round(5 * sz)}% botránycsillapítás, +${Math.round(8 * sz)}% minijáték-jutalom, +${sz} bödön az erdőben`,
  },
  {
    id: 'meszaros',
    nev: 'Mészáros Lőrinc',
    cim: 'a gázszerelő',
    leiras:
      'A vagyonát saját megfogalmazása szerint „a Jóisten, a szerencse és Orbán Viktor személye” hozta. A Direkt36 szerint az ő cége állt a hatvanpusztai milliárdos építkezés mögött.',
    ikon: P_MESZAROS,
    forrasId: 'meszaros_idezet',
    felold: 4e7,
    alapAr: 2.5e7,
    maxSzint: 5,
    hatas: (sz) => ({ osszMult: 1 + 0.12 * sz }),
    hatasSzoveg: (sz) => `+${Math.round(12 * sz)}% teljes termelés`,
  },
  {
    id: 'borkai',
    nev: 'Borkai Zsolt',
    cim: 'az adriai',
    leiras:
      'A 2019-es kampány végén kerültek ki az adriai jachtos videói. Megnyerte a választást, aztán kilépett a Fideszből. Nála a lapátolás is életmód.',
    ikon: P_BORKAI,
    forrasId: 'borkai',
    felold: 6e8,
    alapAr: 3.5e8,
    maxSzint: 5,
    minijatek: 'adria',
    hatas: (sz) => ({ kattMult: 1 + 0.3 * sz }),
    hatasSzoveg: (sz) => `+${Math.round(30 * sz)}% lapátolás`,
  },
  {
    id: 'garancsi',
    nev: 'Garancsi István',
    cim: 'a kötélbarát',
    leiras:
      'A „kötélbarátság” az ő szava. A cége sorozatban hozta el az állami nagyberuházásokat – a Ménesi úti campust egyetlen beadott ajánlattal, közel 14 milliárdért.',
    ikon: P_GARANCSI,
    forrasId: 'garancsi',
    felold: 1.2e9,
    alapAr: 8e8,
    maxSzint: 5,
    minijatek: 'tender',
    hatas: (sz) => ({ genMult: { kozbeszerzes: 1 + 0.35 * sz }, minijatekMult: 1 + 0.06 * sz }),
    hatasSzoveg: (sz) =>
      `+${Math.round(35 * sz)}% közbeszerzési iroda, +${Math.round(6 * sz)}% minijáték-jutalom`,
  },
  {
    id: 'szajer',
    nev: 'Szájer József',
    cim: 'a csatornamester',
    leiras:
      'Az alkotmány egyik szövegezője, Fidesz-alapító, EP-képviselő. Egy lezárás alatt tartott brüsszeli házibuliból az ereszcsatornán menekült. Nincs nála jobb kríziskezelő.',
    ikon: P_SZAJER,
    forrasId: 'szajer',
    felold: 3e9,
    alapAr: 2e9,
    maxSzint: 5,
    minijatek: 'ereszcsatorna',
    kepesseg: 'menekules',
    hatas: (sz) => ({ hoMult: 1 - 0.04 * sz }),
    hatasSzoveg: (sz) =>
      `−${Math.round(4 * sz)}% botránytermelés, bukott botrány esetén −${Math.round(10 * sz)}% veszteség`,
  },
  {
    id: 'tiborcz',
    nev: 'Tiborcz István',
    cim: 'a lámpás',
    leiras:
      'Huszonhárom évesen alapította az Eliost, amely uniós pénzből újította a közvilágítást. Az OLAF súlyos szabálytalanságokat állapított meg; több település közben sötétben maradt.',
    ikon: P_TIBORCZ,
    forrasId: 'elios',
    felold: 8e9,
    alapAr: 5e9,
    maxSzint: 5,
    minijatek: 'lampacsere',
    hatas: (sz) => ({ genMult: { kozvilagitas: 1 + 0.4 * sz } }),
    hatasSzoveg: (sz) => `+${Math.round(40 * sz)}% közvilágítás-korszerűsítés`,
  },
  {
    id: 'rogan',
    nev: 'Rogán Antal',
    cim: 'a kabinetfőnök',
    leiras:
      'A kommunikációs gépezet főnöke. Az Egyesült Államok korrupcióra hivatkozva szankciós listára tette – a döntést később visszavonták. A Kormányinfó az ő terepe.',
    ikon: P_ROGAN,
    forrasId: 'rogan',
    felold: 4e10,
    alapAr: 2.5e10,
    maxSzint: 5,
    hatas: (sz) => ({ csillapitasMult: 1 + 0.14 * sz }),
    hatasSzoveg: (sz) => `+${Math.round(14 * sz)}% botránycsillapítás`,
  },
  {
    id: 'kosa',
    nev: 'Kósa Lajos',
    cim: 'a nagy pénz hívője',
    leiras:
      'Közjegyző előtt vállalt szerepet egy csengeri nő állítólagos, 1300 milliárd forintos örökségének kezelésében. Az ügy rá nézve jogi következmény nélkül zárult. Ő mindig hisz a nagy számokban.',
    ikon: P_KOSA,
    forrasId: 'kosa',
    felold: 9e10,
    alapAr: 6e10,
    maxSzint: 5,
    kepesseg: 'szerencse',
    hatas: (sz) => ({ osszMult: 1 + 0.09 * sz }),
    hatasSzoveg: (sz) =>
      `+${Math.round(9 * sz)}% termelés, ${sz * 3}% esély bödön-leletre lapátolásnál`,
  },
  {
    id: 'habony',
    nev: 'Habony Árpád',
    cim: 'a tanácsadó, aki nincs',
    leiras:
      'Hivatalos pozíció nélkül, fizetés nélkül volt a kommunikációs gépezet kulcsfigurája. „Ilyen ember a kormánynál nincs foglalkoztatva” – hangzott el róla. Aki nincs, azt nem lehet lebuktatni.',
    ikon: P_HABONY,
    forrasId: 'habony',
    felold: 1.8e11,
    alapAr: 1.2e11,
    maxSzint: 5,
    hatas: (sz) => ({ leplezesMult: Math.pow(0.9, sz) }),
    hatasSzoveg: (sz) => `−${Math.round((1 - Math.pow(0.9, sz)) * 100)}% leleplezési sebesség`,
  },
  {
    id: 'vegrehajtok',
    nev: 'Völner Pál és Schadl György',
    cim: 'a végrehajtói kar',
    leiras:
      'A vád szerint a volt igazságügyi államtitkár több tízmillió forint kenőpénzt fogadott el a végrehajtói kar elnökétől – kinevezések elintézéséért. Ha nálad vannak, nálad van a végrehajtás.',
    ikon: P_VEGREHAJTO,
    forrasId: 'volner_schadl',
    felold: 7e11,
    alapAr: 4.5e11,
    maxSzint: 5,
    hatas: (sz) => ({ hoMult: 1 - 0.05 * sz, genMult: { fold: 1 + 0.25 * sz } }),
    hatasSzoveg: (sz) =>
      `−${Math.round(5 * sz)}% botránytermelés, +${Math.round(25 * sz)}% földosztás`,
  },
  {
    id: 'mnb',
    nev: 'Az MNB-alapítványok',
    cim: 'a közpénz, ami már nem az',
    leiras:
      'Nem személy, hanem szerkezet: a jegybanki alapítványokba kiszervezett közvagyon jelentős része nem lelhető fel. Az érvelés szerint a pénz ott „elvesztette közpénzjellegét”.',
    ikon: P_ALAPITVANY,
    forrasId: 'mnb_alapitvany',
    felold: 3e12,
    alapAr: 2e12,
    maxSzint: 5,
    minijatek: 'offshore',
    hatas: (sz) => ({ genMult: { alapitvany: 1 + 0.35 * sz, offshore: 1 + 0.2 * sz } }),
    hatasSzoveg: (sz) =>
      `+${Math.round(35 * sz)}% alapítvány, +${Math.round(20 * sz)}% offshore-hálózat`,
  },
  {
    id: 'hanko',
    nev: 'Hankó Balázs',
    cim: 'a kultúrkassza',
    leiras:
      'Az NKA-ügyben az ügyészség gyanúja szerint 1079 esetben a törvényi céloktól eltérően használták fel a kulturális kasszát, 17,3 milliárd forint kárt okozva. A volt minisztert letartóztatták; az eljárás folyamatban van.',
    ikon: P_HANKO,
    forrasId: 'nka',
    felold: 6e13,
    alapAr: 4e13,
    maxSzint: 5,
    hatas: (sz) => ({ genMult: { eu: 1 + 0.3 * sz }, minijatekMult: 1 + 0.1 * sz }),
    hatasSzoveg: (sz) =>
      `+${Math.round(30 * sz)}% EU-pályázatíró iroda, +${Math.round(10 * sz)}% minijáték-jutalom`,
  },
];

export const HAVER_MAP: Record<string, Haver> = Object.fromEntries(
  HAVEROK.map((h) => [h.id, h]),
);

/** Szint árát a beszervezési árból számoljuk. */
export function haverAr(h: Haver, jelenlegiSzint: number): number {
  if (jelenlegiSzint === 0) return h.alapAr;
  return Math.ceil(h.alapAr * Math.pow(4.2, jelenlegiSzint));
}

/* ---------------- szettek ---------------- */

export interface Szett {
  id: string;
  nev: string;
  leiras: string;
  tagok: string[];
  hatas: Hatas;
}

export const SZETTEK: Szett[] = [
  {
    id: 'felcsuti',
    nev: 'Felcsúti tengely',
    leiras: 'Egy gázszerelő, egy kötélbarát és egy vő. Innen már minden megy magától.',
    tagok: ['meszaros', 'garancsi', 'tiborcz'],
    hatas: { osszMult: 1.25 },
  },
  {
    id: 'gepezet',
    nev: 'Kommunikációs gépezet',
    leiras: 'Aki nincs, aki beszél, és aki elmenekül. A három legfontosabb szerep.',
    tagok: ['rogan', 'habony', 'szajer'],
    hatas: { csillapitasMult: 1.3, leplezesMult: 0.9 },
  },
  {
    id: 'penzutja',
    nev: 'A pénz útja',
    leiras: 'Alapítvány, kultúrkassza, erdő. A három állomás, ahol a közpénz eltűnik.',
    tagok: ['mnb', 'hanko', 'sesztak'],
    hatas: { minijatekMult: 1.4, hoMult: 0.92 },
  },
  {
    id: 'vegrehajtas',
    nev: 'Végrehajtás',
    leiras: 'Ha a jacht, a végrehajtó és a nagy pénz hívője egy asztalnál ül, nincs megállás.',
    tagok: ['vegrehajtok', 'kosa', 'borkai'],
    hatas: { kattMult: 2.5, osszMult: 1.15 },
  },
];
