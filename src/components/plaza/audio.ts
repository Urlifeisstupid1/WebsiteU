// The plaza's sound: one recording, cut from the console's own. It opens on the chime the plaza
// appears to, runs through the passage the crowd pours in over, then circles on the main theme
// until the site's radio takes over (`release`, src/scripts/music/engine.ts). Where it would start
// to circle, it can hand over to tracks of your own instead, one while the site's tab is in front
// and one while it isn't (PLAZA_MUSIC in src/data/plaza.ts).
import { PLAZA_MUSIC, type PlazaTrack } from '../../data/plaza';
import { storedVolume } from '../../scripts/volume';

const SRC = '/media/warawara-plaza.mp3';
/** Seconds the two loops take to cross as the tab comes to the front or goes behind. */
const CROSS = 1.2;
/** Seconds the recording's opening takes to blend into a loop of your own. */
const BLEND = 3;
/**
 * Seconds into the recording where it starts blending into a loop of your own: a little after the
 * crowd has settled (SCORE.settled). Into the recording's own loop it runs on to SCORE.loop[0].
 */
const HANDOVER = 30;
const VOLUME = 0.5;

/** Moments in the recording, in seconds. The opening in main.ts keeps time with them. */
export const SCORE = {
  /** The crowd's first footsteps, and when the last of them have faded. */
  crowd: 8.47,
  settled: 24.97,
  /** The stretch that repeats from then on. */
  loop: [39.045, 71.045],
} as const;

export interface Soundtrack {
  /** Starts loading the recording, if it hasn't yet; settles once it can play, or has failed to load. Loops of your own load from `begin`. */
  ready(): Promise<void>;
  /** Whether the browser is letting sound out. Most hold it until the visitor first touches the page. */
  readonly live: boolean;
  /**
   * Starts playback as soon as it can: now where the browser allows, otherwise on the first
   * touch. `at` is asked at that moment for where to come in, in seconds, or null for the loop.
   */
  begin(at: () => number | null): void;
  /** Seconds into the recording while it runs through the opening, otherwise null. */
  position(): number | null;
  /** Cuts to the looping theme. */
  settle(): void;
  /** Fades out, for leaving the page. `false` brings the sound back. */
  duck(on: boolean, seconds?: number): void;
  /** Fades out for good over `seconds`: the radio has taken over. */
  release(seconds: number): void;
  /** Whether it has given way to the radio. */
  readonly released: boolean;
  /** Whether there is any sound to play here at all. */
  readonly available: boolean;
  /** Turned down by the visitor (the sound button, or M). */
  readonly muted: boolean;
  /** Whether the recording has started (it keeps running while muted). */
  readonly playing: boolean;
  setMuted(on: boolean): void;
  /** Calls `fn` whenever the sound starts or stops being heard: muted, unmuted, or let out by the browser. */
  onChange(fn: () => void): () => void;
  /** The audio context it plays on, which the plaza's voices share (voices.ts), or null with no sound. */
  readonly context: AudioContext | null;
}

const silent: Soundtrack = {
  ready: () => Promise.resolve(),
  live: true,
  begin() {},
  position: () => null,
  settle() {},
  duck() {},
  release() {},
  released: true,
  available: false,
  muted: true,
  playing: false,
  setMuted() {},
  onChange: () => () => {},
  context: null,
};

export function soundtrack(): Soundtrack {
  if (typeof AudioContext === 'undefined') return silent;
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);

  let buffer: AudioBuffer | null = null;
  /** What's sounding now: the opening, then the loops. */
  let sources: AudioBufferSourceNode[] = [];
  let where: (() => number | null) | null = null;
  /** Context time at which the recording's first second would have played. */
  let origin = 0;
  let opening = false;
  let muted = false;
  let ducked = false;
  let released = false;

  // The loops after the opening: null is the recording's own; the rest are files of your own. Each
  // has its own gain, up while it's the one for the tab's focus, all through one bus that the opening
  // blends into.
  const loops: (PlazaTrack | null)[] = [...new Set([PLAZA_MUSIC.focused, PLAZA_MUSIC.away ?? PLAZA_MUSIC.focused])];
  const trackFor = (front: boolean) => (front ? PLAZA_MUSIC.focused : (PLAZA_MUSIC.away ?? PLAZA_MUSIC.focused));
  const bus = ctx.createGain();
  // The looping music's own volume (and the opening's, down to half), from the plaza's volume slider
  // (VolumeSlider.astro), which sends
  // it as a `plaza-loop-volume` event (0 to 1), starting from where it was left on this device.
  const loopVolume = ctx.createGain();
  bus.connect(loopVolume);
  loopVolume.connect(out);
  let loopLevel = storedVolume();
  loopVolume.gain.value = loopLevel * loopLevel;
  // The opening follows the slider too, but never below half its own level.
  const introLevel = ctx.createGain();
  introLevel.connect(out);
  const introScale = (v: number) => 0.5 + 0.5 * v * v;
  introLevel.gain.value = introScale(loopLevel);
  addEventListener('plaza-loop-volume', (e) => {
    const v = Math.min(1, Math.max(0, Number((e as CustomEvent<number>).detail) || 0));
    const now = ctx.currentTime;
    loopVolume.gain.cancelScheduledValues(now);
    loopVolume.gain.setTargetAtTime(v * v, now, 0.03);
    introLevel.gain.cancelScheduledValues(now);
    introLevel.gain.setTargetAtTime(introScale(v), now, 0.03);
    const was = loopLevel;
    loopLevel = v;
    if ((was === 0) !== (v === 0)) shapeIntro();
  });

  /** The opening's own fade into the loops, while it's still sounding. */
  let opener: { gain: GainNode; handover: number; blend: number } | null = null;
  /**
   * How the opening fades: into the loops from the handover as usual, or, with the slider down to
   * nothing (no loops to hear), out by the time the crowd's last footsteps stop.
   */
  function shapeIntro() {
    if (!opener) return;
    const { gain, handover, blend } = opener;
    const now = ctx.currentTime;
    if (now >= handover + blend) return;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    if (loopLevel === 0) {
      gain.gain.linearRampToValueAtTime(0, Math.max(now + 0.25, origin + SCORE.settled));
    } else {
      if (now < handover) {
        gain.gain.linearRampToValueAtTime(1, Math.min(handover, now + 0.3));
        gain.gain.setValueAtTime(1, handover);
      }
      gain.gain.linearRampToValueAtTime(0, handover + blend);
    }
  }
  const gains = new Map(
    loops.map((track) => {
      const g = ctx.createGain();
      g.connect(bus);
      return [track, g] as const;
    }),
  );
  const buffers = new Map<PlazaTrack, AudioBuffer>();
  const inFront = () => document.visibilityState === 'visible' && document.hasFocus();
  /** Brings up the loop for where the visitor is, and takes the other down. */
  const follow = (seconds: number) => {
    const now = ctx.currentTime;
    const want = trackFor(inFront());
    for (const [track, g] of gains) {
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(track === want ? 1 : 0, now + seconds);
    }
  };
  for (const type of ['visibilitychange', 'focus', 'blur'] as const) (type === 'visibilitychange' ? document : window).addEventListener(type, () => follow(CROSS));

  const level = () => (muted || ducked || released ? 0 : VOLUME);
  const fade = (to: number, seconds: number) => {
    const now = ctx.currentTime;
    out.gain.cancelScheduledValues(now);
    out.gain.setValueAtTime(out.gain.value, now);
    out.gain.linearRampToValueAtTime(to, now + seconds);
  };

  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((fn) => fn());

  const stopAll = () => {
    for (const src of sources) src.stop();
    sources = [];
    opener = null;
    loopsFrom = null;
  };

  /** Starts every loop at context time `when`, the recording's own from where it circles. */
  function startLoops(when: number) {
    follow(0);
    loopsFrom = Math.max(when, ctx.currentTime);
    loops.forEach(startLoop);
  }
  /** When the loops started, or will, in context time: one still loading then joins in step. */
  let loopsFrom: number | null = null;
  function startLoop(track: PlazaTrack | null) {
    const buf = track ? buffers.get(track) : buffer;
    if (!buf || loopsFrom === null) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const [from, to] = track ? (track.loop ?? [0, buf.duration]) : SCORE.loop;
    src.loopStart = from;
    src.loopEnd = to;
    src.connect(gains.get(track)!);
    src.start(loopsFrom, from + (Math.max(0, ctx.currentTime - loopsFrom) % (to - from)));
    sources.push(src);
  }

  function play(at: number | null) {
    if (!buffer || released) return;
    stopAll();
    opening = at !== null && at < SCORE.settled;
    const offset = opening ? Math.max(0, at ?? 0) : SCORE.loop[0];
    const now = ctx.currentTime;
    origin = now - offset;
    // Into a loop of your own the opening blends over BLEND seconds from HANDOVER; into the
    // recording's own it runs straight on where it starts to circle.
    const own = trackFor(inFront()) !== null;
    const blend = own ? BLEND : 0;
    const until = own ? HANDOVER : SCORE.loop[0];
    if (offset < until) {
      const intro = ctx.createBufferSource();
      const introGain = ctx.createGain();
      intro.buffer = buffer;
      intro.connect(introGain);
      introGain.connect(introLevel);
      intro.start(0, offset);
      const handover = now + (until - offset);
      introGain.gain.setValueAtTime(1, handover);
      introGain.gain.linearRampToValueAtTime(0, handover + blend);
      intro.stop(handover + blend);
      sources.push(intro);
      if (blend) {
        opener = { gain: introGain, handover, blend };
        shapeIntro();
      }
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(blend ? 0 : 1, now);
      bus.gain.setValueAtTime(blend ? 0 : 1, handover);
      bus.gain.linearRampToValueAtTime(1, handover + blend);
      startLoops(handover);
    } else {
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(1, now);
      startLoops(now);
    }
    // From the top the chime keeps its attack. Anywhere else the sound eases in.
    fade(level(), offset < 0.3 ? 0.01 : 0.35);
    emit();
  }

  const start = () => {
    if (buffer && where && !sources.length && ctx.state === 'running') play(where());
  };

  const load = (src: string, use: (decoded: AudioBuffer) => void) =>
    fetch(src)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`Plaza sound ${src} failed to load (${r.status})`))))
      .then((data) => ctx.decodeAudioData(data))
      .then(use)
      .catch((err: unknown) => console.warn(err));
  let loading: Promise<void> | null = null;
  const ready = () =>
    (loading ??= load(SRC, (decoded) => {
      buffer = decoded;
      start();
    }));
  /** Your own loops, big and not heard until the opening's over: loaded once someone is here (one that fails stays silent). */
  let looping = false;
  const readyLoops = () => {
    if (looping) return;
    looping = true;
    for (const track of loops)
      if (track)
        void load(track.src, (decoded) => {
          buffers.set(track, decoded);
          startLoop(track);
        });
  };

  ctx.addEventListener('statechange', () => {
    start();
    emit();
  });
  const unlock = () => {
    if (ctx.state === 'suspended' && document.visibilityState === 'visible') void ctx.resume();
  };
  for (const type of ['pointerdown', 'keydown', 'touchend'] as const) addEventListener(type, unlock, { passive: true });
  // The plaza keeps going in a background tab, so the music does too.

  return {
    ready,
    get live() {
      return ctx.state === 'running';
    },
    begin(at) {
      where = at;
      void ready();
      readyLoops();
      start();
    },
    position() {
      if (!opening || !sources.length) return null;
      const at = ctx.currentTime - origin;
      if (at >= SCORE.settled) opening = false;
      return opening ? at : null;
    },
    settle() {
      if (!sources.length || !opening || released) return;
      opening = false;
      fade(0, 0.18);
      setTimeout(() => play(null), 200);
    },
    duck(on, seconds = 0.4) {
      ducked = on;
      fade(level(), seconds);
    },
    release(seconds) {
      if (released) return;
      released = true;
      fade(0, seconds);
      setTimeout(() => {
        stopAll();
        opening = false;
        emit();
      }, seconds * 1000 + 50);
    },
    get released() {
      return released;
    },
    available: true,
    get muted() {
      return muted;
    },
    get playing() {
      return sources.length > 0;
    },
    setMuted(on) {
      if (on === muted) return;
      muted = on;
      fade(level(), 0.15);
      emit();
    },
    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    context: ctx,
  };
}
