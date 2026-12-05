/** KÖZPÉNZ™ – Oligarchaszimulátor. Belépési pont. */

import './styles/main.css';

import { BOTRANY_MAP, NYOMOZAS, type Botrany } from './content/botranyok';
import { JOGI_NYILATKOZAT } from './content/sources';
import { initAudio, playMusic, setMusicEnabled, setSfxEnabled } from './engine/audio';
import { startLoop } from './engine/loop';
import { szunetBehozas, tick } from './state/actions';
import { emit, on, S, setState } from './state/gameState';
import { betolt, ment, torol } from './state/save';
import { botranyFolyamat } from './ui/botranyFolyamat';
import { initDebug } from './ui/debug';
import { el } from './ui/dom';
import { ft, ido } from './ui/format';
import { modal } from './ui/modal';
import { initShell } from './ui/shell';

function erintoE(): boolean {
  return window.matchMedia('(hover: none)').matches || 'ontouchstart' in window;
}

async function bevezeto(): Promise<void> {
  const lista = el('ul', {});
  JOGI_NYILATKOZAT.forEach((s) => lista.append(el('li', { txt: s })));
  await modal({
    cim: 'KÖZPÉNZ™ – Oligarchaszimulátor',
    kicker: 'SZATÍRA',
    szeles: true,
    tartalom: [
      'Egy senki vagy egy felcsúti lépcsőházban. A cél egyszerű: a közpénz átlapátolása a saját zsebbe, amíg bírja a rendszer.',
      'A LELEPLEZÉS mérő folyamatosan telik: amikor megtelik, kitör egy botrány, és jön egy minijáték. A BOTRÁNYSZINT a megoldatlan ügyekből és a túl mohó termelésből gyűlik – ha eléri a 100 százalékot, nyomozás indul, és jöhet a kormányváltás. Médiára költve a botrányszintet csillapítod, jogra költve a sajtót lassítod.',
      lista,
      el('div', {
        cls: 'tiny',
        txt: 'A FORRÁSOK fülön minden hivatkozott sajtóanyag megtalálható, és minden kártyán ott a „Mi történt valójában?” link.',
      }),
    ],
    gombok: [{ szoveg: 'Kezdjük a lapátolást', stilus: 'elsodleges' }],
  });
}

async function offlineUdvozles(sec: number, bevetel: number): Promise<void> {
  await modal({
    cim: 'Amíg nem voltál itt',
    kicker: `${ido(sec)} TELT EL`,
    tartalom: [
      'A strómanok nem állnak le csak azért, mert bezártad a böngészőt.',
      `Hozott: ${ft(bevetel)} (a teljes termelés 45 százaléka).`,
    ],
    gombok: [{ szoveg: 'Szép', stilus: 'elsodleges' }],
  });
}

function indit(): void {
  const urlParam = new URLSearchParams(location.search);
  // teszteléshez: ?uj=1 nulláról indít
  if (urlParam.has('uj')) torol();
  const b = betolt();
  setState(b.allapot);

  setSfxEnabled(S.hang);
  setMusicEnabled(S.zene);

  if (erintoE()) document.body.classList.add('touch');

  const shell = initShell();

  if (urlParam.has('debug')) initDebug();

  // botrány-kitörés kezelése
  on('botrany', (p) => {
    void botranyFolyamat(p as Botrany);
  });

  // ha mentés közben nyitott ügy volt, folytassuk
  if (S.aktivBotranyId) {
    const b2 = S.aktivBotranyId === 'nyomozas' ? NYOMOZAS : BOTRANY_MAP[S.aktivBotranyId];
    if (b2) setTimeout(() => void botranyFolyamat(b2), 400);
    else {
      S.aktivBotrany = null;
      S.aktivBotranyId = null;
    }
  }

  // első interakcióra indul a hang
  const hangIndito = () => {
    initAudio();
    if (S.zene) playMusic('meta');
    window.removeEventListener('pointerdown', hangIndito);
    window.removeEventListener('keydown', hangIndito);
  };
  window.addEventListener('pointerdown', hangIndito);
  window.addEventListener('keydown', hangIndito);

  // A gazdaság valós időt számol, nem képkockát: ha a böngésző lassítja a
  // rajzolást (háttérbe tett fül), a játék akkor is normál tempóban megy.
  let utolsoFal = Date.now();
  let mentesAkku = 0;
  startLoop(() => {
    const most = Date.now();
    const valosDt = Math.min(900, Math.max(0, (most - utolsoFal) / 1000));
    utolsoFal = most;

    if (valosDt > 5) szunetBehozas(valosDt);
    else tick(valosDt);

    shell.frissit();
    mentesAkku += valosDt;
    if (mentesAkku >= 10) {
      mentesAkku = 0;
      ment(S);
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ment(S);
  });
  window.addEventListener('beforeunload', () => ment(S));

  // bevezető / offline üzenet
  void (async () => {
    if (b.ujJatek) await bevezeto();
    else if (b.offlineBevetel > 0) await offlineUdvozles(b.offlineSec, b.offlineBevetel);
    emit('valtozott');
  })();
}

indit();
