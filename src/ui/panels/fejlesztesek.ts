/** FEJLESZTÉSEK panel: egyszeri vásárlások kategóriákra bontva. */

import { BERUHAZAS_MAP } from '../../content/generators';
import {
  FEJLESZTESEK,
  KATEGORIA_NEV,
  type Fejlesztes,
  type Kategoria,
} from '../../content/upgrades';
import { veszFejlesztes } from '../../state/actions';
import { S } from '../../state/gameState';
import { el } from '../dom';
import { ft } from '../format';
import { kartya, type KartyaRef } from '../kartya';
import type { PanelDef, PanelPelda } from './tipus';

function latszik(f: Fejlesztes): boolean {
  if (S.fejl.includes(f.id)) return true;
  const u = f.felold;
  if (u.osszLapatolt !== undefined && S.osszLapatolt < u.osszLapatolt) return false;
  if (u.gen) {
    const [id, n] = u.gen;
    if ((S.gen[id] ?? 0) < n) return false;
  }
  if (u.haver && (S.haver[u.haver] ?? 0) <= 0) return false;
  return true;
}

function feloldSzoveg(f: Fejlesztes): string {
  const u = f.felold;
  if (u.gen) {
    const [id, n] = u.gen;
    return `Feloldás: ${n} db ${BERUHAZAS_MAP[id]?.nev ?? id}`;
  }
  if (u.osszLapatolt !== undefined) return `Feloldás: ${ft(u.osszLapatolt)} összlapátolt`;
  return 'Feloldás: haver beszervezése';
}

function hatasSzoveg(f: Fejlesztes): string {
  const h = f.hatas;
  const r: string[] = [];
  if (h.kattMult) r.push(`lapátolás ×${h.kattMult}`);
  if (h.osszMult) r.push(`termelés ×${h.osszMult}`);
  if (h.genMult)
    for (const [k, v] of Object.entries(h.genMult))
      r.push(`${BERUHAZAS_MAP[k]?.nev ?? k} ×${v}`);
  if (h.csillapitas) r.push(`+${h.csillapitas} csillapítás-súly`);
  if (h.csillapitasMult) r.push(`csillapítás ×${h.csillapitasMult}`);
  if (h.leplezesMult) r.push(`leleplezés ×${h.leplezesMult}`);
  if (h.minijatekMult) r.push(`minijáték-jutalom ×${h.minijatekMult}`);
  if (h.kattPasszivSzazalek) r.push(`lapátolás +${h.kattPasszivSzazalek}% a termelésből`);
  if (h.hoMult) r.push(`botránytermelés ×${h.hoMult}`);
  return r.join(' · ');
}

function keszit(): PanelPelda {
  const refek: KartyaRef[] = [];
  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Fejlesztések' }),
    el('div', {
      cls: 'lead',
      txt: 'Egyszeri vásárlások. A média és a jog nem termel pénzt – azt védi meg, amit már megtermeltél.',
    }),
  ]);

  const kategoriak: Kategoria[] = ['kattintas', 'termeles', 'media', 'jog', 'kulonleges'];
  let vanLathato = false;

  for (const kat of kategoriak) {
    const lista = FEJLESZTESEK.filter((f) => f.kategoria === kat);
    const lathatok = lista.filter(latszik);
    const megvett = lathatok.filter((f) => S.fejl.includes(f.id)).length;
    if (lathatok.length === 0) continue;
    vanLathato = true;

    node.append(
      el('h2', {
        txt: `${KATEGORIA_NEV[kat]} (${megvett}/${lista.length})`,
        style: { fontSize: '13px', marginTop: '10px' },
      }),
    );
    const grid = el('div', { cls: 'grid' });
    for (const f of lathatok) {
      const megvan = S.fejl.includes(f.id);
      const k = kartya({
        ikon: f.ikon,
        nev: f.nev,
        jobbFelso: megvan ? 'MEGVAN' : undefined,
        leiras: f.leiras,
        arSzoveg: megvan ? 'megvásárolva' : ft(f.koltseg),
        info: hatasSzoveg(f),
        forrasId: f.forrasId,
        extraCls: megvan ? 'locked' : undefined,
        vehetoE: () => !megvan && S.penz >= f.koltseg,
        onClick: megvan ? undefined : () => veszFejlesztes(f.id),
      });
      refek.push(k);
      grid.append(k.node);
    }
    // a következő, még zárolt fejlesztés megmutatása kedvcsinálóként
    const kovetkezo = lista.find((f) => !latszik(f));
    if (kovetkezo) {
      const z = kartya({
        ikon: kovetkezo.ikon,
        nev: '??? – zárolt',
        leiras: feloldSzoveg(kovetkezo),
        arSzoveg: '—',
        vehetoE: () => false,
        zarolt: true,
      });
      refek.push(z);
      grid.append(z.node);
    }
    node.append(grid);
  }

  if (!vanLathato) {
    node.append(
      el('p', { txt: 'Még nincs elérhető fejlesztés. Lapátolj egy kicsit, aztán gyere vissza.' }),
    );
  }

  return {
    node,
    frissit() {
      for (const r of refek) r.frissit();
    },
  };
}

export const FEJLESZTES_PANEL: PanelDef = {
  id: 'fejlesztesek',
  nev: 'Fejlesztés',
  jelzes: () =>
    FEJLESZTESEK.filter((f) => !S.fejl.includes(f.id) && latszik(f) && S.penz >= f.koltseg).length,
  keszit,
};
