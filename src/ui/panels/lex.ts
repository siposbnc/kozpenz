/** LEX panel: a kormányváltáson átívelő „törvények” és a ciklus lezárása. */

import { LEXEK } from '../../content/lex';
import { IKON_PARAGRAFUS } from '../../content/sprites';
import { veszLex } from '../../state/actions';
import { BAL } from '../../state/balance';
import { S } from '../../state/gameState';
import { ntNyeremeny } from '../../state/selectors';
import { el } from '../dom';
import { csoport, ft, szazalek } from '../format';
import { kartya, type KartyaRef } from '../kartya';
import type { PanelDef, PanelPelda } from './tipus';
import { kormanyvaltasFolyamat } from '../vegjatek';

function keszit(): PanelPelda {
  const refek: KartyaRef[] = [];
  const nyereseg = ntNyeremeny(S, BAL.maradasNtArany);
  const lehetValtani = S.osszLapatolt >= BAL.ntAlap;

  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Lex-fa' }),
    el('div', {
      cls: 'lead',
      txt: 'Nemzeti Tőkéből vásárolható, örökre megmaradó „törvények”. A nemzeti tőkét kormányváltáskor kapod – minél nagyobb volt a ciklus, annál többet.',
    }),
    el('div', { cls: 'stat-list' }, [
      el('div', {}, [el('span', { txt: 'Elkölthető nemzeti tőke' }), el('b', { txt: csoport(S.nt) })]),
      el('div', {}, [
        el('span', { txt: 'Összes szerzett (állandó bónusz)' }),
        el('b', { txt: `${csoport(S.ntOsszes)} → +${szazalek(S.ntOsszes * BAL.ntSzazalek, 1)} termelés` }),
      ]),
      el('div', {}, [el('span', { txt: 'Kormányváltások' }), el('b', { txt: csoport(S.valtasok) })]),
    ]),
  ]);

  const valtas = el('div', { cls: 'actions' }, [
    el('button', {
      cls: lehetValtani ? 'btn-danger' : '',
      txt: lehetValtani ? `Kormányváltás most (+${csoport(nyereseg)} NT)` : 'Kormányváltás (még nincs elég vagyon)',
      attr: lehetValtani ? {} : { disabled: 'true' },
      on: { click: () => void kormanyvaltasFolyamat(false) },
    }),
  ]);
  node.append(valtas);
  node.append(
    el('div', {
      cls: 'tiny',
      txt: lehetValtani
        ? 'A ciklus lezárása mindent nulláz, kivéve a Lex-fát, a kitüntetéseket és a feloldott minijátékokat.'
        : `Legalább ${ft(BAL.ntAlap)} összlapátolt közpénz kell egy ciklusban, hogy érdemes legyen kiszállni.`,
    }),
  );

  node.append(el('div', { cls: 'hr' }));

  const grid = el('div', { cls: 'grid' });
  for (const l of LEXEK) {
    const szint = S.lex[l.id] ?? 0;
    const max = szint >= l.maxSzint;
    const ar = () => l.ar(S.lex[l.id] ?? 0);
    const k = kartya({
      ikon: IKON_PARAGRAFUS,
      nev: l.nev,
      jobbFelso: `${szint}/${l.maxSzint}`,
      leiras: l.leiras,
      arSzoveg: max ? 'maximum' : `${csoport(ar())} NT`,
      info: szint > 0 ? `most: ${l.hatasSzoveg(szint)}` : `szint 1: ${l.hatasSzoveg(1)}`,
      vehetoE: () => !max && S.nt >= ar(),
      onClick: max ? undefined : () => veszLex(l.id),
    });
    refek.push(k);
    grid.append(k.node);
  }
  node.append(grid);

  return {
    node,
    frissit() {
      for (const r of refek) r.frissit();
    },
  };
}

export const LEX_PANEL: PanelDef = {
  id: 'lex',
  nev: 'Lex',
  jelzes: () => LEXEK.filter((l) => (S.lex[l.id] ?? 0) < l.maxSzint && S.nt >= l.ar(S.lex[l.id] ?? 0)).length,
  keszit,
};
