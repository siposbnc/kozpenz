/** A minijátékok nyilvántartása. Minden játék önálló modul. */

import { ADRIA } from './adria';
import { ERDEI_ASAS } from './erdeiAsas';
import { ERESZCSATORNA } from './ereszcsatorna';
import { KORMANYINFO } from './kormanyinfo';
import { LAMPACSERE } from './lampacsere';
import { OFFSHORE } from './offshore';
import { STADION } from './stadion';
import { TENDER } from './tender';
import type { MinijatekDef } from './types';

export const MINIJATEK_LISTA: MinijatekDef[] = [
  ERDEI_ASAS,
  ERESZCSATORNA,
  LAMPACSERE,
  TENDER,
  KORMANYINFO,
  OFFSHORE,
  ADRIA,
  STADION,
];

export const MINIJATEKOK: Record<string, MinijatekDef> = Object.fromEntries(
  MINIJATEK_LISTA.map((m) => [m.id, m]),
);

export function minijatek(id: string): MinijatekDef | undefined {
  return MINIJATEKOK[id];
}
