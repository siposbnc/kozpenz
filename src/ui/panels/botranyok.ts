/** BOTRÁNYOK panel: a feloldott minijátékok, rekordok és tét nélküli próbajáték. */

import { BOTRANYOK } from '../../content/botranyok';
import { MINIJATEK_LISTA } from '../../minigames/registry';
import { S, emit } from '../../state/gameState';
import { IKON_ASO } from '../../content/sprites';
import { el } from '../dom';
import { szazalek } from '../format';
import { forrasGomb } from '../kartya';
import { spriteEl } from '../../engine/sprite';
import { futtatMinijatek } from '../minijatekFuto';
import { modal } from '../modal';
import type { PanelDef, PanelPelda } from './tipus';

async function proba(id: string): Promise<void> {
  const def = MINIJATEK_LISTA.find((m) => m.id === id);
  if (!def) return;
  const e = await futtatMinijatek(def, 1, false);
  if (e.kihagyva) return;
  const elozo = S.rekord[id] ?? 0;
  if (e.teljesitmeny > elozo) S.rekord[id] = e.teljesitmeny;
  emit('valtozott');
  await modal({
    cim: e.gyoztes ? 'Próbajáték teljesítve' : 'Próbajáték vége',
    kicker: 'NINCS TÉT',
    tartalom: [
      `Teljesítmény: ${szazalek(e.teljesitmeny * 100)}${e.teljesitmeny > elozo ? ' – új rekord!' : ''}`,
      'A próbajáték nem hoz pénzt és nem is kerül semmibe. Igazi tét csak akkor van, ha kitör a botrány.',
    ],
    gombok: [{ szoveg: 'Rendben', stilus: 'elsodleges' }],
  });
}

function keszit(): PanelPelda {
  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Botrányok' }),
    el('div', {
      cls: 'lead',
      txt: 'Ha a botrányszint elszabadul, ezek közül tör ki egy. A minijátékokat beruházással vagy haver beszervezésével oldod fel; itt tét nélkül is gyakorolhatod őket.',
    }),
  ]);

  const grid = el('div', { cls: 'grid' });
  for (const def of MINIJATEK_LISTA) {
    const nyitva = S.minijatekok.includes(def.id);
    const rekord = S.rekord[def.id] ?? 0;
    const b = BOTRANYOK.find((x) => x.minijatek === def.id);

    const torzs = el('div', {}, [
      el('h3', {}, [
        el('span', { txt: nyitva ? def.nev : '??? – zárolt' }),
        el('em', { txt: nyitva ? (rekord > 0 ? `rekord ${szazalek(rekord * 100)}` : 'nincs rekord') : '' }),
      ]),
      el('p', { txt: nyitva ? def.rovid : 'Oldd fel beruházással vagy haver beszervezésével.' }),
      nyitva && b ? el('div', { cls: 'tiny', txt: `Botrány: ${b.cim}` }) : null,
      nyitva ? forrasGomb(def.forrasId) : null,
      nyitva
        ? el('div', { cls: 'price' }, [
            el('button', {
              cls: 'btn-ghost',
              txt: 'Próbajáték',
              on: { click: () => void proba(def.id) },
            }),
          ])
        : null,
    ]);

    const kartyaNode = el('div', { cls: `card${nyitva ? '' : ' locked'}` }, [
      spriteEl(IKON_ASO, 2),
      torzs,
    ]);
    grid.append(kartyaNode);
  }
  node.append(grid);

  node.append(
    el('div', { cls: 'hr' }),
    el('div', {
      cls: 'tiny',
      txt: `Feloldott minijátékok: ${S.minijatekok.length} / ${MINIJATEK_LISTA.length}. A feloldás a kormányváltás után is megmarad.`,
    }),
  );

  return { node, frissit() {} };
}

export const BOTRANY_PANEL: PanelDef = { id: 'botranyok', nev: 'Botrányok', keszit };
