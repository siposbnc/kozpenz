/** KITÜNTETÉSEK panel. */

import { KITUNTETESEK } from '../../content/kitunetesek';
import { IKON_ERDEMREND } from '../../content/sprites';
import { spriteEl } from '../../engine/sprite';
import { S } from '../../state/gameState';
import { el } from '../dom';
import type { PanelDef, PanelPelda } from './tipus';

function keszit(): PanelPelda {
  const megvan = KITUNTETESEK.filter((k) => S.kit.includes(k.id)).length;
  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: `Kitüntetések (${megvan}/${KITUNTETESEK.length})` }),
    el('div', {
      cls: 'lead',
      txt: 'Kozmetikai gyűjtögetés: a kitüntetések a kormányváltás után is megmaradnak.',
    }),
  ]);

  const grid = el('div', { cls: 'grid' });
  for (const k of KITUNTETESEK) {
    const van = S.kit.includes(k.id);
    grid.append(
      el('div', { cls: `card${van ? '' : ' locked'}` }, [
        spriteEl(IKON_ERDEMREND, 2),
        el('div', {}, [
          el('h3', {}, [el('span', { txt: k.nev }), el('em', { txt: van ? '✓' : '' })]),
          el('p', { txt: k.leiras }),
        ]),
      ]),
    );
  }
  node.append(grid);
  return { node, frissit() {} };
}

export const KITUNTETES_PANEL: PanelDef = {
  id: 'kitunetesek',
  nev: 'Kitüntetés',
  keszit,
};
