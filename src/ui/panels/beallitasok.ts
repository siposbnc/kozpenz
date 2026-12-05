/** BEÁLLÍTÁSOK panel: hang, mentés, törlés. */

import { playMusic, setMusicEnabled, setSfxEnabled, stopMusic } from '../../engine/audio';
import { emit, S, setState, ujAllapot } from '../../state/gameState';
import { exportal, importal, ment, torol } from '../../state/save';
import { el } from '../dom';
import { datum } from '../format';
import { modal } from '../modal';
import type { PanelDef, PanelPelda } from './tipus';

function keszit(): PanelPelda {
  const hangGomb = el('button', { txt: '' });
  const zeneGomb = el('button', { txt: '' });

  const frissitGombok = () => {
    hangGomb.textContent = `Hangeffektek: ${S.hang ? 'BE' : 'KI'}`;
    zeneGomb.textContent = `Zene: ${S.zene ? 'BE' : 'KI'}`;
  };

  hangGomb.addEventListener('click', () => {
    S.hang = !S.hang;
    setSfxEnabled(S.hang);
    frissitGombok();
    ment(S);
  });
  zeneGomb.addEventListener('click', () => {
    S.zene = !S.zene;
    setMusicEnabled(S.zene);
    if (S.zene) playMusic('meta');
    else stopMusic();
    frissitGombok();
    ment(S);
  });
  frissitGombok();

  const mezo = el('textarea', {
    attr: { rows: '4', placeholder: 'Mentéskód ide…', spellcheck: 'false' },
    style: {
      width: '100%',
      background: '#0a0b14',
      color: 'var(--ink)',
      border: '2px solid var(--line)',
      fontFamily: 'var(--mono)',
      fontSize: '11px',
      padding: '6px',
    },
  }) as HTMLTextAreaElement;

  const node = el('div', { cls: 'panel' }, [
    el('h2', { txt: 'Beállítások' }),
    el('div', { cls: 'actions' }, [hangGomb, zeneGomb]),
    el('div', { cls: 'hr' }),
    el('h2', { txt: 'Mentés' }),
    el('div', {
      cls: 'lead',
      txt: `A játék automatikusan ment a böngészőbe. Utolsó mentés: ${datum(S.utolso)}.`,
    }),
    mezo,
    el('div', { cls: 'actions' }, [
      el('button', {
        txt: 'Mentéskód kiírása',
        on: {
          click: () => {
            mezo.value = exportal(S);
            mezo.select();
          },
        },
      }),
      el('button', {
        txt: 'Mentéskód betöltése',
        on: {
          click: () => {
            const uj = importal(mezo.value);
            if (!uj) {
              void modal({
                cim: 'Hibás mentéskód',
                tartalom: ['Ez a kód nem olvasható. Ellenőrizd, hogy a teljes szöveget beillesztetted-e.'],
                gombok: [{ szoveg: 'Rendben', stilus: 'elsodleges' }],
              });
              return;
            }
            setState(uj);
            ment(S);
            void modal({
              cim: 'Mentés betöltve',
              tartalom: ['A játékállás visszaállt.'],
              gombok: [{ szoveg: 'Hajrá', stilus: 'elsodleges' }],
            });
          },
        },
      }),
    ]),
    el('div', { cls: 'hr' }),
    el('h2', { txt: 'Újrakezdés' }),
    el('div', {
      cls: 'lead',
      txt: 'Ez mindent töröl: pénzt, haverokat, Lex-fát, kitüntetéseket. Nem vonható vissza.',
    }),
    el('div', { cls: 'actions' }, [
      el('button', {
        cls: 'btn-danger',
        txt: 'Teljes törlés',
        on: {
          click: () => {
            void modal({
              cim: 'Biztosan törlöd?',
              kicker: 'VISSZAVONHATATLAN',
              tartalom: ['Minden eltűnik. Mint az alapítványi vagyon.'],
              gombok: [
                {
                  szoveg: 'Igen, töröld',
                  stilus: 'vesz',
                  fn: () => {
                    torol();
                    setState(ujAllapot());
                    ment(S);
                    emit('valtozott');
                  },
                },
                { szoveg: 'Mégsem', stilus: 'ghost' },
              ],
            });
          },
        },
      }),
    ]),
    el('div', { cls: 'hr' }),
    el('div', {
      cls: 'tiny',
      txt: 'KÖZPÉNZ™ – Oligarchaszimulátor. Szatíra. Minden utalás a sajtóban megjelent, dokumentált közügyekre épül; a részletek a FORRÁSOK fülön.',
    }),
  ]);

  return { node, frissit() {} };
}

export const BEALLITAS_PANEL: PanelDef = { id: 'beallitasok', nev: 'Beállítás', keszit };
