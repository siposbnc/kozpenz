/** Minden hangolható szám egy helyen. */

export const BAL = {
  /** egy lapátolás alaphozama forintban */
  kattAlap: 2.5e5,

  /* ---------------- leleplezés: ez a botrányok órája ----------------
   * A leleplezés folyamatosan telik. Amikor megtelik, kitör egy botrány
   * (minijáték), és a mérő visszaesik. Ettől a minijátékok kiszámítható
   * ritmusban jönnek, függetlenül attól, hogy a botrányszint épp hol áll.
   */
  leplezesMax: 100,
  /** alapsebesség (pont/s): ennyivel telik magától */
  leplezesAlap: 1.35,
  /** a botrányszint ennyiszeresére gyorsíthatja (100%-on 1 + ez) */
  leplezesBotranySzorzo: 1.0,
  /** a jogi fejlesztések legfeljebb ennyire lassíthatják a sajtót */
  leplezesMultMin: 0.45,
  /** két botrány között minimum ennyi másodperc */
  botranyCooldown: 20,

  /* ---------------- botrányszint: ez a nyomozás órája ----------------
   * Nem két nagy szám különbsége (az vagy 0-on ragadt, vagy elszaladt),
   * hanem a botránytermelés és a csillapítás ARÁNYA. Így minden
   * játékszakaszban korlátos marad.
   */
  botranyMax: 100,
  /** alap csillapítás (pont/s) média nélkül */
  csillapitasAlap: 0.3,
  /**
   * A passzív botrányváltozás legfeljebb ennyi pont/s lehet (±).
   * Média nélkül ez a maximum, vagyis ~4 perc alatt kimaxol a botrányszint;
   * elég csillapítással viszont ugyanennyivel csökken is.
   */
  botranyRataMax: 0.4,
  /** e fölött piros a mérő és gyorsul a sajtó */
  botranyVeszely: 70,
  /** ennyi botránynál indul a nyomozás (vég) */
  nyomozasKuszob: 100,
  /** mennyi időt kell játszani, mire a nyomozás egyáltalán indulhat (s) */
  nyomozasMinFutamIdo: 120,

  /* ---------------- offline haladás ---------------- */
  offlineMaxOra: 8,
  offlineHatekonysag: 0.45,

  /* ---------------- botrány kimenetele ---------------- */
  /** minijáték-jutalom: a másodperces termelés ennyiszerese alap győzelemnél */
  minijatekJutalomSec: 45,
  /** bukásnál a pénz ennyi százaléka vész el */
  bukasPenzVeszteseg: 0.25,

  /** győzelem: ennyi botránypontot ír le, és ide esik vissza a leleplezés */
  gyozelemBotranyLeiras: 20,
  gyozelemLeplezes: 0,
  /** bukás: ennyi botránypont jön rá, és innen indul újra a leleplezés */
  bukasBotranyNoveles: 17,
  bukasLeplezes: 35,
  /** kihagyás: olcsóbb botrányban, de hamarabb jön a következő ügy */
  kihagyasBotranyNoveles: 11,
  kihagyasLeplezes: 55,
  kihagyasPenzVeszteseg: 0.12,

  /* ---------------- prestige ---------------- */
  /** nemzeti tőke = (összlapátolt / ntAlap) ^ ntKitevo */
  ntAlap: 1e9,
  ntKitevo: 0.4,
  /** egy (összesen megszerzett) nemzeti tőke ennyi százalék állandó termelésbónuszt ad */
  ntSzazalek: 0.6,
  /** emigráció: kevesebb nemzeti tőke, de marad kezdőpénz */
  emigracioNtArany: 0.55,
  emigracioKezdoPenzArany: 0.02,
  /** maradás: több nemzeti tőke */
  maradasNtArany: 1.0,
} as const;
