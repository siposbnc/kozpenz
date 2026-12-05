/** requestAnimationFrame-alapú ciklus, megszelídített delta-time-mal. */

export interface Loop {
  stop(): void;
  readonly running: boolean;
}

export function startLoop(step: (dt: number, now: number) => void): Loop {
  let raf = 0;
  let last = performance.now();
  let running = true;
  const tick = (now: number) => {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    step(dt, now);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return {
    get running() {
      return running;
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
  };
}
