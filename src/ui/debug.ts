/** Fejlesztői panel (?debug=1): pénz, botrány, minijátékok közvetlen indítása. */

import { MINIJATEK_LISTA } from '../minigames/registry';
import { ellenorizKituntetesek, feloldMinijatek } from '../state/actions';
import { emit, S } from '../state/gameState';
import { el } from './dom';
import { futtatMinijatek } from './minijatekFuto';
import { modal } from './modal';
import { szazalek } from './format';

export function initDebug(): void {
  // konzolból piszkálható állapot teszteléshez
  (window as unknown as { kozpenz: unknown }).kozpenz = S;

  const box = el('div', { cls: 'debug' }, [el('b', { txt: 'DEBUG' })]);

  const gomb = (txt: string, fn: () => void) =>
    box.append(el('button', { txt, on: { click: () => { fn(); emit('valtozott'); } } }));

  gomb('+1 Mrd', () => {
    S.penz += 1e9;
    S.osszLapatolt += 1e9;
    S.mindenkori += 1e9;
  });
  gomb('×1000 pénz', () => {
    S.penz *= 1000;
    S.osszLapatolt = Math.max(S.osszLapatolt, S.penz);
    S.mindenkori = Math.max(S.mindenkori, S.penz);
  });
  gomb('botrány 95%', () => {
    S.botrany = 95;
  });
  gomb('botrány 0%', () => {
    S.botrany = 0;
  });
  gomb('leleplezés +25', () => {
    S.leleplezes = Math.min(100, S.leleplezes + 25);
  });
  gomb('+50 NT', () => {
    S.nt += 50;
    S.ntOsszes += 50;
  });
  gomb('minden minijáték', () => {
    MINIJATEK_LISTA.forEach((m) => feloldMinijatek(m.id));
  });
  gomb('kitüntetés-ellenőrzés', () => ellenorizKituntetesek());

  const valaszto = el('select', {
    style: { fontSize: '10px', width: '100%' },
  }) as HTMLSelectElement;
  for (const m of MINIJATEK_LISTA) {
    valaszto.append(el('option', { txt: m.nev, attr: { value: m.id } }));
  }
  box.append(valaszto);

  const nehez = el('input', {
    attr: { type: 'number', value: '1', step: '0.2', min: '0.4', max: '3' },
    style: { width: '100%', fontSize: '10px' },
  }) as HTMLInputElement;
  box.append(nehez);

  box.append(
    el('button', {
      txt: 'INDÍT',
      on: {
        click: () => {
          const def = MINIJATEK_LISTA.find((m) => m.id === valaszto.value);
          if (!def) return;
          void (async () => {
            const e = await futtatMinijatek(def, Number(nehez.value) || 1, false);
            await modal({
              cim: e.kihagyva ? 'Kihagyva' : e.gyoztes ? 'Nyertél' : 'Vesztettél',
              kicker: 'DEBUG',
              tartalom: [`Teljesítmény: ${szazalek(e.teljesitmeny * 100, 1)}`],
              gombok: [{ szoveg: 'OK', stilus: 'elsodleges' }],
            });
          })();
        },
      },
    }),
  );

  document.body.append(box);
}
