/** Fejlesztések: egyszeri vásárlások, amik szoroznak vagy mechanikát oldanak fel. */

import { BERUHAZASOK, BERUHAZAS_MAP } from './generators';
import {
  IKON_ASO,
  IKON_KAMERA,
  IKON_KORONA,
  IKON_MIKROFON,
  IKON_PARAGRAFUS,
  IKON_PECSET,
  IKON_PENZESZSAK,
} from './sprites';

export interface Hatas {
  /** kattintás-hozam szorzó */
  kattMult?: number;
  /** beruházás-szorzók; az 'all' kulcs mindre hat */
  genMult?: Record<string, number>;
  /** teljes termelés szorzó */
  osszMult?: number;
  /** +botránycsillapítás (pont/s) */
  csillapitas?: number;
  /** a teljes csillapítás szorzója – ez skálázódik a késői játékban is */
  csillapitasMult?: number;
  /** leleplezés sebességének szorzója (1 alatt lassít) */
  leplezesMult?: number;
  /** minijáték-jutalom szorzó */
  minijatekMult?: number;
  /** a kattintás ennyi százalékát is megkapja a másodperces termelésnek */
  kattPasszivSzazalek?: number;
  /** botránytermelés szorzója (1 alatt kevesebb hő) */
  hoMult?: number;
}

export type Kategoria = 'kattintas' | 'termeles' | 'media' | 'jog' | 'kulonleges';

export interface Felold {
  osszLapatolt?: number;
  /** [beruházás id, darabszám] */
  gen?: [string, number];
  haver?: string;
}

export interface Fejlesztes {
  id: string;
  nev: string;
  leiras: string;
  koltseg: number;
  kategoria: Kategoria;
  ikon: readonly string[];
  forrasId?: string;
  felold: Felold;
  hatas: Hatas;
}

/* ------- beruházás-szorzók: minden termelőhöz kettő ------- */

const GEN_FEJLESZTESEK: Array<[string, string, string, string, string]> = [
  [
    'stroman',
    'Családi vállalkozás',
    'A nagybácsi mellé beszáll a sógor, a keresztlány és egy volt osztálytárs. Mind ügyvezető.',
    'Aláírás-automata',
    'A strómanok már nem is olvassák el, amit aláírnak. Így kétszer annyit tudnak aláírni.',
  ],
  [
    'kozbeszerzes',
    'Tárgyalásos eljárás',
    'Minek kiírni, ha meg lehet beszélni? A hirdetmény nélküli eljárás a legtisztább: nincs hirdetmény, nincs vita.',
    'Határidő: holnap reggel nyolc',
    'A kiírás 230 oldal, a beadási határidő 14 óra. Aki nem készült rá előre, az nem is érdemli meg.',
  ],
  [
    'eu',
    'Kohéziós kreativitás',
    'Ugyanaz a projekt három pályázatban. Mindháromban nyer.',
    'Indikátor-újraértelmezés',
    'Ha nem jön be az ígért utasszám, módosítjuk az ígért utasszámot.',
  ],
  [
    'kisvasut',
    'Vál-völgyi menetrend',
    'Három állomás, nulla ok. A sínek viszont pont a jó irányba mennek.',
    'Nosztalgia-felár',
    'A kisvasút nem közlekedési eszköz, hanem élmény. Az élmény pedig drágább.',
  ],
  [
    'stadion',
    'Nemzeti sportstratégia',
    'Minden falunak jár egy stadion. Főleg annak, amelyikben a miniszterelnök született.',
    'Lelátó-bővítés',
    'A 1800 lakosú faluban 3800 ülőhely van. Bővítsük 5000-re, hátha megjön a kereslet.',
  ],
  [
    'kozvilagitas',
    'Lámpatest-felár',
    'A lámpa olyan termék, amelynek az árát csak a beszállító tudja. A beszállító pedig mi vagyunk.',
    'Sötétség-tartalék',
    'Ha a település sötétben marad, az nem hiba, hanem energiatakarékosság.',
  ],
  [
    'fold',
    'Zsebszerződés',
    'A pályázaton a helyi gazda nyert. A helyi gazda pedig a mi emberünk haverja.',
    'Koncesszió-újraosztás',
    'Minden koncesszió lejár egyszer. És minden lejárat új lehetőség.',
  ],
  [
    'alapitvany',
    'Közérdekűség-vesztés',
    'Az alapítványba került közpénz az érvelés szerint már nem közpénz. Ettől nem lesz kevesebb, csak láthatatlan.',
    'Kuratóriumi életfogytig',
    'A kuratórium tagjait maga a kuratórium választja. Örökre.',
  ],
  [
    'offshore',
    'Ciprusi reggeli',
    'Egy cég, egy postafiók, egy ügyvéd, aki soha nem vesz fel telefont.',
    'Konténeres készpénzkezelés',
    'A banki átutalás nyomot hagy. A konténer nem.',
  ],
  [
    'majorsag',
    'Gazdasági épület',
    'Nem kúria, nem palota: gazdasági épület. Benne szauna, lift és egy 150 méteres istálló.',
    'Elefántház',
    'Az állatkert nem luxus. Az állatkert vidékfejlesztés.',
  ],
];

const genFejlesztesek: Fejlesztes[] = GEN_FEJLESZTESEK.flatMap(
  ([genId, nev1, leiras1, nev2, leiras2]) => {
    const b = BERUHAZAS_MAP[genId];
    return [
      {
        id: `${genId}_f1`,
        nev: nev1,
        leiras: leiras1,
        koltseg: Math.ceil(b.alapKoltseg * 110),
        kategoria: 'termeles' as Kategoria,
        ikon: b.ikon,
        forrasId: b.forrasId,
        felold: { gen: [genId, 10] as [string, number] },
        hatas: { genMult: { [genId]: 2 } },
      },
      {
        id: `${genId}_f2`,
        nev: nev2,
        leiras: leiras2,
        koltseg: Math.ceil(b.alapKoltseg * 2600),
        kategoria: 'termeles' as Kategoria,
        ikon: b.ikon,
        forrasId: b.forrasId,
        felold: { gen: [genId, 25] as [string, number] },
        hatas: { genMult: { [genId]: 2 } },
      },
    ];
  },
);

/* ------- kattintás ------- */

const kattintas: Fejlesztes[] = [
  {
    id: 'katt_lapat',
    nev: 'Nagyobb lapát',
    leiras: 'A régi lapát jó volt, de ebbe kétszer annyi közpénz fér.',
    koltseg: 3e6,
    kategoria: 'kattintas',
    ikon: IKON_ASO,
    felold: { osszLapatolt: 1.5e6 },
    hatas: { kattMult: 2 },
  },
  {
    id: 'katt_ketzsebes',
    nev: 'Kétkezi helyett kétzsebes',
    leiras: 'Aki két kézzel dolgozik, az elfárad. Aki két zsebbel, az nem.',
    koltseg: 9e7,
    kategoria: 'kattintas',
    ikon: IKON_ASO,
    felold: { osszLapatolt: 6e7 },
    hatas: { kattMult: 2 },
  },
  {
    id: 'katt_markolo',
    nev: 'Markoló a kertvégi gödörhöz',
    leiras: 'Kézi erővel egy bödön. Markolóval tizenkettő.',
    koltseg: 2.5e9,
    kategoria: 'kattintas',
    ikon: IKON_ASO,
    felold: { osszLapatolt: 1.5e9 },
    hatas: { kattMult: 2.5 },
  },
  {
    id: 'katt_alvallalkozo',
    nev: 'Lapátolás alvállalkozásban',
    leiras: 'Már nem is te lapátolsz. De a pénz hozzád folyik be.',
    koltseg: 6e11,
    kategoria: 'kattintas',
    ikon: IKON_PENZESZSAK,
    felold: { osszLapatolt: 4e11 },
    hatas: { kattMult: 3 },
  },
  {
    id: 'katt_passziv',
    nev: 'A kattintás is közérdek',
    leiras: 'Minden lapátolás a másodperces termelésed 1 százalékát is beszedi.',
    koltseg: 5e12,
    kategoria: 'kattintas',
    ikon: IKON_PENZESZSAK,
    felold: { osszLapatolt: 3e12 },
    hatas: { kattPasszivSzazalek: 1 },
  },
  {
    id: 'katt_strategia',
    nev: 'Kormányzati lapátstratégia',
    leiras: '2030-ra Közép-Európa vezető lapátolói leszünk.',
    koltseg: 2e14,
    kategoria: 'kattintas',
    ikon: IKON_KORONA,
    felold: { osszLapatolt: 1.2e14 },
    hatas: { kattMult: 3, kattPasszivSzazalek: 2 },
  },
];

/* ------- média: botránycsillapítás ------- */

const media: Fejlesztes[] = [
  {
    id: 'media_megyei',
    nev: 'Fizetett hirdetés a megyei lapban',
    leiras: 'Az első oldalon te adod át az óvodát. A hetedik oldalon van a botrány.',
    koltseg: 6e7,
    kategoria: 'media',
    ikon: IKON_MIKROFON,
    felold: { osszLapatolt: 4e7 },
    hatas: { csillapitas: 6 },
  },
  {
    id: 'media_kormanyinfo',
    nev: 'Heti Kormányinfó',
    leiras: 'Ha minden csütörtökön beszélsz másfél órát, a végén már senki nem emlékszik a kérdésre.',
    koltseg: 2.2e9,
    kategoria: 'media',
    ikon: IKON_MIKROFON,
    felold: { osszLapatolt: 1.4e9 },
    hatas: { csillapitas: 14 },
  },
  {
    id: 'media_lapok',
    nev: 'Megyei lapok felvásárlása',
    leiras: 'Nem kell cenzúra, ha a lap a tiéd. Elég egy jó főszerkesztő.',
    koltseg: 7e10,
    kategoria: 'media',
    ikon: IKON_KAMERA,
    felold: { osszLapatolt: 5e10 },
    hatas: { csillapitas: 34, leplezesMult: 0.9 },
  },
  {
    id: 'media_kozmedia',
    nev: 'Közmédia hírszerkesztőség',
    leiras: 'A híradó harminc perc. Ebből huszonkilenc a migráció.',
    koltseg: 1.3e12,
    kategoria: 'media',
    ikon: IKON_KAMERA,
    felold: { osszLapatolt: 9e11 },
    hatas: { csillapitas: 85 },
  },
  {
    id: 'media_plakat',
    nev: 'Óriásplakát-hadjárat',
    leiras: 'Az országban több plakát van, mint buszmegálló. Mindegyiken ugyanaz az arc.',
    koltseg: 3.5e13,
    kategoria: 'media',
    ikon: IKON_KAMERA,
    felold: { osszLapatolt: 2.4e13 },
    hatas: { csillapitas: 210 },
  },
  {
    id: 'media_troll',
    nev: 'Kommentgyár a belvárosban',
    leiras: 'Kétszáz ember, négyezer profil, egy üzenet.',
    koltseg: 5e14,
    kategoria: 'media',
    ikon: IKON_MIKROFON,
    felold: { osszLapatolt: 3.5e14 },
    hatas: { csillapitas: 520 },
  },
  {
    id: 'media_idegen',
    nev: 'Idegen befolyás elleni kampány',
    leiras: 'Aki kérdez, az ügynök. Aki ügynök, arra nem kell válaszolni.',
    koltseg: 1.2e16,
    kategoria: 'media',
    ikon: IKON_MIKROFON,
    felold: { osszLapatolt: 8e15 },
    hatas: { csillapitas: 1300, leplezesMult: 0.85 },
  },
  {
    id: 'media_joisten',
    nev: 'A Jóisten, a szerencse és a kommunikáció',
    leiras:
      'Mészáros Lőrinc a vagyonát a „Jóisten, a szerencse és Orbán Viktor személye” hármasának tulajdonította. A kommunikáció azóta is ezen a hármason áll.',
    koltseg: 2.5e17,
    kategoria: 'media',
    ikon: IKON_KORONA,
    forrasId: 'meszaros_idezet',
    felold: { osszLapatolt: 1.8e17 },
    hatas: { csillapitas: 3200, osszMult: 1.15 },
  },
];

/* ------- jog: leleplezés lassítása ------- */

const jog: Fejlesztes[] = [
  {
    id: 'jog_nememlekszem',
    nev: '„Nem emlékszem”',
    leiras: 'A legerősebb jogi érv, amit valaha kitaláltak. Ingyen van, mégis mindent megold.',
    koltseg: 4e8,
    kategoria: 'jog',
    ikon: IKON_PARAGRAFUS,
    felold: { osszLapatolt: 2.5e8 },
    hatas: { leplezesMult: 0.88 },
  },
  {
    id: 'jog_ugyvedi',
    nev: 'Ügyvédi iroda a Bank Centerben',
    leiras: 'Nem válaszolnak a kérdésekre, de azt nagyon szépen megfogalmazva teszik.',
    koltseg: 1.5e10,
    kategoria: 'jog',
    ikon: IKON_PARAGRAFUS,
    forrasId: 'hatvanpuszta',
    felold: { osszLapatolt: 1e10 },
    hatas: { leplezesMult: 0.85 },
  },
  {
    id: 'jog_adatigenyles',
    nev: '„Nem közérdekű adat”',
    leiras:
      'Az MNB alapítványai is ezzel védekeztek, amíg a Kúria ki nem mondta, hogy igen, az. Addig viszont évek telnek el.',
    koltseg: 4e11,
    kategoria: 'jog',
    ikon: IKON_PECSET,
    forrasId: 'mnb_kuria',
    felold: { osszLapatolt: 2.8e11 },
    hatas: { leplezesMult: 0.82, csillapitasMult: 1.12 },
  },
  {
    id: 'jog_ugyeszseg',
    nev: 'Baráti ügyészség',
    leiras: 'A nyomozás nem áll le. Csak nagyon-nagyon lassan megy.',
    koltseg: 9e12,
    kategoria: 'jog',
    ikon: IKON_PARAGRAFUS,
    felold: { osszLapatolt: 6e12 },
    hatas: { leplezesMult: 0.75, csillapitasMult: 1.18 },
  },
  {
    id: 'jog_elevules',
    nev: 'Elévülés',
    leiras: 'Az idő a legjobb ügyvéd. És a legdrágább.',
    koltseg: 2.5e14,
    kategoria: 'jog',
    ikon: IKON_PECSET,
    felold: { osszLapatolt: 1.8e14 },
    hatas: { leplezesMult: 0.7, hoMult: 0.9 },
  },
  {
    id: 'jog_lex',
    nev: 'Lex ad hoc',
    leiras: 'Ha a törvény útban van, módosítjuk. Egy éjszaka alatt, egyéni képviselői indítvánnyal.',
    koltseg: 6e15,
    kategoria: 'jog',
    ikon: IKON_PARAGRAFUS,
    felold: { osszLapatolt: 4e15 },
    hatas: { leplezesMult: 0.65, hoMult: 0.85 },
  },
];

/* ------- különleges ------- */

const kulonleges: Fejlesztes[] = [
  {
    id: 'kul_minijatek1',
    nev: 'Válságkommunikációs tréning',
    leiras: 'A botrányokból 30 százalékkal több hasznot húzol – ha túlélsz egyet.',
    koltseg: 8e9,
    kategoria: 'kulonleges',
    ikon: IKON_MIKROFON,
    felold: { osszLapatolt: 5e9 },
    hatas: { minijatekMult: 1.3 },
  },
  {
    id: 'kul_minijatek2',
    nev: 'Haveri krízisstáb',
    leiras: 'Reggel hatra mindenki tudja, mit kell mondani. Ugyanazt.',
    koltseg: 7e12,
    kategoria: 'kulonleges',
    ikon: IKON_MIKROFON,
    felold: { osszLapatolt: 5e12 },
    hatas: { minijatekMult: 1.5 },
  },
  {
    id: 'kul_osszes1',
    nev: 'Nemzeti tőkésosztály',
    leiras: 'Nem oligarchák vagyunk, hanem nemzeti nagyvállalkozók. A különbség évi 40 milliárd osztalék.',
    koltseg: 1.5e11,
    kategoria: 'kulonleges',
    ikon: IKON_KORONA,
    forrasId: 'garancsi',
    felold: { osszLapatolt: 1e11 },
    hatas: { osszMult: 1.2 },
  },
  {
    id: 'kul_osszes2',
    nev: 'Felcsúti szerencse',
    leiras: 'Van, akinek a szerencse egyszer kopogtat. Van, akinek minden közbeszerzésnél.',
    koltseg: 4e13,
    kategoria: 'kulonleges',
    ikon: IKON_KORONA,
    felold: { osszLapatolt: 3e13 },
    hatas: { osszMult: 1.3 },
  },
  {
    id: 'kul_osszes3',
    nev: 'Rendszerszintűség',
    leiras: 'Egy ember lophat. Egy rendszer gazdálkodik.',
    koltseg: 2e16,
    kategoria: 'kulonleges',
    ikon: IKON_KORONA,
    felold: { osszLapatolt: 1.4e16 },
    hatas: { osszMult: 1.5, hoMult: 0.9 },
  },
];

export const FEJLESZTESEK: Fejlesztes[] = [
  ...kattintas,
  ...genFejlesztesek,
  ...media,
  ...jog,
  ...kulonleges,
];

export const FEJLESZTES_MAP: Record<string, Fejlesztes> = Object.fromEntries(
  FEJLESZTESEK.map((f) => [f.id, f]),
);

export const KATEGORIA_NEV: Record<Kategoria, string> = {
  kattintas: 'Lapátolás',
  termeles: 'Termelés',
  media: 'Média',
  jog: 'Jog',
  kulonleges: 'Különleges',
};

/** Fejlesztések listája a beruházások sorrendjében – a panel ezzel rendez. */
export const GEN_SORREND: string[] = BERUHAZASOK.map((b) => b.id);
