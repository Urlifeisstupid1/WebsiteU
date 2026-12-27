// Keeps the plaza running well on whatever it's on: the resolution drops a step on a slow machine,
// and the crowd shrinks or grows to what the device can manage. `pnpm test:governor` checks it.

/** Slow means under this many frames a second. */
const SHARP_FPS = 30;
/**
 * The frame rate is judged every GOVERN_WINDOW seconds, on that stretch's average: SLOW_FOR
 * seconds of slow stretches running (under SHARP_FPS) drop the resolution a step, and FAST_FOR
 * seconds keeping up with the display raise it again, so it settles rather than hunting.
 */
const GOVERN_WINDOW = 10;
const SLOW_FOR = 30;
const FAST_FOR = 20;
/**
 * Holding X piles the plaza with bubbles and shakes it, and the throw sends everyone flying,
 * which is slow on purpose and passes. The resolution may drop while X is held, but letting go
 * puts back the one from before and keeps it there THROWN_CALM seconds; the crowd isn't thinned
 * from pressing X until then.
 */
const THROWN_CALM = 20;
/**
 * The crowd is judged on the frame rate over each SIZE_WINDOW seconds.
 * - Under THIN_FPS for THIN_AFTER seconds (two windows running): a few Miis go, then it waits as
 *   long again before the next few. A phone held to
 *   30 (Low Power Mode) measures a hair under it, so that isn't slow.
 * - After a window over GROW_FPS a few more come in. Once it has ever had to thin, it grows no more
 *   that visit, so it never see-saws.
 */
const SIZE_WINDOW = 10;
const THIN_FPS = 28;
const THIN_AFTER = 20;
const GROW_FPS = 50;
const GROW_AFTER = 10;

export interface Governed {
  /** How many resolution steps there are, sharpest first. */
  steps: number;
  setStep(step: number): void;
  /** A few Miis leave: false if there are none to spare. */
  shed(): boolean;
  /** A few more come in: false if none are ready. */
  grow(): boolean;
}

export class Governor {
  #windowFrames = 0;
  #windowTime = 0;
  #slowFor = 0;
  #fastFor = 0;
  #recent: number[] = [];
  /** The step from before X was held, while it is. */
  #heldStep: number | null = null;
  #calmUntil = 0;
  #sizeFrames = 0;
  #sizeFrom = 0;
  #slowSecs = 0;
  #fastSecs = 0;
  #thinned = false;

  /** The resolution step it is on. */
  step: number;
  #on: Governed;

  constructor(step: number, on: Governed) {
    this.step = step;
    this.#on = on;
  }

  /** X is held, or everyone is still flying after a throw. */
  get throwing() {
    return this.#heldStep !== null || performance.now() < this.#calmUntil;
  }

  setStep(step: number) {
    this.step = step;
    this.#slowFor = this.#fastFor = 0;
    this.#on.setStep(step);
  }

  /**
   * Each frame, `dt` seconds after the last: the resolution. Slow is slower than the display's own
   * pace too, learnt from the quickest frames lately: a phone in Low Power Mode, or a browser
   * holding a page to 30, shows every frame at 30 however light it is, and dropping the resolution
   * then only blurs the plaza.
   */
  sharpness(dt: number) {
    if (dt > 0.25) return; // a stall (tab switch, compile), not a slow device
    // While X is held it may drop as usual (it is put back on letting go); after, while everyone
    // flies, it stays where it was put back.
    if (this.#heldStep === null && this.throwing) {
      this.#recent.length = 0;
      this.#slowFor = this.#fastFor = 0;
      this.#windowFrames = this.#windowTime = 0;
      return;
    }
    const recent = this.#recent;
    recent.push(dt);
    if (recent.length > 90) recent.shift();
    if (recent.length < 45) return;
    this.#windowFrames++;
    this.#windowTime += dt;
    if (this.#windowTime < GOVERN_WINDOW) return;
    const frame = this.#windowTime / this.#windowFrames;
    this.#windowFrames = this.#windowTime = 0;
    const quick = [...recent].sort((a, b) => a - b)[Math.floor(recent.length * 0.2)];
    const pace = Math.min(1 / 24, Math.max(1 / 144, quick));
    if (frame > 1 / SHARP_FPS && frame > pace * 1.15) this.#slowFor += GOVERN_WINDOW;
    else this.#slowFor = 0;
    // Room to spare: keeping up with the display, over SHARP_FPS.
    if (frame < pace * 1.12 && frame < 1 / SHARP_FPS) this.#fastFor += GOVERN_WINDOW;
    else this.#fastFor = 0;
    if (this.#slowFor >= SLOW_FOR && this.step < this.#on.steps - 1) this.setStep(this.step + 1);
    else if (this.#fastFor >= FAST_FOR && this.step > 0) this.setStep(this.step - 1);
  }

  /** X goes down. */
  hold() {
    this.#heldStep = this.step;
  }

  /** X comes up: back to the resolution from before, and the slow frames of the hold forgotten. */
  letGo() {
    if (this.#heldStep !== null && this.#heldStep !== this.step) this.setStep(this.#heldStep);
    this.#heldStep = null;
    this.thrown();
    this.#recent.length = 0;
    this.#slowFor = this.#fastFor = 0;
    this.#slowSecs = this.#fastSecs = 0;
    this.#sizeFrom = performance.now();
    this.#sizeFrames = 0;
  }

  /** Everyone was thrown: nothing is judged while they fly. */
  thrown() {
    this.#calmUntil = performance.now() + THROWN_CALM * 1000;
  }

  /** The window went behind another: those seconds don't count. */
  blurred() {
    this.#slowSecs = this.#fastSecs = 0;
  }

  /**
   * Each frame, at `t` milliseconds, `gap` after the last: the size of the crowd. `judge` is false
   * while a slow frame says nothing about the device (the opening, a tab behind, a throw).
   */
  crowd(t: number, gap: number, judge: boolean) {
    // A gap of seconds is the tab or the device pausing, not running slow: that window starts over.
    if (!judge || this.throwing || gap > 3000) {
      this.#sizeFrom = t;
      this.#sizeFrames = 0;
      return;
    }
    this.#sizeFrames++;
    const span = t - this.#sizeFrom;
    if (span < SIZE_WINDOW * 1000) return;
    const fps = (this.#sizeFrames * 1000) / span;
    this.#sizeFrom = t;
    this.#sizeFrames = 0;
    this.#slowSecs = fps < THIN_FPS ? this.#slowSecs + span / 1000 : 0;
    this.#fastSecs = fps > GROW_FPS ? this.#fastSecs + span / 1000 : 0;
    if (this.#slowSecs >= THIN_AFTER) {
      this.#slowSecs = 0;
      if (this.#on.shed()) this.#thinned = true;
    } else if (this.#fastSecs >= GROW_AFTER && !this.#thinned && this.#on.grow()) this.#fastSecs = 0;
  }
}
