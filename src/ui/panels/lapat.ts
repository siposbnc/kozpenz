/** LAPÁTOLÁS panel: a kézi közpénz-újraelosztás és a futam statisztikái. */

import { BERUHAZASOK } from '../../content/generators';
import { HAVEROK } from '../../content/haverok';
import { initAudio, sfx } from '../../engine/audio';
import { lapatol } from '../../state/actions';
import { BAL } from '../../state/balance';
import { S } from '../../state/gameState';
import {
  botranyRata,
  botranyigHatravan,
  csillapitas,
  hoTermeles,
  kattHozam,
  leplezesSebesseg,
  termeles,
} from '../../state/selectors';
import { csoport, ft, ftPerSec, ido, szazalek } from '../format';
import { el } from '../dom';
import { szoveg } from '../kartya';
import type { PanelDef, PanelPelda } from './tipus';

function keszit(): PanelPelda {
  const kattSzoveg = el('small', { txt: '' });
  const gomb = el(
    'button',
    {
      cls: 'shovel',
      attr: { 'aria-label': 'Lapátolás' },
    },
    ['LAPÁTOLÁS', kattSzoveg],
  );

  const sorok: Record<string, HTMLElement> = {};
  const statLista = el('div', { cls: 'stat-list' });
  const sor = (kulcs: string, cimke: string) => {
    const b = el('b', { txt: '–' });
    sorok[kulcs] = b;
    statLista.append(el('div', {}, [el('span', { txt: cimke }), b]));
  };

  sor('termeles', 'Passzív termelés');
  sor('katt', 'Egy lapátolás');
  sor('ho', 'Botránytermelés');
  sor('csill', 'Botránycsillapítás');
  sor('netto', 'Botrányszint változása');
  sor('lepl', 'Leleplezés tempója');
  sor('kovBotrany', 'Következő botrány');
  sor('ossz', 'Ebben a ciklusban');
  sor('mind', 'Minden ciklusban');
  sor('katts', 'Lapátolások');
  sor('ido', 'Ciklus hossza');
  sor('nt', 'Nemzeti tőke');
  sor('botranyok', 'Megúszott / bukott');

  // „mi jön most?” – irányjelző a következő feloldásokhoz
  const celok = el('div', { cls: 'stat-list' });
  const celSorok: Record<string, HTMLElement> = {};
  const celSor = (kulcs: string, cimke: string) => {
    const b = el('b', { txt: '–' });
    celSorok[kulcs] = b;
    celok.append(el('div', {}, [el('span', { txt: cimke }), b]));
  };
  celSor('gen', 'Következő beruházás');
  celSor('haver', 'Következő haver');
  celSor('allapot', 'Botrányhelyzet');

  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Lapátolás' }),
    el('div', {
      cls: 'lead',
      txt: 'Kattints a lapátra. Minden forint közpénz, és minden forint egy kicsit emeli a botrányszintet.',
    }),
    el('div', { cls: 'shovel-wrap' }, [gomb, statLista]),
    el('div', { cls: 'hr' }),
    el('h2', { txt: 'Mi jön most?', style: { fontSize: '13px' } }),
    celok,
    el('div', { cls: 'hr' }),
    el('div', {
      cls: 'warn',
      txt: 'Ez a játék szatíra. A szereplők valódiak, az ügyek a sajtóban megjelentek, a játékmenet kitalált. Részletek a FORRÁSOK fülön.',
    }),
  ]);

  gomb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    initAudio();
    const n = lapatol();
    sfx('kattint');
    const f = el('span', { cls: 'float', txt: `+${ft(n)}` });
    const r = gomb.getBoundingClientRect();
    const ev = e as PointerEvent;
    f.style.left = `${ev.clientX - r.left}px`;
    f.style.top = `${ev.clientY - r.top}px`;
    gomb.append(f);
    setTimeout(() => f.remove(), 950);
  });

  return {
    node,
    frissit() {
      szoveg(kattSzoveg, `+${ft(kattHozam())}`);
      szoveg(sorok.termeles, ftPerSec(termeles()));
      szoveg(sorok.katt, ft(kattHozam()));
      szoveg(sorok.ho, `${hoTermeles().toFixed(1)} súly`);
      szoveg(sorok.csill, `${csillapitas().toFixed(1)} súly`);
      const n = botranyRata();
      szoveg(sorok.netto, `${n > 0 ? '+' : ''}${n.toFixed(2)} pont/s`);
      sorok.netto.style.color = n > 0 ? 'var(--orange)' : 'var(--green)';
      szoveg(sorok.lepl, `${leplezesSebesseg().toFixed(2)} pont/s`);
      szoveg(
        sorok.kovBotrany,
        S.aktivBotrany ? 'ügy folyamatban' : `kb. ${ido(botranyigHatravan())}`,
      );
      szoveg(sorok.ossz, ft(S.osszLapatolt));
      szoveg(sorok.mind, ft(S.mindenkori));
      szoveg(sorok.katts, csoport(S.kattSzam));
      szoveg(sorok.ido, ido(S.futamIdo));
      szoveg(sorok.nt, `${csoport(S.nt)} (összesen ${csoport(S.ntOsszes)})`);
      szoveg(sorok.botranyok, `${S.megoldott} / ${S.bukott}`);

      const kovGen = BERUHAZASOK.find((b) => (S.gen[b.id] ?? 0) === 0 && S.osszLapatolt < b.felold);
      szoveg(
        celSorok.gen,
        kovGen ? `${kovGen.nev} – még ${ft(kovGen.felold - S.osszLapatolt)}` : 'mind feloldva',
      );
      const kovHaver = HAVEROK.find((h) => (S.haver[h.id] ?? 0) === 0 && S.osszLapatolt < h.felold);
      szoveg(
        celSorok.haver,
        kovHaver ? `${kovHaver.nev} – még ${ft(kovHaver.felold - S.osszLapatolt)}` : 'mind elérhető',
      );
      szoveg(
        celSorok.allapot,
        S.aktivBotrany
          ? 'ügy folyamatban'
          : S.botrany >= BAL.botranyVeszely
            ? `NYOMOZÁS KÖZELEG (${szazalek(BAL.botranyMax - S.botrany)} maradt)`
            : `botrányszint ${szazalek(S.botrany)} – nyomozás 100%-on`,
      );
    },
  };
}

export const LAPAT_PANEL: PanelDef = { id: 'lapat', nev: 'Lapát', keszit };
