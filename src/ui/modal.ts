/** Modális ablakok az overlay fölött. Egyszerre egy látszik, a többi várakozik. */

import { sfx } from '../engine/audio';
import { el, overlay, urit } from './dom';

export interface Gomb {
  szoveg: string;
  stilus?: 'elsodleges' | 'vesz' | 'ghost';
  /** false visszatérés esetén nem záródik be */
  fn?: () => boolean | void;
}

export interface ModalOpts {
  cim: string;
  kicker?: string;
  tartalom?: Array<Node | string>;
  gombok?: Gomb[];
  szeles?: boolean;
  /** kattintás az overlayre bezárja */
  zarhato?: boolean;
}

interface Bejegyzes {
  opts: ModalOpts;
  kesz: () => void;
}

const sor: Bejegyzes[] = [];
let aktiv: Bejegyzes | null = null;

function rajzol(): void {
  const ov = overlay();
  urit(ov);
  if (!aktiv) {
    ov.hidden = true;
    document.body.classList.remove('modalis');
    return;
  }
  const { opts } = aktiv;
  const box = el('div', { cls: `modal${opts.szeles ? ' wide' : ''}`, attr: { role: 'dialog' } });
  if (opts.kicker) box.append(el('div', { cls: 'kicker', txt: opts.kicker }));
  box.append(el('h2', { txt: opts.cim }));
  for (const t of opts.tartalom ?? []) {
    box.append(typeof t === 'string' ? el('p', { txt: t }) : t);
  }
  if (opts.gombok?.length) {
    const sorDiv = el('div', { cls: 'actions' });
    for (const g of opts.gombok) {
      const cls =
        g.stilus === 'elsodleges'
          ? 'btn-primary'
          : g.stilus === 'vesz'
            ? 'btn-danger'
            : g.stilus === 'ghost'
              ? 'btn-ghost'
              : '';
      sorDiv.append(
        el('button', {
          cls,
          txt: g.szoveg,
          on: {
            click: () => {
              sfx('valaszt');
              const r = g.fn?.();
              if (r !== false) zar();
            },
          },
        }),
      );
    }
    box.append(sorDiv);
  }
  ov.append(box);
  ov.hidden = false;
  document.body.classList.add('modalis');
  (box.querySelector('button') as HTMLButtonElement | null)?.focus();
}

export function modal(opts: ModalOpts): Promise<void> {
  return new Promise((res) => {
    const b: Bejegyzes = { opts, kesz: res };
    if (aktiv) sor.push(b);
    else {
      aktiv = b;
      rajzol();
    }
  });
}

export function zar(): void {
  const volt = aktiv;
  aktiv = sor.shift() ?? null;
  rajzol();
  volt?.kesz();
}

/** Teljes overlay-tartalom cseréje (minijátékoknál kell). */
export function sajatOverlay(tartalom: HTMLElement): () => void {
  const ov = overlay();
  const mentett = Array.from(ov.childNodes);
  urit(ov);
  ov.append(tartalom);
  ov.hidden = false;
  document.body.classList.add('modalis');
  return () => {
    urit(ov);
    mentett.forEach((n) => ov.append(n));
    if (!aktiv) {
      ov.hidden = true;
      document.body.classList.remove('modalis');
    }
  };
}

export function vanModal(): boolean {
  return aktiv !== null;
}
