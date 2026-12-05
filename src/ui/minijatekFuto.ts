/** Minijáték-futtató: színpad, ciklus, érintőpad, útmutató, eredmény. */

import { initAudio, playMusic, sfx } from '../engine/audio';
import { createStage } from '../engine/canvas';
import { Input, type VKey } from '../engine/input';
import { startLoop } from '../engine/loop';
import type { MinijatekDef } from '../minigames/types';
import { FORRASOK } from '../content/sources';
import { el } from './dom';
import { modal, sajatOverlay } from './modal';

export interface FutasEredmeny {
  gyoztes: boolean;
  teljesitmeny: number;
  kihagyva: boolean;
}

function forrasSor(forrasId: string): HTMLElement | null {
  const f = FORRASOK[forrasId];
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

/** Útmutató-ablak; false = a játékos kihagyja. */
async function utmutato(def: MinijatekDef, kihagyhato: boolean): Promise<boolean> {
  let indul = false;
  const lista = el('ul', {});
  def.utmutato.forEach((u) => lista.append(el('li', { txt: u })));
  const tartalom: Array<Node | string> = [def.rovid, lista];
  const fs = forrasSor(def.forrasId);
  if (fs) tartalom.push(fs);
  await modal({
    cim: def.nev,
    kicker: 'MINIJÁTÉK',
    tartalom,
    gombok: [
      { szoveg: 'Indul', stilus: 'elsodleges', fn: () => void (indul = true) },
      ...(kihagyhato ? [{ szoveg: 'Kihagyom', stilus: 'ghost' as const }] : []),
    ],
  });
  return indul;
}

/** Egyszerre csak egy minijáték futhat. */
let futEppen = false;

export async function futtatMinijatek(
  def: MinijatekDef,
  nehezseg: number,
  kihagyhato = true,
): Promise<FutasEredmeny> {
  if (futEppen) return { gyoztes: false, teljesitmeny: 0, kihagyva: true };
  initAudio();
  const indul = await utmutato(def, kihagyhato);
  if (!indul) return { gyoztes: false, teljesitmeny: 0, kihagyva: true };

  futEppen = true;
  return new Promise<FutasEredmeny>((resolve) => {
    const wrap = el('div', { cls: 'stage' });
    const hudEl = el('span', { txt: '' });
    const felad = el('button', { cls: 'btn-ghost', txt: 'Feladom' });
    wrap.append(
      el('div', { cls: 'stage-top' }, [el('b', { txt: def.nev }), hudEl, felad]),
    );
    const canvasHely = el('div', {});
    wrap.append(canvasHely);
    wrap.append(el('div', { cls: 'stage-hint', txt: def.utmutato[0] }));

    const stage = createStage(() => Math.min(960, canvasHely.clientWidth || window.innerWidth - 40));
    canvasHely.append(stage.cv);
    const input = new Input(stage);

    // érintőpad
    if (def.touchpad !== 'nincs') {
      const pad = el('div', { cls: 'touchpad' });
      const gomb = (jel: string, k: VKey) => {
        const b = el('button', { txt: jel, attr: { 'aria-label': k } });
        const le = (e: Event) => {
          e.preventDefault();
          input.setVirtual(k, true);
        };
        const fel = () => input.setVirtual(k, false);
        b.addEventListener('pointerdown', le);
        b.addEventListener('pointerup', fel);
        b.addEventListener('pointerleave', fel);
        b.addEventListener('pointercancel', fel);
        return b;
      };
      if (def.touchpad === 'balra-jobbra') {
        pad.style.gridTemplateColumns = 'repeat(2, 1fr)';
        pad.append(gomb('◀', 'left'), gomb('▶', 'right'));
      } else {
        pad.append(gomb('◀', 'left'), gomb('▲', 'up'), gomb('▶', 'right'));
        pad.append(gomb('OK', 'action'), gomb('▼', 'down'), gomb('OK', 'action'));
      }
      wrap.append(pad);
    }

    const visszaallit = sajatOverlay(wrap);
    stage.resize();
    playMusic(def.zene);

    let vegeHivva = false;
    const befejez = (gyoztes: boolean, teljesitmeny: number) => {
      if (vegeHivva) return;
      vegeHivva = true;
      futEppen = false;
      loop.stop();
      input.destroy();
      stage.destroy();
      visszaallit();
      playMusic('meta');
      resolve({ gyoztes, teljesitmeny, kihagyva: false });
    };

    felad.addEventListener('click', () => {
      sfx('tilos');
      befejez(false, 0);
    });

    const pelda = def.keszit({
      stage,
      input,
      nehezseg,
      vege: (gyoztes, teljesitmeny) => befejez(gyoztes, teljesitmeny),
    });

    const loop = startLoop((dt) => {
      pelda.update(dt);
      pelda.draw();
      input.endFrame();
      const h = pelda.hud?.();
      if (h !== undefined && hudEl.textContent !== h) hudEl.textContent = h;
    });
  });
}
