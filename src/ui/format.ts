/** Magyar szám- és pénzformázás. Ez az egyetlen hely, ahol összeg szöveggé válik. */

const EGYSEGEK: Array<[number, string]> = [
  [1e24, 'kvadrillió'],
  [1e21, 'trilliárd'],
  [1e18, 'trillió'],
  [1e15, 'billiárd'],
  [1e12, 'billió'],
  [1e9, 'Mrd'],
  [1e6, 'M'],
  [1e3, 'ezer'],
];

function tizedes(n: number): string {
  const abs = Math.abs(n);
  let d = 0;
  if (abs < 10) d = 2;
  else if (abs < 100) d = 1;
  const s = n.toFixed(d);
  return d === 0 ? s : s.replace('.', ',');
}

export function csoport(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Rövid összeg: „412,5 Mrd Ft”. */
export function ft(n: number): string {
  if (!isFinite(n)) return '∞ Ft';
  const neg = n < 0;
  const a = Math.abs(n);
  let out: string;
  if (a < 1000) {
    out = `${csoport(a)} Ft`;
  } else {
    const hit = EGYSEGEK.find(([v]) => a >= v);
    if (!hit) out = `${csoport(a)} Ft`;
    else out = `${tizedes(a / hit[0])} ${hit[1]} Ft`;
  }
  return neg ? `−${out}` : out;
}

/** Másodperces ráta. */
export function ftPerSec(n: number): string {
  return `${ft(n)}/s`;
}

export function szazalek(n: number, tizedesek = 0): string {
  return `${n.toFixed(tizedesek).replace('.', ',')}%`;
}

export function ido(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const o = Math.floor(s / 3600);
  const p = Math.floor((s % 3600) / 60);
  const m = s % 60;
  if (o > 0) return `${o} ó ${p} p`;
  if (p > 0) return `${p} p ${m} s`;
  return `${m} s`;
}

export function datum(ms: number): string {
  const d = new Date(ms);
  const p = (x: number) => x.toString().padStart(2, '0');
  return `${d.getFullYear()}. ${p(d.getMonth() + 1)}. ${p(d.getDate())}. ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** Csillagok a haver-szinthez. */
export function csillagok(szint: number, max: number): string {
  return '★'.repeat(szint) + '☆'.repeat(Math.max(0, max - szint));
}
