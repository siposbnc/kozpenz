/** Egységes bemenet: billentyűzet + érintés/egér + virtuális gombok. */

import type { Stage } from './canvas';

export type VKey = 'left' | 'right' | 'up' | 'down' | 'action';

const KEYMAP: Record<string, VKey> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'action',
  Enter: 'action',
  KeyJ: 'action',
};

export class Input {
  private down = new Set<VKey>();
  private edge = new Set<VKey>();
  private virt = new Set<VKey>();
  private rawDown = new Set<string>();

  pointer = { x: 0, y: 0, down: false, clicked: false, released: false };
  /** Egymás utáni pointer-koordináták a húzáshoz. */
  drag = { dx: 0, dy: 0 };

  private detach: Array<() => void> = [];

  constructor(private stage: Stage) {
    const kd = (e: KeyboardEvent) => {
      const v = KEYMAP[e.code];
      if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
      if (!v) return;
      if (!this.rawDown.has(e.code)) this.edge.add(v);
      this.rawDown.add(e.code);
      this.down.add(v);
    };
    const ku = (e: KeyboardEvent) => {
      const v = KEYMAP[e.code];
      if (!v) return;
      this.rawDown.delete(e.code);
      // csak akkor engedjük el, ha semelyik ide képezett kód sincs lenyomva
      const stillDown = Object.keys(KEYMAP).some(
        (c) => KEYMAP[c] === v && this.rawDown.has(c),
      );
      if (!stillDown) this.down.delete(v);
    };
    window.addEventListener('keydown', kd, { passive: false });
    window.addEventListener('keyup', ku);
    this.detach.push(() => window.removeEventListener('keydown', kd));
    this.detach.push(() => window.removeEventListener('keyup', ku));

    const cv = stage.cv;
    const move = (e: PointerEvent) => {
      const p = this.stage.toLogical(e.clientX, e.clientY);
      this.drag.dx += p.x - this.pointer.x;
      this.drag.dy += p.y - this.pointer.y;
      this.pointer.x = p.x;
      this.pointer.y = p.y;
    };
    const pd = (e: PointerEvent) => {
      e.preventDefault();
      const p = this.stage.toLogical(e.clientX, e.clientY);
      this.pointer.x = p.x;
      this.pointer.y = p.y;
      this.pointer.down = true;
      this.pointer.clicked = true;
      try {
        cv.setPointerCapture?.(e.pointerId);
      } catch {
        /* szintetikus vagy már elengedett pointer – nem baj */
      }
    };
    const pu = () => {
      this.pointer.down = false;
      this.pointer.released = true;
    };
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerdown', pd);
    window.addEventListener('pointerup', pu);
    window.addEventListener('pointercancel', pu);
    this.detach.push(() => cv.removeEventListener('pointermove', move));
    this.detach.push(() => cv.removeEventListener('pointerdown', pd));
    this.detach.push(() => window.removeEventListener('pointerup', pu));
    this.detach.push(() => window.removeEventListener('pointercancel', pu));
  }

  /** Virtuális (képernyőn megjelenő) gomb állapota. */
  setVirtual(k: VKey, on: boolean): void {
    if (on) {
      if (!this.virt.has(k)) this.edge.add(k);
      this.virt.add(k);
    } else {
      this.virt.delete(k);
    }
  }

  held(k: VKey): boolean {
    return this.down.has(k) || this.virt.has(k);
  }

  /** Igaz csak a lenyomás frame-jén. */
  pressed(k: VKey): boolean {
    return this.edge.has(k);
  }

  /** Minden frame végén meghívandó: törli az él-eseményeket. */
  endFrame(): void {
    this.edge.clear();
    this.pointer.clicked = false;
    this.pointer.released = false;
    this.drag.dx = 0;
    this.drag.dy = 0;
  }

  destroy(): void {
    this.detach.forEach((f) => f());
    this.detach = [];
    this.down.clear();
    this.virt.clear();
  }
}
