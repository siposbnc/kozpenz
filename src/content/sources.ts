/**
 * FORRÁSOK.
 *
 * Alapszabály: a játékban megjelenő minden névhez és ügyhöz tartozik egy itteni
 * bejegyzés, ami valódi, megjelent sajtóanyagra mutat. Nincs bejegyzés -> nincs
 * utalás. A játékmenet kitalált, az ügyek nem.
 *
 * Folyamatban lévő eljárásoknál a szövegek következetesen gyanúról/vádról
 * beszélnek, nem elkövetésről.
 */

export interface Forras {
  id: string;
  /** mi történt – egy mondatban, a sajtóanyag alapján */
  cim: string;
  forras: string;
  url: string;
  ev: string;
}

export const FORRASOK: Record<string, Forras> = {
  szajer: {
    id: 'szajer',
    cim: 'Szájer József fideszes EP-képviselő egy lezárás alatt tartott brüsszeli házibuliból az ereszcsatornán menekült, majd lemondott a mandátumáról és kilépett a Fideszből.',
    forras: 'Index',
    url: 'https://index.hu/belfold/2024/02/17/orban-kormany-botranyok-schmitt-pal-borkai-zsolt-szajer-jozsef-kegyelmi/',
    ev: '2020',
  },
  sesztak: {
    id: 'sesztak',
    cim: 'A Seszták Miklós volt fejlesztési miniszter ellen folyó eljárásban a nyomozók közel 6,45 milliárd forintnyi készpénzt találtak – erdőkben elásva, raktárakban és széfekben.',
    forras: 'Telex',
    url: 'https://telex.hu/gazdasag/2026/11/13/sesztak-miklos-nvvh-nyomozas-akciok-keszpenzt-talaltak-elasva',
    ev: '2026',
  },
  sesztak_erdo: {
    id: 'sesztak_erdo',
    cim: 'A nyomozás egy nógrádi erdőben és egy elhagyatott pajtában is kutatott az elásott milliárdok után.',
    forras: 'Origo',
    url: 'https://www.origo.hu/belpol/2026/11/sesztak-ugy-fabo-gyorgy-tv2-hirado-milliard-penz',
    ev: '2026',
  },
  elios: {
    id: 'elios',
    cim: 'Az Elios-ügyben uniós pénzből újított közvilágítást a cég, amelyet a 23 éves Tiborcz István alapított; az OLAF súlyos szabálytalanságokat állapított meg, több település pedig sötétben maradt.',
    forras: 'HVG',
    url: 'https://hvg.hu/360/20261203_tiborcz-paar-hamar-elios-olaf',
    ev: '2026',
  },
  hatvanpuszta: {
    id: 'hatvanpuszta',
    cim: 'A Direkt36 szerint erős bizonyítékok vannak arra, hogy Mészáros Lőrinc cége állt Orbán Viktor édesapja hatvanpusztai, milliárdos építkezése mögött.',
    forras: 'Telex / Direkt36',
    url: 'https://telex.hu/direkt36/2025/10/02/itt-egy-eros-bizonyitek-arra-hogy-meszaros-lorinc-all-orban-apjanak-milliardos-epitkezese-mogott-1',
    ev: '2025',
  },
  hatvanpuszta_kozpenz: {
    id: 'hatvanpuszta_kozpenz',
    cim: 'Az Átlátszó szerint közpénzből meggazdagodott cégek hálózzák be a hatvanpusztai birtokot.',
    forras: 'Átlátszó',
    url: 'https://atlatszo.hu/kozpenz/2025/11/24/kozpenzbol-meggazdagodott-cegek-halozzak-be-a-hatvanpusztai-orban-birtokot/',
    ev: '2025',
  },
  meszaros_idezet: {
    id: 'meszaros_idezet',
    cim: 'Mészáros Lőrinc saját megfogalmazása a vagyonáról: „a Jóisten, a szerencse és Orbán Viktor személye”.',
    forras: '444',
    url: 'https://444.hu/2014/04/24/kacagjon-oraszam-lorinc-bohoccal-a-nagy-nevettetovel',
    ev: '2014',
  },
  volner_schadl: {
    id: 'volner_schadl',
    cim: 'Völner Pál volt igazságügyi államtitkár a vád szerint több tízmillió forint kenőpénzt fogadott el Schadl Györgytől, a végrehajtói kar elnökétől, többek között végrehajtói kinevezések elintézéséért.',
    forras: 'Népszava',
    url: 'https://nepszava.hu/3185915_volner-pal-fidesz-korrupcio-baloldal-bukas',
    ev: '2021–2025',
  },
  rogan: {
    id: 'rogan',
    cim: 'Rogán Antalt, a Miniszterelnöki Kabinetiroda vezetőjét az Egyesült Államok korrupcióra hivatkozva szankciós listára tette (a döntést később visszavonták).',
    forras: 'Wikipédia (hivatkozott sajtóanyagokkal)',
    url: 'https://en.wikipedia.org/wiki/Antal_Rog%C3%A1n',
    ev: '2025',
  },
  borkai: {
    id: 'borkai',
    cim: 'Borkai Zsolt győri polgármester adriai jachtos videói a 2019-es kampány végén kerültek ki; Borkai megnyerte a választást, majd kilépett a Fideszből.',
    forras: 'Index',
    url: 'https://index.hu/belfold/2024/02/17/orban-kormany-botranyok-schmitt-pal-borkai-zsolt-szajer-jozsef-kegyelmi/',
    ev: '2019',
  },
  kosa: {
    id: 'kosa',
    cim: 'Kósa Lajos közjegyző előtt vállalt szerepet egy csengeri nő állítólagos, több mint 1300 milliárd forintos örökségének kezelésében; az ügy rá nézve jogi következmény nélkül zárult, a nő ellen csalás miatt indult eljárás.',
    forras: '444',
    url: 'https://444.hu/2018/03/20/errol-az-asszonyrol-hitte-el-kosa-lajos-hogy-1300-milliard-forintot-bizna-ra',
    ev: '2018',
  },
  habony: {
    id: 'habony',
    cim: 'Habony Árpád hivatalos pozíció és fizetés nélkül volt a kormányfő kommunikációs gépezetének kulcsfigurája; Orbán Viktor szerint „ilyen ember a kormánynál nincs foglalkoztatva”.',
    forras: 'Népszava',
    url: 'https://nepszava.hu/1055004_orban-letagadta-habonyt',
    ev: '2015',
  },
  garancsi: {
    id: 'garancsi',
    cim: 'Garancsi István „kötélbarát” cége, a Market Zrt. sorozatban hozta el az állami nagyberuházásokat; öt év alatt mintegy 100 milliárd forint osztalékot termelt.',
    forras: 'Telex / G7',
    url: 'https://telex.hu/g7/vallalat/2026/05/27/market-beszamolo-garancsi-ner-osztalek',
    ev: '2026',
  },
  garancsi_egy_ajanlat: {
    id: 'garancsi_egy_ajanlat',
    cim: 'A Ménesi úti campus felújítását egyetlen beadott ajánlattal, közel 14 milliárdért nyerte el Garancsi cége – a végösszeg közben tovább emelkedett.',
    forras: 'Átlátszó',
    url: 'https://atlatszo.hu/kozpenz/2023/07/27/ujabb-felmilliarddal-dragul-a-menesi-campus-tulorazhat-garancsi-istvanek-cege/',
    ev: '2023',
  },
  kisvasut: {
    id: 'kisvasut',
    cim: 'A felcsúti kisvasútra a pályázatban napi 2560–7080 utast írtak; a valóságban az átadás évében 48 ezer, 2021-ben alig 11 ezer utas használta. A 857 millióból 600 millió uniós pénz volt.',
    forras: 'Átlátszó / Euronews',
    url: 'https://atlatszo.hu/kozugy/2016/07/25/titkolja-a-kormany-a-felcsuti-kisvasutra-igert-utasszamrol-szolo-dokumentaciot/',
    ev: '2016',
  },
  kisvasut_szunet: {
    id: 'kisvasut_szunet',
    cim: 'A Vál-völgyi kisvasút – Orbán Viktor szülőfaluja és Alcsútdoboz között – üzemszünetet jelentett be.',
    forras: 'Forbes',
    url: 'https://www.forbes.hu/hirek/kisvasut-felcsut-nem-jar/',
    ev: '2024',
  },
  pancho: {
    id: 'pancho',
    cim: 'A felcsúti Pancho Aréna a Puskás Akadémia stadionja: a néhány ezer lakosú faluban épült, befogadóképessége több ezer néző.',
    forras: 'Magyarfutball.hu (stadionadatlap)',
    url: 'https://www.magyarfutball.hu/hu/stadionok/adatlap/4284/puskas_akademia_pancho_arena/terkep-megkozelites',
    ev: '2014',
  },
  mnb_alapitvany: {
    id: 'mnb_alapitvany',
    cim: 'Az MNB Pallas Athéné alapítványaiba kiszervezett közvagyonnak – nagyságrendileg több száz milliárd forintnak – jelentős része nem lelhető fel; az alapítványok azzal védekeztek, hogy a pénz „elvesztette közpénzjellegét”.',
    forras: 'Népszava',
    url: 'https://nepszava.hu/3303976_mnb-pallas-athene-domus-meriti-alapitvany-felugyelobizottsag-beszamolo-transparency-international-magyarorszag-kozerdeku-adatigenylesi-per-pernyertesseg',
    ev: '2025',
  },
  mnb_kuria: {
    id: 'mnb_kuria',
    cim: 'A Kúria kimondta: az MNB alapítványainak pályázati adatai közérdekű adatok, ki kell adni őket.',
    forras: '444',
    url: 'https://444.hu/2016/03/30/a-kuria-szerint-ki-kell-adnia-az-mnb-nek-az-alapitvanyi-palyazatok-adatait',
    ev: '2016',
  },
  nka: {
    id: 'nka',
    cim: 'Az NKA-ügyben az ügyészség gyanúja szerint 1079 esetben a törvényi céloktól eltérően használták fel a kulturális kasszát, 17,3 milliárd forint vagyoni hátrányt okozva; Hankó Balázs volt minisztert őrizetbe vették, majd a bíróság letartóztatta.',
    forras: 'Telex',
    url: 'https://telex.hu/belfold/2026/09/29/hanko-balazs-hutlen-kezeles-buncselekmenye-orizetbe-vetel-nka',
    ev: '2026',
  },
  nka_letartoztatas: {
    id: 'nka_letartoztatas',
    cim: 'A bíróság elrendelte Hankó Balázs letartóztatását az NKA-ügyben.',
    forras: 'MTI',
    url: 'https://mti.hu/hirek/2026/10/01/nka-ugy-elrendelte-hanko-balazs-letartoztatasat-birosag-0',
    ev: '2026',
  },
  valasztas2026: {
    id: 'valasztas2026',
    cim: 'A 2026-os országgyűlési választáson a Fidesz–KDNP elvesztette a hatalmat, 16 év után lezárult az Orbán-kormányok sora.',
    forras: 'Wikipédia (hivatkozott sajtóanyagokkal)',
    url: 'https://en.wikipedia.org/wiki/2026_Hungarian_parliamentary_election',
    ev: '2026',
  },
  vagyonvisszaszerzes: {
    id: 'vagyonvisszaszerzes',
    cim: 'A Nemzeti Vagyonvisszaszerzési és Vagyonvédelmi Hivatal (NVVH) országos, összehangolt akciókban kutatja a korrupciós ügyekben eltűnt közpénzt.',
    forras: 'Telex',
    url: 'https://telex.hu/gazdasag/2026/11/13/sesztak-miklos-nvvh-nyomozas-akciok-keszpenzt-talaltak-elasva',
    ev: '2026',
  },
};

export function forras(id: string): Forras | undefined {
  return FORRASOK[id];
}

export const JOGI_NYILATKOZAT = [
  'Ez a játék SZATÍRA. A játékmenet, a számok, a „fejlesztések” és a minijátékok kitaláltak.',
  'A szereplők valódi közéleti szereplők, és csak olyan ügyekre utalunk velük kapcsolatban, amelyek a magyar sajtóban megjelentek. Minden ilyen utalás mellett megtalálod a forrást.',
  'Folyamatban lévő vagy vád tárgyát képező ügyeknél a szöveg gyanúról, illetve vádról beszél – a jogerős bírósági döntésig mindenki ártatlannak tekintendő.',
  'A játék nem tulajdonít senkinek olyan cselekményt, amelyről ne jelent volna meg sajtóanyag, és nem foglalkozik magánszemélyekkel.',
  'A cél a közpénzzel való visszaélés kifigurázása, nem konkrét emberek megsértése.',
];
