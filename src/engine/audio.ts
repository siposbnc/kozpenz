/**
 * Chiptune hang WebAudio-ból, fájl nélkül: négyszög/háromszög/zaj oszcillátorok
 * + apró lépés-szekvenszer a zenéhez.
 */

type Wave = OscillatorType;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxOn = true;
let musicOn = true;

export function setSfxEnabled(v: boolean): void {
  sfxOn = v;
}

export function setMusicEnabled(v: boolean): void {
  musicOn = v;
  if (musicGain && ctx) musicGain.gain.value = v ? 0.1 : 0;
  if (!v) stopMusic();
}

/** Első felhasználói interakciónál kell meghívni (böngésző-szabály). */
export function initAudio(): void {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  const AC: typeof AudioContext =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  // Kompresszor a végén: a sűrű lapátolásnál egymásra csúszó hangok így sem
  // torzítanak, és a mély réteg is megmarad.
  const komp = ctx.createDynamicsCompressor();
  komp.threshold.value = -16;
  komp.knee.value = 26;
  komp.ratio.value = 8;
  komp.attack.value = 0.003;
  komp.release.value = 0.18;
  master.connect(komp).connect(ctx.destination);
  musicGain = ctx.createGain();
  musicGain.gain.value = musicOn ? 0.1 : 0;
  musicGain.connect(master);
}

function noiseBuffer(c: AudioContext): AudioBuffer {
  const len = Math.floor(c.sampleRate * 0.35);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

let noise: AudioBuffer | null = null;

function tone(
  freq: number,
  dur: number,
  wave: Wave,
  vol: number,
  slideTo?: number,
  dest?: AudioNode,
  keses = 0,
): void {
  if (!ctx || !master) return;
  const t = ctx.currentTime + keses;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = wave;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo !== undefined) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest ?? master);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function hiss(dur: number, vol: number, hp = 900, keses = 0): void {
  if (!ctx || !master) return;
  if (!noise) noise = noiseBuffer(ctx);
  const t = ctx.currentTime + keses;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = hp;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur);
}

/* ---------------- lapátolás: csilingelő pénz ---------------- */

/** Moll pentaton félhangok – ezen sétál a kattintás, hogy dallamos maradjon. */
const PENTATON = [0, 3, 5, 7, 10, 12];
/** A2 – innen számoljuk a rétegeket */
const LAPAT_ALAP = 110;

let lapatIdx = 0;
let lapatIrany = 1;
let lapatUtolso = -1;

/**
 * A lapátolás hangja: mély pénzeszsák-puffanás + két csilingelő érme-felhang.
 * Mivel ezt a hangot percenként százszor is hallani, két dolgot csinál:
 * a hangmagasság egy pentaton skálán sétál fel-le (így a sorozat dallam lesz,
 * nem kopogás), sűrű kattintásnál pedig halkul és rövidül, hogy ne fárasszon.
 */
function lapatHang(): void {
  if (!ctx || !master) return;
  const most = ctx.currentTime;
  const ota = lapatUtolso < 0 ? 1 : most - lapatUtolso;
  lapatUtolso = most;
  const halk = ota < 0.08 ? 0.5 : ota < 0.16 ? 0.72 : 1;
  const hossz = ota < 0.12 ? 0.7 : 1;

  // séta a skálán oda-vissza
  lapatIdx += lapatIrany;
  if (lapatIdx >= PENTATON.length) {
    lapatIdx = PENTATON.length - 2;
    lapatIrany = -1;
  } else if (lapatIdx < 0) {
    lapatIdx = 1;
    lapatIrany = 1;
  }
  const alap = LAPAT_ALAP * Math.pow(2, PENTATON[lapatIdx] / 12);

  // apró hangolási szórás, hogy a századik kattintás se hangozzon gépiesen
  const szoras = () => 1 + (Math.random() - 0.5) * 0.03;

  // 1. mély test: ez adja a súlyt és a "sok pénz" érzetet
  tone(alap / 2, 0.34 * hossz, 'sine', 0.34 * halk);
  tone(alap, 0.2 * hossz, 'triangle', 0.17 * halk);
  // 2. érmecsilingelés: három felhang, egymás után becsúszva
  tone(alap * 4 * szoras(), 0.2 * hossz, 'triangle', 0.1 * halk);
  tone(alap * 5.333 * szoras(), 0.26 * hossz, 'triangle', 0.085 * halk, undefined, undefined, 0.035);
  tone(alap * 8 * szoras(), 0.22 * hossz, 'triangle', 0.045 * halk, undefined, undefined, 0.06);
  // 3. apró fémes koccanás
  hiss(0.03, 0.022 * halk, 3800);
}

export type Sfx =
  | 'kattint'
  | 'vesz'
  | 'penz'
  | 'as'
  | 'talalat'
  | 'uto'
  | 'gyozelem'
  | 'veszites'
  | 'riaszto'
  | 'valaszt'
  | 'tilos'
  | 'lap';

export function sfx(name: Sfx): void {
  if (!sfxOn || !ctx) return;
  switch (name) {
    case 'kattint':
      lapatHang();
      break;
    case 'vesz':
      tone(392, 0.07, 'square', 0.12);
      setTimeout(() => tone(587, 0.1, 'square', 0.12), 60);
      break;
    case 'penz':
      tone(880, 0.06, 'triangle', 0.12);
      setTimeout(() => tone(1320, 0.12, 'triangle', 0.1), 55);
      break;
    case 'as':
      hiss(0.12, 0.16, 500);
      tone(140, 0.1, 'square', 0.07, 90);
      break;
    case 'talalat':
      tone(1040, 0.05, 'square', 0.1);
      setTimeout(() => tone(1560, 0.08, 'square', 0.09), 45);
      break;
    case 'uto':
      hiss(0.18, 0.2, 300);
      tone(180, 0.18, 'sawtooth', 0.1, 60);
      break;
    case 'gyozelem':
      [523, 659, 784, 1047].forEach((f, i) =>
        setTimeout(() => tone(f, 0.16, 'square', 0.12), i * 95),
      );
      break;
    case 'veszites':
      [392, 330, 262, 196].forEach((f, i) =>
        setTimeout(() => tone(f, 0.2, 'sawtooth', 0.11), i * 115),
      );
      break;
    case 'riaszto':
      tone(740, 0.22, 'square', 0.1, 520);
      setTimeout(() => tone(740, 0.22, 'square', 0.1, 520), 240);
      break;
    case 'valaszt':
      tone(760, 0.04, 'square', 0.08);
      break;
    case 'tilos':
      tone(190, 0.14, 'square', 0.1, 120);
      break;
    case 'lap':
      hiss(0.07, 0.09, 1800);
      break;
  }
}

/* ---------------- zene ---------------- */

/** Szünetet jelző érték a minta-tömbökben. */
const R = -99;

interface Track {
  bpm: number;
  /** félhangok a gyökérhez képest, R = szünet */
  bass: number[];
  lead: number[];
  root: number;
}

const TRACKS: Record<string, Track> = {
  // lassú, nyugis "irodai" alap
  meta: {
    bpm: 104,
    root: 55,
    bass: [0, R, 7, R, 5, R, 7, R, -2, R, 5, R, 3, R, 5, R],
    lead: [12, 15, 19, 15, 17, 19, 22, 19, 10, 14, 17, 14, 15, 17, 19, 17],
  },
  // pörgős menekülés
  hajsza: {
    bpm: 168,
    root: 55,
    bass: [0, 0, 7, 0, 3, 3, 10, 3],
    lead: [24, 19, 22, 19, 27, 22, 24, 19],
  },
  // feszült nyomozás
  feszult: {
    bpm: 92,
    root: 49,
    bass: [0, R, R, R, 1, R, R, R],
    lead: [12, R, 13, R, 12, R, 8, R],
  },
};

let musicTimer: number | null = null;
let musicStep = 0;
let currentTrack: string | null = null;

function midi(root: number, semi: number): number {
  return 440 * Math.pow(2, (root + semi - 69) / 12);
}

export function playMusic(name: keyof typeof TRACKS | string): void {
  if (currentTrack === name) return;
  stopMusic();
  currentTrack = name;
  if (!musicOn || !ctx || !musicGain) return;
  const tr = TRACKS[name];
  if (!tr) return;
  const stepMs = (60_000 / tr.bpm) / 2;
  musicStep = 0;
  musicTimer = window.setInterval(() => {
    if (!ctx || !musicGain) return;
    const b = tr.bass[musicStep % tr.bass.length];
    const l = tr.lead[musicStep % tr.lead.length];
    if (b !== R) tone(midi(tr.root, b), (stepMs / 1000) * 0.9, 'triangle', 0.5, undefined, musicGain);
    if (l !== R && musicStep % 2 === 0)
      tone(midi(tr.root, l), (stepMs / 1000) * 0.6, 'square', 0.22, undefined, musicGain);
    musicStep++;
  }, stepMs);
}

export function stopMusic(): void {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  currentTrack = null;
}
