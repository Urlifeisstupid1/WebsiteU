// The plaza's volume slider's setting (VolumeSlider.astro), kept in this browser so it's the same on
// the next visit: 0 to 1, full the first time. The plaza's loops (plaza/audio.ts) and the radio
// (scripts/music/engine.ts) start from it, then follow the slider's `plaza-loop-volume` events.
const KEY = 'plaza_volume';

export function storedVolume(): number {
  try {
    const v = localStorage.getItem(KEY);
    if (v === null) return 1;
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 1;
  } catch {
    return 1;
  }
}

export function storeVolume(v: number) {
  try {
    localStorage.setItem(KEY, String(v));
  } catch {
    // Private windows and blocked storage: it just isn't remembered.
  }
}
