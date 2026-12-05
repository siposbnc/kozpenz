/** Beruházások: a passzív közpénz-termelők. */

import {
  IKON_ALAPITVANY,
  IKON_EU,
  IKON_FOLD,
  IKON_KISVASUT,
  IKON_KOZBESZERZES,
  IKON_LAMPA,
  IKON_MAJORSAG,
  IKON_OFFSHORE,
  IKON_STADION,
  IKON_STROMAN,
} from './sprites';

export interface Beruhazas {
  id: string;
  nev: string;
  leiras: string;
  /** első példány ára forintban */
  alapKoltseg: number;
  /** egy példány hozama Ft/másodperc */
  alapHozam: number;
  /** árnövekedés példányonként */
  faktor: number;
  /** botránypont / másodperc / példány */
  ho: number;
  ikon: readonly string[];
  forrasId?: string;
  /** ennyi összlapátolt forintnál jelenik meg */
  felold: number;
  /** az első példány megvásárlásakor feloldott minijáték */
  minijatek?: string;
}

export const BERUHAZASOK: Beruhazas[] = [
  {
    id: 'stroman',
    nev: 'Stróman nagybácsi',
    leiras:
      'Eddig a postán dolgozott, most hat cég ügyvezetője. Nem tudja, mit ír alá, és ez a legnagyobb erénye.',
    alapKoltseg: 1e6,
    alapHozam: 1e5,
    faktor: 1.15,
    ho: 0.25,
    ikon: IKON_STROMAN,
    felold: 0,
  },
  {
    id: 'kozbeszerzes',
    nev: 'Közbeszerzési iroda',
    leiras:
      'Kiírás reggel, határidő délben, egyetlen érvényes ajánlat délután. A Ménesi úti campus így kelt el közel 14 milliárdért, egyetlen beadott ajánlattal.',
    alapKoltseg: 1.2e7,
    alapHozam: 6.5e5,
    faktor: 1.15,
    ho: 0.5,
    ikon: IKON_KOZBESZERZES,
    forrasId: 'garancsi_egy_ajanlat',
    felold: 8e6,
    minijatek: 'tender',
  },
  {
    id: 'eu',
    nev: 'EU-pályázatíró iroda',
    leiras:
      'Brüsszelt szidjuk, de a pályázatot beadjuk. A felcsúti kisvasút 857 millióból 600 milliót kapott az Uniótól.',
    alapKoltseg: 1.5e8,
    alapHozam: 4.5e6,
    faktor: 1.15,
    ho: 1,
    ikon: IKON_EU,
    forrasId: 'kisvasut',
    felold: 1e8,
  },
  {
    id: 'kisvasut',
    nev: 'Felcsúti kisvasút',
    leiras:
      'A pályázatban napi 2560–7080 utas. A valóságban az első évben 48 ezer, 2021-ben alig 11 ezer. Most üzemszünet van.',
    alapKoltseg: 1.8e9,
    alapHozam: 3e7,
    faktor: 1.15,
    ho: 2,
    ikon: IKON_KISVASUT,
    forrasId: 'kisvasut_szunet',
    felold: 1.2e9,
  },
  {
    id: 'stadion',
    nev: 'Stadionprogram',
    leiras:
      'Ha a falunak 1800 lakosa van, akkor 3800 ülőhely kell. A maradék 2000 helyet majd a nemzeti sportstratégia megtölti.',
    alapKoltseg: 2.2e10,
    alapHozam: 2e8,
    faktor: 1.15,
    ho: 4,
    ikon: IKON_STADION,
    forrasId: 'pancho',
    felold: 1.5e10,
    minijatek: 'stadion',
  },
  {
    id: 'kozvilagitas',
    nev: 'Közvilágítás-korszerűsítés',
    leiras:
      'Uniós pénzből cseréljük a lámpákat. Az OLAF súlyos szabálytalanságokat állapított meg, több település pedig közben sötétben maradt.',
    alapKoltseg: 2.6e11,
    alapHozam: 1.4e9,
    faktor: 1.15,
    ho: 8,
    ikon: IKON_LAMPA,
    forrasId: 'elios',
    felold: 1.8e11,
  },
  {
    id: 'fold',
    nev: 'Földosztás és trafikmutyi',
    leiras:
      'Az állami föld és a koncesszió is kincs: csak tudni kell, melyik pályázó melyik polgári körben focizott.',
    alapKoltseg: 3.1e12,
    alapHozam: 9e9,
    faktor: 1.15,
    ho: 16,
    ikon: IKON_FOLD,
    felold: 2e12,
  },
  {
    id: 'alapitvany',
    nev: 'Közvagyon alapítványba',
    leiras:
      'A legszebb trükk: a közpénz átkerül az alapítványba, és ott – az érvelés szerint – „elveszti közpénzjellegét”. Az MNB alapítványaiból több száz milliárd nem lelhető fel.',
    alapKoltseg: 3.8e13,
    alapHozam: 6e10,
    faktor: 1.15,
    ho: 32,
    ikon: IKON_ALAPITVANY,
    forrasId: 'mnb_alapitvany',
    felold: 2.5e13,
  },
  {
    id: 'offshore',
    nev: 'Offshore-hálózat',
    leiras:
      'Ciprus, Belize, Dubaj. A pénz nem eltűnik, csak világot látni megy.',
    alapKoltseg: 4.5e14,
    alapHozam: 4e11,
    faktor: 1.15,
    ho: 64,
    ikon: IKON_OFFSHORE,
    felold: 3e14,
  },
  {
    id: 'majorsag',
    nev: 'Hatvanpusztai majorság',
    leiras:
      'Egy szerény gazdasági épület – körülbelül 20 milliárdért. Édesapám hobbija, semmi közöm hozzá.',
    alapKoltseg: 5.5e15,
    alapHozam: 2.8e12,
    faktor: 1.15,
    ho: 128,
    ikon: IKON_MAJORSAG,
    forrasId: 'hatvanpuszta',
    felold: 3.5e15,
  },
];

export const BERUHAZAS_MAP: Record<string, Beruhazas> = Object.fromEntries(
  BERUHAZASOK.map((b) => [b.id, b]),
);

/** n. példány ára (0-indexelt: ha már van `db`, ez a következő ára). */
export function koltseg(b: Beruhazas, db: number): number {
  return Math.ceil(b.alapKoltseg * Math.pow(b.faktor, db));
}

/** Hány darab vehető `penz`-ből, és mennyiért. */
export function tobbetVesz(
  b: Beruhazas,
  db: number,
  penz: number,
  max: number,
): { db: number; ar: number } {
  let n = 0;
  let ar = 0;
  while (n < max) {
    const k = koltseg(b, db + n);
    if (ar + k > penz) break;
    ar += k;
    n++;
  }
  return { db: n, ar };
}
