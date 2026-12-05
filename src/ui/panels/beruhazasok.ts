/** BERUHÁZÁSOK panel: a passzív termelők vásárlása. */

import { BERUHAZASOK, koltseg, tobbetVesz } from '../../content/generators';
import { vesz } from '../../state/actions';
import { emit, S } from '../../state/gameState';
import { genHozam, osszesit } from '../../state/selectors';
import { el } from '../dom';
import { ft, ftPerSec } from '../format';
import { kartya, type KartyaRef } from '../kartya';
import type { PanelDef, PanelPelda } from './tipus';

let mennyiseg: 1 | 10 | 100 = 1;

function elerheto(id: string, felold: number): boolean {
  return (S.gen[id] ?? 0) > 0 || S.osszLapatolt >= felold || S.mindenkori >= felold * 3;
}

function keszit(): PanelPelda {
  const grid = el('div', { cls: 'grid' });
  const refek: KartyaRef[] = [];
  const arSzovegek: Array<{ node: HTMLElement; id: string }> = [];

  const valaszto = el('div', { cls: 'actions' });
  ([1, 10, 100] as const).forEach((m) => {
    const b = el('button', {
      txt: m === 100 ? 'max 100' : `${m}×`,
      cls: mennyiseg === m ? 'btn-primary' : '',
      on: {
        click: () => {
          mennyiseg = m;
          emit('valtozott');
        },
      },
    });
    valaszto.append(b);
  });

  const o = osszesit();
  let zaroltMutatva = 0;
  for (const b of BERUHAZASOK) {
    const db = S.gen[b.id] ?? 0;
    if (!elerheto(b.id, b.felold)) {
      // csak a következő egy-két zárolt elemet mutatjuk kedvcsinálónak
      if (zaroltMutatva >= 2) break;
      zaroltMutatva++;
      const zar = kartya({
        ikon: b.ikon,
        nev: '??? – még nem elérhető',
        leiras: `Feloldás: ${ft(b.felold)} összlapátolt közpénz ebben a ciklusban.`,
        arSzoveg: '—',
        vehetoE: () => false,
        zarolt: true,
      });
      refek.push(zar);
      grid.append(zar.node);
      continue;
    }

    const ar = () =>
      mennyiseg === 1
        ? koltseg(b, S.gen[b.id] ?? 0)
        : tobbetVesz(b, S.gen[b.id] ?? 0, Number.MAX_SAFE_INTEGER, mennyiseg).ar;

    const k = kartya({
      ikon: b.ikon,
      nev: b.nev,
      jobbFelso: `${db} db`,
      leiras: b.leiras,
      arSzoveg: ft(ar()),
      info: db > 0 ? `együtt ${ftPerSec(genHozam(S, b.id, o))}` : `${ftPerSec(b.alapHozam * o.osszMult)} / db`,
      ho: `botránysúly: ${b.ho.toString().replace('.', ',')} / db`,
      forrasId: b.forrasId,
      vehetoE: () => S.penz >= ar(),
      onClick: () => vesz(b.id, mennyiseg),
    });
    refek.push(k);
    arSzovegek.push({ node: k.node.querySelector('.price b') as HTMLElement, id: b.id });
    grid.append(k.node);
  }

  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Beruházások' }),
    el('div', {
      cls: 'lead',
      txt: 'Minden beruházás passzívan termel – és passzívan növeli a botrányszintet is. A drágább gépezet többet hoz, de jobban is látszik.',
    }),
    valaszto,
    grid,
  ]);

  return {
    node,
    frissit() {
      for (const r of refek) r.frissit();
      for (const a of arSzovegek) {
        const b = BERUHAZASOK.find((x) => x.id === a.id)!;
        const db = S.gen[b.id] ?? 0;
        const ar =
          mennyiseg === 1
            ? koltseg(b, db)
            : tobbetVesz(b, db, Number.MAX_SAFE_INTEGER, mennyiseg).ar;
        const txt = ft(ar);
        if (a.node && a.node.textContent !== txt) a.node.textContent = txt;
      }
    },
  };
}

export const BERUHAZAS_PANEL: PanelDef = {
  id: 'beruhazasok',
  nev: 'Beruházás',
  jelzes: () =>
    BERUHAZASOK.filter(
      (b) => elerheto(b.id, b.felold) && S.penz >= koltseg(b, S.gen[b.id] ?? 0),
    ).length,
  keszit,
};
