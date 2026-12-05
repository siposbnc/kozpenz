/** HAVEROK panel: beszervezés, szintlépés, szettbónuszok. */

import { HAVEROK, SZETTEK, haverAr } from '../../content/haverok';
import { MINIJATEKOK } from '../../minigames/registry';
import { beszervez } from '../../state/actions';
import { S } from '../../state/gameState';
import { el } from '../dom';
import { csillagok, ft } from '../format';
import { kartya, type KartyaRef } from '../kartya';
import type { PanelDef, PanelPelda } from './tipus';

function elerheto(felold: number): boolean {
  return S.osszLapatolt >= felold || S.mindenkori >= felold * 3;
}

function keszit(): PanelPelda {
  const refek: KartyaRef[] = [];
  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Haverok' }),
    el('div', {
      cls: 'lead',
      txt: 'Valódi közéleti szereplők, dokumentált ügyekkel – a „képességek” természetesen kitaláltak. Mindegyik kártyán ott a forrás. Kormányváltás után a haverok elszóródnak, a feloldott minijátékok megmaradnak.',
    }),
  ]);

  // szettek
  const szettSor = el('div', {});
  for (const sz of SZETTEK) {
    const kesz = sz.tagok.every((t) => (S.haver[t] ?? 0) > 0);
    const nevek = sz.tagok
      .map((t) => HAVEROK.find((h) => h.id === t)?.nev.split(' ')[0] ?? t)
      .join(' + ');
    szettSor.append(
      el('span', {
        cls: `chip${kesz ? ' on' : ''}`,
        txt: `${sz.nev}: ${nevek}${kesz ? ' ✓' : ''}`,
        attr: { title: sz.leiras },
      }),
    );
  }
  node.append(szettSor);

  const grid = el('div', { cls: 'grid' });
  for (const h of HAVEROK) {
    const szint = S.haver[h.id] ?? 0;
    if (szint === 0 && !elerheto(h.felold)) {
      const z = kartya({
        ikon: h.ikon,
        nev: '??? – még nem elérhető',
        leiras: `Feloldás: ${ft(h.felold)} összlapátolt közpénz.`,
        arSzoveg: '—',
        nagyIkon: true,
        extraCls: 'haver',
        vehetoE: () => false,
        zarolt: true,
      });
      refek.push(z);
      grid.append(z.node);
      continue;
    }

    const max = szint >= h.maxSzint;
    const ar = () => haverAr(h, S.haver[h.id] ?? 0);
    const mj = h.minijatek ? MINIJATEKOK[h.minijatek]?.nev : undefined;
    const info = [
      szint > 0 ? h.hatasSzoveg(szint) : `szint 1: ${h.hatasSzoveg(1)}`,
      mj ? `minijáték: ${mj}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const k = kartya({
      ikon: h.ikon,
      nev: `${h.nev} – „${h.cim}”`,
      jobbFelso: csillagok(szint, h.maxSzint),
      leiras: h.leiras,
      arSzoveg: max ? 'maximum' : szint === 0 ? `beszervezés: ${ft(ar())}` : `szint ${szint + 1}: ${ft(ar())}`,
      info,
      forrasId: h.forrasId,
      nagyIkon: true,
      extraCls: 'haver',
      vehetoE: () => !max && S.penz >= ar(),
      onClick: max ? undefined : () => beszervez(h.id),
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

export const HAVER_PANEL: PanelDef = {
  id: 'haverok',
  nev: 'Haverok',
  jelzes: () =>
    HAVEROK.filter((h) => {
      const sz = S.haver[h.id] ?? 0;
      if (sz === 0 && !elerheto(h.felold)) return false;
      return sz < h.maxSzint && S.penz >= haverAr(h, sz);
    }).length,
  keszit,
};
