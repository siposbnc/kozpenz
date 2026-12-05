/** Minden hangolható szám egy helyen. */

export const BAL = {
  /** egy lapátolás alaphozama forintban */
  kattAlap: 2.5e5,

  /** botrányskála */
  botranyMax: 100,
  /** alap csillapítás (pont/s) média nélkül */
  csillapitasAlap: 0.3,
  /** ennyi botrány fölött indulhat esemény */
  botranyKuszob: 50,
  /** két botrányesemény között minimum ennyi másodperc */
  botranyCooldown: 35,
  /** véletlen esemény esélye másodpercenként a küszöb fölött (botrány/100 arányban) */
  botranyEselyMax: 0.09,
  /** ennyi botránynál indul a nyomozás (vég) */
  nyomozasKuszob: 100,

  /** leleplezés skála és alapsebesség (pont/s) */
  leplezesMax: 100,
  leplezesAlap: 0.06,
  /** a leleplezés a botrány arányában is gyorsul */
  leplezesBotranyHatas: 0.05,
  /** leleplezés hatása: ennyivel csökkenti a csillapítást arányosan (0..1) */
  leplezesCsillapitasRontas: 0.5,

  /** offline haladás */
  offlineMaxOra: 8,
  offlineHatekonysag: 0.45,

  /** minijáték-jutalom: a másodperces termelés ennyiszerese alap győzelemnél */
  minijatekJutalomSec: 45,
  /** bukásnál a pénz ennyi százaléka vész el */
  bukasPenzVeszteseg: 0.25,
  /** bukásnál ennyi botránypont marad (nem nullázódik teljesen) */
  bukasBotranyMarad: 55,
  /** győzelemnél ennyi botránypontot ír le */
  gyozelemBotranyLeiras: 42,
  /** győzelemnél ennyi leleplezést ír le */
  gyozelemLeplezesLeiras: 6,
  /** kihagyott botrány: ennyi botránypont marad + ennyi pénz bánat */
  kihagyasBotranyMarad: 80,
  kihagyasPenzVeszteseg: 0.12,

  /** prestige: nemzeti tőke = (összlapátolt / ntAlap) ^ ntKitevo */
  ntAlap: 1e9,
  ntKitevo: 0.4,
  /** egy (összesen megszerzett) nemzeti tőke ennyi százalék állandó termelésbónuszt ad */
  ntSzazalek: 0.6,
  /** emigráció: kevesebb nemzeti tőke, de marad kezdőpénz */
  emigracioNtArany: 0.55,
  emigracioKezdoPenzArany: 0.02,
  /** maradás: több nemzeti tőke */
  maradasNtArany: 1.0,

  /** mennyi időt kell játszani, mire a nyomozás egyáltalán indulhat (s) */
  nyomozasMinFutamIdo: 90,
} as const;
