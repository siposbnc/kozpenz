/** Egy botrány teljes menete: felvezetés → minijáték → következmények. */

import type { Botrany } from '../content/botranyok';
import { FORRASOK } from '../content/sources';
import { minijatek } from '../minigames/registry';
import { kihagyBotrany, lezarBotrany } from '../state/actions';
import { S, emit } from '../state/gameState';
import { el } from './dom';
import { ft, szazalek } from './format';
import { futtatMinijatek } from './minijatekFuto';
import { modal } from './modal';
import { kormanyvaltasFolyamat } from './vegjatek';
import { teljesitmenySzoveg } from '../minigames/common';

function forrasBlokk(id: string): HTMLElement | null {
  const f = FORRASOK[id];
  if (!f) return null;
  return el('div', { cls: 'tiny' }, [
    el('b', { txt: 'Mi történt valójában? ' }),
    f.cim + ' ',
    el('a', {
      txt: `(${f.forras}, ${f.ev})`,
      attr: { href: f.url, target: '_blank', rel: 'noopener noreferrer' },
      style: { color: 'var(--blue)' },
    }),
  ]);
}

let fut = false;

export async function botranyFolyamat(b: Botrany): Promise<void> {
  if (fut) return;
  fut = true;
  try {
    const nyomozas = b.id === 'nyomozas';
    const def = minijatek(b.minijatek);
    if (!def) {
      // nincs ilyen minijáték – ne akadjon be az állapot
      kihagyBotrany();
      return;
    }

    let szembe = false;
    await modal({
      cim: b.cim,
      kicker: nyomozas ? 'NYOMOZÁS' : 'BOTRÁNY KITÖRT',
      szeles: nyomozas,
      tartalom: [
        b.felvezetes,
        el('div', { cls: 'warn', txt: b.tet }),
        forrasBlokk(b.forrasId) ?? '',
      ],
      gombok: [
        {
          szoveg: nyomozas ? 'Sajtótájékoztató' : `Szembenézek (${def.nev})`,
          stilus: 'elsodleges',
          fn: () => void (szembe = true),
        },
        ...(nyomozas
          ? []
          : [
              {
                szoveg: 'Kihagyom (pénzbe kerül)',
                stilus: 'ghost' as const,
                fn: () => void (szembe = false),
              },
            ]),
      ],
    });

    if (!szembe) {
      const elotte = S.penz;
      kihagyBotrany();
      await modal({
        cim: 'Nincs reakció',
        tartalom: [
          'A szóvivő szerint az ügy nem érdemel választ. A botrányszint nem tűnt el, és a pénz egy része elment „válságkommunikációra”.',
          `Költség: ${ft(elotte - S.penz)}`,
        ],
        gombok: [{ szoveg: 'Rendben', stilus: 'elsodleges' }],
      });
      return;
    }

    const nehezseg =
      b.sulyossag * (1 + Math.min(0.6, S.futamIdo / 1200) + Math.min(0.4, S.valtasok * 0.08));
    const e = await futtatMinijatek(def, nehezseg, false);

    const elozoRekord = S.rekord[def.id] ?? 0;
    if (e.teljesitmeny > elozoRekord) S.rekord[def.id] = e.teljesitmeny;

    const er = lezarBotrany(e.gyoztes, e.teljesitmeny);

    const sorok: Array<Node | string> = [
      er.szoveg,
      el('div', { cls: 'stat-list' }, [
        el('div', {}, [
          el('span', { txt: 'Teljesítmény' }),
          el('b', { txt: `${teljesitmenySzoveg(er.teljesitmeny)} (${szazalek(er.teljesitmeny * 100)})` }),
        ]),
        er.jutalom > 0
          ? el('div', {}, [el('span', { txt: 'Jutalom' }), el('b', { txt: `+${ft(er.jutalom)}` })])
          : null,
        er.veszteseg > 0
          ? el('div', {}, [el('span', { txt: 'Veszteség' }), el('b', { txt: `−${ft(er.veszteseg)}` })])
          : null,
        el('div', {}, [
          el('span', { txt: 'Botrányszint' }),
          el('b', { txt: szazalek(S.botrany) }),
        ]),
      ].filter(Boolean) as Node[]),
    ];
    if (e.teljesitmeny > elozoRekord && e.teljesitmeny > 0)
      sorok.push(el('div', { cls: 'tiny', txt: 'Új rekord ebben a minijátékban.' }));

    await modal({
      cim: er.gyoztes ? 'Megúsztad' : 'Ez most elbukott',
      kicker: er.gyoztes ? 'AZ ÜGY LEZÁRVA' : 'KÖVETKEZMÉNY',
      tartalom: sorok,
      gombok: [{ szoveg: 'Tovább', stilus: 'elsodleges' }],
    });

    emit('valtozott');

    if (er.vege) await kormanyvaltasFolyamat(true);
  } finally {
    fut = false;
  }
}
