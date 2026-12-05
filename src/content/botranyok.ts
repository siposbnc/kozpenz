/**
 * Botrányok: amikor a botrányszint elszabadul, ezek közül tör ki egy,
 * és minijátékra visz. A felvezetés valós ügyre utal, a tét kitalált.
 */

export interface Botrany {
  id: string;
  /** melyik minijáték indul */
  minijatek: string;
  /** hírszalag-cím */
  cim: string;
  /** mi történt – a modálban */
  felvezetes: string;
  /** mi a tét – játékmechanika */
  tet: string;
  forrasId: string;
  /** ennyivel nagyobb a jutalom és a veszteség */
  sulyossag: number;
}

export const BOTRANYOK: Botrany[] = [
  {
    id: 'b_erdo',
    minijatek: 'erdei_asas',
    cim: 'NYOMOZÓK ÁSNAK EGY NÓGRÁDI ERDŐBEN',
    felvezetes:
      'Informátor vezette a hatóságot egy erdei tisztáshoz. A Seszták-ügyben a nyomozók erdőkben elásva, raktárakban és széfekben összesen közel 6,45 milliárd forint készpénzt találtak – és most a te bödönjeid felé közelednek az ásók.',
    tet: 'Áss ki annyi bödönt, amennyit csak tudsz, mielőtt a nyomozók odaérnek.',
    forrasId: 'sesztak_erdo',
    sulyossag: 1,
  },
  {
    id: 'b_eresz',
    minijatek: 'ereszcsatorna',
    cim: 'RENDŐRÖK EGY BRÜSSZELI LAKÁS AJTAJÁBAN',
    felvezetes:
      'A lezárás alatt tartott házibulira kiszállt a rendőrség. Szájer József annak idején az ereszcsatornán menekült, és utána lemondott a mandátumáról. A lépcsőház zárva – marad az ereszcsatorna.',
    tet: 'Ereszkedj le az utcáig. Ha elkapnak, a bukás a botrányszintedbe kerül.',
    forrasId: 'szajer',
    sulyossag: 1,
  },
  {
    id: 'b_lampa',
    minijatek: 'lampacsere',
    cim: 'AZ OLAF A KÖZVILÁGÍTÁSI SZÁMLÁKAT KÉRI',
    felvezetes:
      'Az Elios-ügyben az uniós csalásellenes hivatal súlyos szabálytalanságokat állapított meg a közvilágítási beruházásoknál, miközben több település sötétben maradt. Ma éjjel még le lehet cserélni a lámpákat – háromszoros áron kiszámlázva.',
    tet: 'Cseréld a lámpákat, de ne akkor, amikor az ellenőr odanéz.',
    forrasId: 'elios',
    sulyossag: 1.1,
  },
  {
    id: 'b_tender',
    minijatek: 'tender',
    cim: 'EGYETLEN AJÁNLAT ÉRKEZETT – MEGINT',
    felvezetes:
      'A Ménesi úti campus felújítását egyetlen beadott ajánlattal, közel 14 milliárdért nyerte el Garancsi István cége. Most új kiírás jön, és a te cégednek pontosan bele kell illenie a feltételekbe.',
    tet: 'Illeszd a céged a kiírás alakjába, amíg a határidő le nem jár.',
    forrasId: 'garancsi_egy_ajanlat',
    sulyossag: 1,
  },
  {
    id: 'b_kormanyinfo',
    minijatek: 'kormanyinfo',
    cim: 'KORMÁNYINFÓ: MA CSAK RÓLAD KÉRDEZNEK',
    felvezetes:
      'Tizennégy újságíró, egy mikrofon és másfél óra. A kérdések mind megjelent ügyekről szólnak, a válaszokat neked kell kiválasztanod.',
    tet: 'Éld túl a kérdéskört úgy, hogy a hitelességed ne fogyjon el.',
    forrasId: 'rogan',
    sulyossag: 1.2,
  },
  {
    id: 'b_offshore',
    minijatek: 'offshore',
    cim: 'EGY KONTÉNER ELAKADT A KIKÖTŐBEN',
    felvezetes:
      'Az MNB alapítványaiba kiszervezett közvagyon jelentős része nem lelhető fel; az érvelés szerint a pénz ott „elvesztette közpénzjellegét”. A tiéd viszont még útközben van, és az auditor már a papírokat kéri.',
    tet: 'Építsd ki a pénz útvonalát Budapestről a célállomásig, mielőtt lejár az audit.',
    forrasId: 'mnb_alapitvany',
    sulyossag: 1.15,
  },
  {
    id: 'b_jacht',
    minijatek: 'adria',
    cim: 'VIDEÓK KERÜLTEK KI AZ ADRIÁRÓL',
    felvezetes:
      'Borkai Zsolt adriai jachtos videói a 2019-es kampány végén kerültek ki. A te hajódon ma éjjel is készülnek felvételek, és egy drón is köröz felette.',
    tet: 'Tartsd egyensúlyban a hajót, és töröld a felvételeket, amíg lehet.',
    forrasId: 'borkai',
    sulyossag: 1.05,
  },
  {
    id: 'b_stadion',
    minijatek: 'stadion',
    cim: 'A FALU LAKOSSÁGÁNÁL NAGYOBB A STADION',
    felvezetes:
      'A felcsúti Pancho Aréna néhány ezer lakosú faluban épült, több ezer néző befogadására. Most neked kell beilleszteni a lelátót a házak közé, mert a nemzeti sportstratégia nem vár.',
    tet: 'Építsd fel a stadiont a megadott kapacitásra – a házak árán.',
    forrasId: 'pancho',
    sulyossag: 1,
  },
];

export const BOTRANY_MAP: Record<string, Botrany> = Object.fromEntries(
  BOTRANYOK.map((b) => [b.id, b]),
);

/** A nyomozás (végjáték) saját, nehezített botránya. */
export const NYOMOZAS: Botrany = {
  id: 'nyomozas',
  minijatek: 'kormanyinfo',
  cim: 'NYOMOZÁS INDULT – A VAGYONVISSZASZERZÉS A KAPUDNÁL ÁLL',
  felvezetes:
    'A botrányszint 100 százalékon áll. A Nemzeti Vagyonvisszaszerzési és Vagyonvédelmi Hivatal 2026-ban országos, összehangolt akciókban kutatta a korrupciós ügyekben eltűnt közpénzt – most a te ügyedben. Egyetlen sajtótájékoztató maradt, amin még lehet nyerni.',
  tet: 'Ha ezt elbukod, kormányváltás: mindent elveszítesz, és nemzeti tőkét kapsz helyette.',
  forrasId: 'vagyonvisszaszerzes',
  sulyossag: 2,
};
