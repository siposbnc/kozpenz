/** Közös vásárlókártya a beruházás-, fejlesztés- és haverpanelhez. */

import { spriteEl } from '../engine/sprite';
import { FORRASOK } from '../content/sources';
import { el } from './dom';
import { modal } from './modal';

export interface KartyaOpts {
  ikon: readonly string[];
  nev: string;
  jobbFelso?: string;
  leiras: string;
  arSzoveg: string;
  /** jobb oldali kiegészítő sor (pl. hozam) */
  info?: string;
  /** botrány-információ */
  ho?: string;
  forrasId?: string;
  nagyIkon?: boolean;
  extraCls?: string;
  onClick?: () => void;
  /** megvehető-e most */
  vehetoE: () => boolean;
  /** zárolt (nem jelenik meg / szürke) */
  zarolt?: boolean;
}

export interface KartyaRef {
  node: HTMLElement;
  frissit(): void;
}

export function forrasGomb(forrasId: string): HTMLElement | null {
  const f = FORRASOK[forrasId];
  if (!f) return null;
  return el('button', {
    cls: 'src-link',
    txt: `Mi történt valójában? (${f.forras}, ${f.ev})`,
    on: {
      click: (e) => {
        e.stopPropagation();
        void modal({
          cim: 'A valódi ügy',
          kicker: 'FORRÁS',
          tartalom: [
            f.cim,
            el('p', {}, [
              el('a', {
                txt: `${f.forras} – ${f.ev}`,
                attr: { href: f.url, target: '_blank', rel: 'noopener noreferrer' },
                style: { color: 'var(--blue)' },
              }),
            ]),
            el('div', {
              cls: 'tiny',
              txt: 'A játék szatíra: a fenti ügy valós és megjelent a sajtóban, a játékmenet kitalált. Folyamatban lévő eljárásnál a gyanú nem azonos a bűnösséggel.',
            }),
          ],
          gombok: [{ szoveg: 'Értem', stilus: 'elsodleges' }],
        });
      },
    },
  });
}

export function kartya(o: KartyaOpts): KartyaRef {
  const ikon = spriteEl(o.ikon, o.nagyIkon ? 3 : 2);
  const fejBal = el('span', { txt: o.nev });
  const fejJobb = o.jobbFelso ? el('em', { txt: o.jobbFelso }) : null;
  const ar = el('b', { txt: o.arSzoveg });
  const info = el('span', { cls: 'tiny', txt: o.info ?? '' });

  const torzs = el('div', {}, [
    el('h3', {}, [fejBal, fejJobb]),
    el('p', { txt: o.leiras }),
    el('div', { cls: 'price' }, [ar, info]),
    o.ho ? el('div', { cls: 'heat', txt: o.ho }) : null,
    o.forrasId ? forrasGomb(o.forrasId) : null,
  ]);

  const node = el(
    'button',
    {
      cls: `card${o.extraCls ? ' ' + o.extraCls : ''}`,
      on: o.onClick ? { click: () => o.onClick!() } : {},
    },
    [ikon, torzs],
  ) as HTMLElement;

  if (o.zarolt) node.classList.add('locked');

  return {
    node,
    frissit() {
      const ok = o.vehetoE();
      node.classList.toggle('buyable', ok && !o.zarolt);
      (node as HTMLButtonElement).disabled = !!o.zarolt;
    },
  };
}

/** Szövegfrissítő segítő: csak akkor ír, ha változott (villogás ellen). */
export function szoveg(n: HTMLElement, txt: string): void {
  if (n.textContent !== txt) n.textContent = txt;
}
