/** A felület váza: HUD, fülek, panel-tartó, hírfolyam. */

import { ALLANDO_HIREK, dinamikusHirek } from '../content/hirek';
import { sfx } from '../engine/audio';
import { shuffle } from '../engine/rng';
import { BAL } from '../state/balance';
import { on, S } from '../state/gameState';
import { botranyRata, botranyigHatravan, termeles } from '../state/selectors';
import { el, urit } from './dom';
import { ft, ftPerSec, ido, szazalek } from './format';
import { szoveg } from './kartya';
import { BEALLITAS_PANEL } from './panels/beallitasok';
import { BERUHAZAS_PANEL } from './panels/beruhazasok';
import { BOTRANY_PANEL } from './panels/botranyok';
import { FEJLESZTES_PANEL } from './panels/fejlesztesek';
import { FORRAS_PANEL } from './panels/forrasok';
import { HAVER_PANEL } from './panels/haverok';
import { KITUNTETES_PANEL } from './panels/kitunetesek';
import { LAPAT_PANEL } from './panels/lapat';
import { LEX_PANEL } from './panels/lex';
import type { PanelDef, PanelPelda } from './panels/tipus';

const PANELEK: PanelDef[] = [
  LAPAT_PANEL,
  BERUHAZAS_PANEL,
  FEJLESZTES_PANEL,
  HAVER_PANEL,
  BOTRANY_PANEL,
  LEX_PANEL,
  KITUNTETES_PANEL,
  FORRAS_PANEL,
  BEALLITAS_PANEL,
];

export interface Shell {
  frissit(): void;
  valtFul(id: string): void;
}

export function initShell(): Shell {
  const app = document.getElementById('app')!;
  urit(app);

  /* ---- HUD ---- */
  const penzEl = el('b', { txt: '0 Ft' });
  const perSecEl = el('span', { txt: '' });
  const hoFill = el('div', { cls: 'meter-fill m-heat' });
  const hoSzam = el('b', { txt: '0%' });
  const hoRata = el('span', { txt: '' });
  const leplFill = el('div', { cls: 'meter-fill m-exp' });
  const leplSzam = el('b', { txt: '0%' });

  const leplInfo = el('span', { cls: 'tiny', txt: '' });
  const hud = el('div', { cls: 'hud' }, [
    el('div', { cls: 'hud-money' }, [penzEl, perSecEl]),
    el('div', { cls: 'meter' }, [
      el('div', { cls: 'meter-top' }, [el('span', { txt: 'Leleplezés' }), leplSzam]),
      el('div', { cls: 'meter-bar' }, [leplFill]),
      leplInfo,
    ]),
    el('div', { cls: 'meter' }, [
      el('div', { cls: 'meter-top' }, [el('span', { txt: 'Botrányszint' }), hoSzam]),
      el('div', { cls: 'meter-bar' }, [hoFill]),
      hoRata,
    ]),
  ]);
  hoRata.className = 'tiny';

  /* ---- fülek ---- */
  let aktiv = PANELEK[0].id;
  let pelda: PanelPelda | null = null;
  let ujraKell = true;

  const fulek = el('nav', { cls: 'tabs', attr: { role: 'tablist' } });
  const fulGombok = new Map<string, { gomb: HTMLElement; badge: HTMLElement }>();
  for (const p of PANELEK) {
    const badge = el('span', { cls: 'badge', txt: '' });
    badge.style.display = 'none';
    const gomb = el(
      'button',
      {
        cls: 'tab',
        attr: { role: 'tab', 'aria-selected': p.id === aktiv ? 'true' : 'false' },
        on: {
          click: () => {
            valtFul(p.id);
            sfx('valaszt');
          },
        },
      },
      [p.nev, badge],
    );
    fulGombok.set(p.id, { gomb, badge });
    fulek.append(gomb);
  }

  const panelHely = el('div', { style: { minHeight: '0', display: 'grid' } });

  /* ---- hírfolyam ---- */
  const track = el('div', { cls: 'ticker-track' });
  const ticker = el('div', { cls: 'ticker' }, [
    el('span', { cls: 'brand', txt: 'HÍRFOLYAM' }),
    el('div', { style: { overflow: 'hidden', flex: '1 1 auto' } }, [track]),
  ]);

  function hirekUjra(): void {
    const sajat = S.hirek.slice(0, 5);
    const dinamikus = dinamikusHirek(S);
    const keszlet = shuffle([...ALLANDO_HIREK]).slice(0, 10);
    const sorok = [...sajat, ...dinamikus, ...keszlet];
    urit(track);
    for (const s of sorok) {
      track.append(el('span', {}, [el('b', { txt: '◆ ' }), s]));
    }
    // animáció újraindítása
    track.style.animation = 'none';
    void track.offsetWidth;
    track.style.animation = '';
  }

  app.append(hud, fulek, panelHely, ticker);

  function valtFul(id: string): void {
    aktiv = id;
    for (const [pid, { gomb }] of fulGombok)
      gomb.setAttribute('aria-selected', pid === id ? 'true' : 'false');
    ujraKell = true;
  }

  function ujraEpit(): void {
    const def = PANELEK.find((p) => p.id === aktiv) ?? PANELEK[0];
    const megtartottScroll = pelda?.node.scrollTop ?? 0;
    pelda = def.keszit();
    urit(panelHely);
    panelHely.append(pelda.node);
    pelda.node.scrollTop = megtartottScroll;
    ujraKell = false;
  }

  on('valtozott', () => {
    ujraKell = true;
  });
  on('hir', () => hirekUjra());

  hirekUjra();
  ujraEpit();

  let badgeAkku = 0;

  return {
    valtFul,
    frissit() {
      if (ujraKell) ujraEpit();

      szoveg(penzEl, ft(S.penz));
      szoveg(perSecEl, `${ftPerSec(termeles())} · ciklus #${S.valtasok + 1}`);

      const ho = (S.botrany / BAL.botranyMax) * 100;
      hoFill.style.width = `${ho}%`;
      hoFill.classList.toggle('hot', S.botrany >= BAL.botranyVeszely);
      szoveg(hoSzam, szazalek(S.botrany));
      const r = botranyRata();
      szoveg(
        hoRata,
        S.aktivBotrany
          ? 'ügy folyamatban – az óra áll'
          : `${r > 0 ? '+' : ''}${r.toFixed(2)} pont/s · 100%-on nyomozás indul`,
      );
      hoRata.style.color = r > 0 ? 'var(--orange)' : 'var(--green)';

      leplFill.style.width = `${(S.leleplezes / BAL.leplezesMax) * 100}%`;
      szoveg(leplSzam, szazalek(S.leleplezes));
      const hatra = botranyigHatravan();
      szoveg(
        leplInfo,
        S.aktivBotrany
          ? 'kitört az ügy'
          : `ha megtelik, kitör a botrány – kb. ${ido(hatra)}`,
      );

      pelda?.frissit();

      badgeAkku++;
      if (badgeAkku % 20 === 0) {
        for (const p of PANELEK) {
          const ref = fulGombok.get(p.id);
          if (!ref) continue;
          const n = p.jelzes?.() ?? 0;
          if (n > 0) {
            ref.badge.style.display = '';
            szoveg(ref.badge, String(n));
          } else {
            ref.badge.style.display = 'none';
          }
        }
      }
    },
  };
}
