/** Kormányváltás: a futam zárása, a két befejezés és a nemzeti tőke. */

import { kormanyvaltas, type VegMod } from '../state/actions';
import { S } from '../state/gameState';
import { ntNyeremeny } from '../state/selectors';
import { BAL } from '../state/balance';
import { FORRASOK } from '../content/sources';
import { el } from './dom';
import { csoport, ft, ido } from './format';
import { modal } from './modal';

function forrasBlokk(id: string): HTMLElement {
  const f = FORRASOK[id];
  return el('div', { cls: 'tiny' }, [
    f.cim + ' ',
    el('a', {
      txt: `(${f.forras}, ${f.ev})`,
      attr: { href: f.url, target: '_blank', rel: 'noopener noreferrer' },
      style: { color: 'var(--blue)' },
    }),
  ]);
}

/**
 * @param kenyszeritett true, ha a nyomozás bukása miatt jöttünk ide
 *                      (ilyenkor nincs „mégsem”)
 */
export async function kormanyvaltasFolyamat(kenyszeritett: boolean): Promise<void> {
  const maradasNt = ntNyeremeny(S, BAL.maradasNtArany);
  const lexDubaj = S.lex['lex_dubaj'] ?? 0;
  const emigNt = ntNyeremeny(S, BAL.emigracioNtArany * (1 + lexDubaj * 0.09));

  let valasztott: VegMod | null = null;

  await modal({
    cim: kenyszeritett ? 'Kormányváltás' : 'Kiszállás a ciklusból',
    kicker: kenyszeritett ? 'A NYOMOZÁS UTOLÉRT' : 'ÖNKÉNTES',
    szeles: true,
    tartalom: [
      kenyszeritett
        ? 'A botrányszint kimaxolt, a sajtótájékoztató elbukott, a vagyonvisszaszerzés megindult. A ciklus véget ért.'
        : 'Lezárhatod a ciklust, és a mostani vagyonodat Nemzeti Tőkére váltod. Minden beruházás, fejlesztés és haver elvész – a Lex-fa, a kitüntetések és a feloldott minijátékok megmaradnak.',
      el('div', { cls: 'stat-list' }, [
        el('div', {}, [el('span', { txt: 'Ebben a ciklusban lapátolva' }), el('b', { txt: ft(S.osszLapatolt) })]),
        el('div', {}, [el('span', { txt: 'Ciklus hossza' }), el('b', { txt: ido(S.futamIdo) })]),
        el('div', {}, [el('span', { txt: 'Megúszott botrány' }), el('b', { txt: `${S.megoldott}` })]),
      ]),
      el('p', {
        txt: 'Két út van. Ez a játékban is, a valóságban is ismerős döntés volt 2026 után:',
      }),
      el('ul', {}, [
        el('li', {
          txt: `MARADSZ: vállalod a nyomozást, de a vagyon teljes értékét nemzeti tőkére váltod (+${csoport(maradasNt)} NT).`,
        }),
        el('li', {
          txt: `EMIGRÁLSZ: Belgrád vagy Dubaj. Kevesebb nemzeti tőke (+${csoport(emigNt)} NT), de a mostani pénzed 2 százaléka kezdőtőke marad.`,
        }),
      ]),
      forrasBlokk('valasztas2026'),
    ],
    gombok: [
      {
        szoveg: `Maradok (+${csoport(maradasNt)} NT)`,
        stilus: 'elsodleges',
        fn: () => void (valasztott = 'maradas'),
      },
      {
        szoveg: `Emigrálok (+${csoport(emigNt)} NT)`,
        stilus: 'vesz',
        fn: () => void (valasztott = 'emigracio'),
      },
      ...(kenyszeritett
        ? []
        : [{ szoveg: 'Mégsem', stilus: 'ghost' as const, fn: () => void (valasztott = null) }]),
    ],
  });

  if (!valasztott) {
    if (!kenyszeritett) return;
    valasztott = 'maradas';
  }

  const e = kormanyvaltas(valasztott);

  await modal({
    cim: e.mod === 'maradas' ? 'Új ciklus, régi lapát' : 'Kiköltöztél',
    kicker: `${S.valtasok}. KORMÁNYVÁLTÁS`,
    tartalom: [
      e.mod === 'maradas'
        ? 'Itthon maradtál. A vagyont lefoglalták, de a kapcsolatok, a tudás és a törvények megmaradtak. Kezdhetjük újra.'
        : 'Egy irányú repülőjegy, kettős állampolgárság. A nyomozás itthon folyik tovább, te viszont már nem itt vagy.',
      el('div', { cls: 'stat-list' }, [
        el('div', {}, [el('span', { txt: 'Szerzett nemzeti tőke' }), el('b', { txt: `+${csoport(e.nt)}` })]),
        el('div', {}, [el('span', { txt: 'Összes nemzeti tőke' }), el('b', { txt: csoport(S.ntOsszes) })]),
        el('div', {}, [el('span', { txt: 'Elkölthető' }), el('b', { txt: csoport(S.nt) })]),
        el('div', {}, [el('span', { txt: 'Kezdőpénz' }), el('b', { txt: ft(e.kezdoPenz) })]),
      ]),
      el('div', {
        cls: 'tiny',
        txt: 'A LEX fülön költheted el a nemzeti tőkét: ezek a „törvények” örökre megmaradnak.',
      }),
    ],
    gombok: [{ szoveg: 'Hajrá', stilus: 'elsodleges' }],
  });
}
