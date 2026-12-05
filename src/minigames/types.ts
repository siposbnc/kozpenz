/** A minijátékok közös szerződése. */

import type { Stage } from '../engine/canvas';
import type { Input } from '../engine/input';

export interface MinijatekCtx {
  stage: Stage;
  input: Input;
  /** 1 = alap; a botrány súlyossága és a futam hossza növeli */
  nehezseg: number;
  /** a játék vége: gyoztes + 0..1 teljesítmény */
  vege(gyoztes: boolean, teljesitmeny: number): void;
}

export interface MinijatekPelda {
  update(dt: number): void;
  draw(): void;
  /** rövid állapotsor a vászon fölé */
  hud?(): string;
}

export interface MinijatekDef {
  id: string;
  nev: string;
  rovid: string;
  /** 2-3 soros útmutató */
  utmutato: string[];
  /** melyik ügyre utal (sources.ts kulcs) */
  forrasId: string;
  zene: string;
  /** mutassa-e a ◀ ▶ + gomb érintőpadot */
  touchpad: 'irany' | 'nincs' | 'balra-jobbra';
  keszit(ctx: MinijatekCtx): MinijatekPelda;
}
