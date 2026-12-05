/**
 * Hírfolyam: szatirikus címek. Egy részük állandó, más részük a játékállásból
 * generálódik. A valós ügyekre utaló sorok mellett a FORRÁSOK panelen
 * megtalálható a hivatkozás.
 */

import { ft } from '../ui/format';
import type { GameState } from '../state/gameState';
import { BERUHAZASOK } from './generators';

export const ALLANDO_HIREK: string[] = [
  'A kormány szerint a gazdaság erősödik, a lakosság szerint a gyanú is.',
  'Kiderült: a legdrágább lámpa is csak világít.',
  'Rekord: idén már a hetedik stadion épül olyan faluban, ahol nincs csapat.',
  'Szakértő: a közbeszerzés akkor a legtisztább, ha senki nem tud róla.',
  'A miniszter nem emlékszik, de a jegyzőkönyv igen.',
  'Elemzés: a stróman nem foglalkozás, hanem életforma.',
  'Az alapítvány közleményt adott ki arról, hogy nem ad ki közleményt.',
  'A kisvasút ma sem járt, de a pályázat teljesült.',
  'Kormányzati forrás: aki kérdez, az nem is igazi újságíró.',
  'Az ügyészség vizsgálja, hogy kell-e vizsgálni.',
  'Felmérés: a válaszadók 71 százaléka szerint „valaki biztosan lenyúlta”.',
  'Új pályázat: vidéki infrastruktúra fejlesztése egyetlen magánbirtok körül.',
  'A szóvivő szerint a kérdés sugalmazó, provokatív és egyébként is igaz.',
  'Hétvégi program: nyílt nap a kormányközeli cégek osztalékánál.',
  'A közgazdász szerint a pénz nem tűnik el, csak gazdát cserél.',
  'Óriásplakát-rekord: az országban már több arc van, mint buszmegálló.',
  'A számvevőszék jelentése szerint minden rendben, csak a pénz nincs sehol.',
  'Európai Bizottság: „Önök most mit mondtak?”',
  'A lámpák kiégtek, a számlák kifizetve.',
  'Bejelentés: a nemzeti konzultáció eredménye szerint mindenki egyetért velünk.',
  'Belső kör: a legfontosabb beruházás az, amiről nem jelenik meg cikk.',
  'Közleményt adtunk ki arról, hogy a közlemény nem minősül válasznak.',
  'A hatóság szerint a dokumentum nem közérdekű, csak érdekes.',
  'Hír: az erdőben gombászók idén fémdetektort is visznek.',
];

/** A játékállásból generált, személyre szabott címek. */
export function dinamikusHirek(s: GameState): string[] {
  const out: string[] = [];
  const db = (id: string) => s.gen[id] ?? 0;

  if (db('stroman') >= 10)
    out.push(
      `Hír: ${db('stroman')} új ügyvezető jelent meg ugyanazon a lépcsőházi címen.`,
    );
  if (db('kozbeszerzes') >= 5)
    out.push('A közbeszerzési értesítőben ma is egyetlen pályázó szerepel.');
  if (db('eu') >= 5) out.push('Brüsszel pénzéből szidjuk Brüsszelt – immár ipari méretekben.');
  if (db('kisvasut') >= 3)
    out.push('A kisvasút utasszáma ismét nulla, a támogatás ismét megérkezett.');
  if (db('stadion') >= 3)
    out.push('Új stadion épül egy faluban, ahol a nézőtér kétszer annyi, mint a lakosság.');
  if (db('kozvilagitas') >= 3)
    out.push('Újabb település maradt sötétben, miközben a lámpaszámla háromszorozódott.');
  if (db('alapitvany') >= 2)
    out.push('Az alapítvány vagyona elvesztette közpénzjellegét, majd a nyomát is.');
  if (db('offshore') >= 2) out.push('A pénz Dubajba ment nyaralni, és kiköltözött.');
  if (db('majorsag') >= 1)
    out.push('A gazdasági épületbe liftet szereltek. A traktoroknak nehéz a lépcső.');

  if (s.botrany > 75) out.push('A sajtó szerint „napok kérdése, hogy kipattanjon” – hetek óta.');
  if (s.leleplezes > 60)
    out.push('Oknyomozó portál újabb részt közöl a sorozatból. A sorozatnak nyolc része van.');
  if (s.megoldott >= 3)
    out.push(`Megúszott botrányok száma ebben a ciklusban: ${s.megoldott}. Gratulálunk.`);
  if (s.penz > 0) out.push(`Vagyonbecslés: a kezelésedben lévő összeg ${ft(s.penz)}.`);
  if (s.valtasok >= 1)
    out.push(`Visszatértél. ${s.valtasok}. ciklus, ugyanaz a lapát, új névjegykártya.`);

  const top = BERUHAZASOK.filter((b) => db(b.id) > 0).at(-1);
  if (top) out.push(`A portfólió csúcsa: ${top.nev} (${db(top.id)} db).`);

  return out;
}
