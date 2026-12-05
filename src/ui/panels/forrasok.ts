/** FORRÁSOK panel: jogi nyilatkozat és minden hivatkozott sajtóanyag. */

import { FORRASOK, JOGI_NYILATKOZAT } from '../../content/sources';
import { el } from '../dom';
import type { PanelDef, PanelPelda } from './tipus';

function keszit(): PanelPelda {
  const nyilatkozat = el('ul', { cls: 'srcs' });
  JOGI_NYILATKOZAT.forEach((s) => nyilatkozat.append(el('li', { txt: s })));

  const lista = el('ul', { cls: 'srcs' });
  for (const f of Object.values(FORRASOK)) {
    lista.append(
      el('li', {}, [
        el('div', {}, [
          el('a', {
            txt: `${f.forras} – ${f.ev}`,
            attr: { href: f.url, target: '_blank', rel: 'noopener noreferrer' },
          }),
        ]),
        el('div', { cls: 'tiny', txt: f.cim }),
      ]),
    );
  }

  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Jogi nyilatkozat' }),
    nyilatkozat,
    el('div', { cls: 'hr' }),
    el('h2', { txt: `Források (${Object.keys(FORRASOK).length})` }),
    el('div', {
      cls: 'lead',
      txt: 'A játékban szereplő minden ügy és név mögött egy itt felsorolt, megjelent sajtóanyag áll.',
    }),
    lista,
    el('div', { cls: 'hr' }),
    el('div', {
      cls: 'tiny',
      txt: 'Szándékosan kimaradt a játékból minden olyan ügy, amely gyermekeket vagy szexuális bántalmazást érint – azokból nem lehet és nem is szabad viccet csinálni.',
    }),
  ]);

  return { node, frissit() {} };
}

export const FORRAS_PANEL: PanelDef = { id: 'forrasok', nev: 'Források', keszit };
