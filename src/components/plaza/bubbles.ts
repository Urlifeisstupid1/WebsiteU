// Speech bubbles: now and then a Mii says an entry from anywhere on the site, and the bubble links to it.
// Your own Mii opens with a greeting, alone on screen; the rest only start once it has finished.
// Recent chat messages and Paint's drawings join in later (`mix`), and new messages go ahead of the
// rest (`hurry`). Each kind (posts, projects, the timeline, chat, Paint) gets an equal share of turns
// however many it has (rotation.ts).
import * as THREE from 'three';
import type { Crowd } from './crowd';
import { Rotation } from './rotation';

/** Kinds said half as often as the rest: the under-construction talk (WIP_TALK in data/plaza.ts). */
const RARE: ReadonlySet<string> = new Set(['wip']);
/**
 * How much of a turn each kind gets in a round, by chance. A block's own lines (an open section's,
 * `talk:<path>`, and the newest opening's) are all said under that one block, so a full turn each
 * would have those blocks talking all the time: they get a little under half of one, as do an open section's
 * posts (one project would otherwise come up every round), and the generic lines most of the
 * plaza's say. Anything else gets a full turn.
 */
const chance = (kind: string) =>
  kind === 'chatter' || kind === 'wip' ? 0.6 : kind === 'opened' || kind.startsWith('talk:') || SECTIONS.has(kind) ? 0.42 : 1;
/** Kinds that are an open section's posts (each one a line under its block): a third of a turn too. */
const SECTIONS: ReadonlySet<string> = new Set(['blog', 'projects', 'timeline']);
/** Seconds a block may go without a bubble before the next chatter line is its (well under two minutes, to land in time). */
const BLOCK_DUE = 100;
/** Lines in a row that may wait to keep bubbles apart (see `update`) before one goes anyway. */
const SPREAD_TRIES = 3;
/** Seconds a Mii keeps quiet after speaking, unless nobody else is free to. */
const REST = 15;
/** Pictures (approved Plaza Doodles, and PICTURES in data/plaza.ts) come only when due: the first by this many-th bubble... */
const PICTURE_WITHIN = 10;
/** ...and then at least this often, in seconds: brought forward a little before, to find room in time. */
const PICTURE_EVERY = 60;
/**
 * How early a due picture starts looking for room, in bubbles before the first and seconds before
 * the rest: a picture is wide, and others go past while it waits, so it starts early to be on time.
 */
const PICTURE_EARLY = { bubbles: 3, seconds: 8 };
/** A picture with no room to show waits this long, in seconds, letting the others go, then tries again. */
const PICTURE_RETRY = 2.5;
import type { PlazaPost } from './types';
import { clamp } from './util';

const LIFE = 8.5;
const EVERY = 2;
/** Most bubbles up at once: one on a phone, four on a desktop. */
const MOST = { phone: 1, desktop: 4 };
/** Narrower than this is a phone. */
const DESKTOP = 720;
const MARGIN = 12;
/** How far above the speaker's head a bubble's bottom edge sits, in pixels, its tail between. */
const ABOVE = 20;
/** Milliseconds a closing bubble is kept for: its shrink back into its speaker (`is-out` in Plaza.astro, 0.34 s) and a frame or two to start. */
const OUT = 420;
/** How many times a post going ahead of the rest looks for someone in view to say it, before it waits its turn. */
const HURRY_TRIES = 6;
/**
 * While the plaza shakes (`shaking`), the usual limits are off and the crowd talks more and more
 * the longer it goes on: from a line every `every[0]` seconds to every `every[1]` at full charge,
 * each up for `life`, as many at once as find room (`most` only keeps the page from drowning).
 */
const SHAKE_TALK = { every: [0.7, 0.05], life: 2.4, most: 40 };
/**
 * Under `slow` frames a second while the plaza shakes, no more than `keep` bubbles stay up: the
 * oldest past that go, one every `clear` seconds, and none are added past it until the frame rate
 * is back over `fine`. Up to `keep` always go up, however slow it is, and none of this starts
 * until the plaza has been shaking `after` seconds.
 */
const SHAKE_STRAIN = { slow: 24, fine: 30, clear: 0.12, keep: 4, after: 2 };
/** Lines for the shaking, from the calm start to the end of the charge. */
export interface ShakeLines {
  mild: string[];
  strong: string[];
  wild: string[];
}
/** Seconds after everyone is thrown (`thrown`) before the usual bubbles start again. */
const THROWN_QUIET = 3;
const SVG_NS = 'http://www.w3.org/2000/svg';
// Cubic Bezier control-point ratio for a superellipse (n = 4, matching CSS corner-shape: squircle).
const SQUIRCLE_K = 0.091;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Active {
  post: PlazaPost;
  el: HTMLAnchorElement;
  shadow: SVGPathElement;
  speaker: number;
  until: number;
  box: Box;
  shapeKey: string;
}

const _v = new THREE.Vector3();

export class Bubbles {
  private active: Active[] = [];
  private queue: Rotation<PlazaPost>;
  /** Said ahead of the queue, in order, alongside whatever is up: new chat messages. */
  private soon: PlazaPost[] = [];
  private soonTries = 0;
  /** Told about each post as its bubble goes up. */
  onSay: ((post: PlazaPost) => void) | null = null;
  private last = -Infinity;
  /** When a picture was last shown, whether one has been yet, and the bubbles shown since loading. */
  private pictureAt = -Infinity;
  private bubbled = 0;
  private pictured = false;
  private pictureRetry = -Infinity;
  /** When each Mii last spoke, by its index in the crowd. */
  private spoke = new Map<number, number>();
  /** The block the last bubble came from, and how many lines in a row have waited to keep away from it. */
  private lastCube = -1;
  private waited = 0;
  /** When each block last had a bubble, by its index. */
  private talked = new Map<number, number>();
  private unit = 0;
  private viewW = 0;
  private viewH = 0;
  /** Said before anything else, once: the greeting, or something asked for with `sayNext`. */
  private first: PlazaPost | null;
  /** The greeting the plaza opened with, until it is said. */
  private welcome: PlazaPost | null;
  /** How many seconds `first` stays up. */
  private firstLife = LIFE;
  /** While it is up, nobody else speaks. */
  private alone: Active | null = null;
  /** While the plaza shakes, only these are said (`shaking`), each stage from its own shuffled deck. */
  private shake: ShakeLines | null = null;
  private shakeLevel = 0;
  private shakeDecks: Record<keyof ShakeLines, string[]> = { mild: [], strong: [], wild: [] };
  private shakeLast = -Infinity;
  private shakeFps = 60;
  private shakeSince = 0;
  private strained = false;

  constructor(
    private layer: HTMLElement,
    posts: PlazaPost[],
    /** Icon image URL for each cube, for posts without a thumbnail of their own. */
    private thumbs: string[],
    greeting: PlazaPost | null = null,
    /** Posts already said earlier in this tab, kept back until the rest of their kind have had a turn. */
    had: (post: PlazaPost) => boolean = () => false,
    /** Each block's name and link, for a roaming line said under it (`roam`). */
    private blocks: { label: string; href: string; feature: boolean }[] = [],
  ) {
    this.first = this.welcome = greeting;
    // After the greeting, a new order on every visit, never two of one kind running.
    this.queue = new Rotation(kindOf, posts, had, RARE, chance);
    this.queue.hold('picture');
  }

  /** Mixes in `more` as everything of `kind`, in place of any mixed in before, and says `first` ahead of them all, in order. */
  mix(kind: string, more: PlazaPost[], first: PlazaPost[] = []) {
    this.queue.set(kind, more);
    this.soon = [...this.soon.filter((p) => kindOf(p) !== kind), ...first];
    this.soonTries = 0;
  }

  /** A post just made: said ahead of the queue as soon as there is room, then taking its turn with the rest. */
  hurry(post: PlazaPost) {
    this.soon.push(post);
    this.queue.add(post);
  }

  /** Whether something is waiting to be said first (the greeting), which may come sooner than the rest. */
  get greeting() {
    return this.first !== null;
  }

  /** Puts `post` in place of the greeting, if it is still waiting to be said. */
  regreet(post: PlazaPost) {
    if (this.first && this.first === this.welcome) this.first = this.welcome = post;
  }

  /** Says `post` next, alone, as soon as it can, clearing whatever is up, for `life` seconds. */
  sayNext(post: PlazaPost, life = LIFE) {
    this.dismiss();
    this.first = post;
    this.firstLife = life;
    this.last = -Infinity;
  }

  /**
   * While `lines` is given (X held, the plaza shaking), everything up fades away and the crowd
   * only says `lines`, whoever has room, more often and more panicked as `level` goes from 0 to 1;
   * null goes back to the usual bubbles.
   */
  shaking(lines: ShakeLines | null, level = 0, fps = 60) {
    this.shakeLevel = Math.min(1, Math.max(0, level));
    this.shakeFps = fps;
    if (lines && !this.shake) {
      this.dismiss();
      this.strained = false;
      this.shakeSince = -1;
      this.alone = null;
      this.shakeLast = -Infinity;
    }
    this.shake = lines;
  }

  /** Everyone has just been thrown: every bubble fades away, and the usual ones wait a moment. */
  thrown(time: number) {
    this.shake = null;
    this.dismiss();
    this.alone = null;
    this.last = time + THROWN_QUIET;
  }

  /** Removes every bubble at once. */
  clear() {
    for (const a of this.active) a.el.remove();
    this.active = [];
  }

  /** Lets every bubble fade away, but `keep` if given, which stays up for good (it was pressed). */
  dismiss(keep?: Element) {
    for (const a of this.active) {
      if (a.el === keep) a.until = Infinity;
      else this.close(a);
    }
    this.active = this.active.filter((a) => a.el === keep);
  }

  /** Who is saying the bubble `el`, or -1. */
  speakerOf(el: Element) {
    return this.active.find((a) => a.el === el)?.speaker ?? -1;
  }

  /** `avoid` lists screen boxes a new bubble must not cover: the section blocks. */
  update(time: number, crowd: Crowd, camera: THREE.Camera, w: number, h: number, open: boolean, avoid: Box[] = []) {
    if (w !== this.viewW || h !== this.viewH) {
      this.viewW = w;
      this.viewH = h;
      this.unit = parseFloat(getComputedStyle(this.layer).getPropertyValue('--b')) || clamp(Math.min(h * 0.0072, w * 0.004), 3.8, 5.4);
      for (const a of this.active) {
        a.box.w = a.el.offsetWidth;
        a.box.h = a.el.offsetHeight;
      }
    }
    this.active = this.active.filter((a) => {
      if (time < a.until) return true;
      this.close(a);
      return false;
    });
    for (const a of this.active) this.move(a, this.place(crowd, a.speaker, camera, w, h, a.box.w, a.box.h));
    // Speakers shift a little as they talk; if two bubbles drift into each other, the newer goes
    // (not while the plaza shakes, when they pile up).
    for (let i = 1; i < this.active.length && !this.shake; i++) {
      if (this.active.slice(0, i).some((o) => touches(o.box, this.active[i].box))) {
        this.close(this.active[i]);
        this.active.splice(i--, 1);
      }
    }

    const most = w < DESKTOP ? MOST.phone : MOST.desktop;
    if (this.shake) {
      if (open) this.shakeTalk(time, crowd, camera, w, h, avoid);
      return;
    }
    if (this.alone && this.active.includes(this.alone)) return;
    // At least EVERY between bubbles, and spaced to the screen's room (one at a time on a phone).
    const every = Math.max(EVERY, LIFE / most);
    const queued = !this.first && !this.soon.length;
    const due = this.pictured ? time - this.pictureAt >= PICTURE_EVERY - PICTURE_EARLY.seconds : this.bubbled >= PICTURE_WITHIN - 1 - PICTURE_EARLY.bubbles;
    if (queued && due && time >= this.pictureRetry) {
      this.queue.bring('picture');
    }
    // Every block speaks at least once a minute: one going quiet too long gets the next chatter
    // line, wherever the last bubble was (the feature slots aside, whose picks keep changing).
    // Their clocks start staggered, so they don't all come due at once and queue past the minute.
    if (!this.talked.size) {
      const order = this.blocks.map((_, c) => c).sort(() => Math.random() - 0.5);
      order.forEach((c, n) => this.talked.set(c, time - (n / order.length) * BLOCK_DUE * 0.6));
    }
    let owed = -1;
    if (queued && !(this.pictured === false && due)) {
      for (const [c, at] of this.talked) {
        if (this.blocks[c]?.feature || time - at < BLOCK_DUE) continue;
        if (owed < 0 || at < this.talked.get(owed)!) owed = c;
      }
      if (owed >= 0 && this.queue.peek()?.kind !== 'picture' && !this.queue.peek()?.roam && this.queue.peek()?.cube !== owed) this.queue.bring('chatter');
    }
    const post = this.first ?? this.soon[0] ?? this.queue.peek();
    if (this.active.some((a) => a.until === Infinity)) return;
    if (!open || !post || this.active.length >= most || time - this.last < every) return;
    // Already up (a new message, hurried, coming round in the queue too): the next one instead.
    if (this.active.some((a) => a.post === post || a.post.text === post.text)) {
      if (queued) this.queue.skip();
      return;
    }
    // Spread out: a block already talking waits, and so does the block that spoke last, while
    // another block's line goes first (this one keeps its place, at the back of
    // its deck). After a few tries in a row it goes anyway, so the plaza never falls quiet.
    // Pictures may go anywhere, so they never wait.
    const forced = owed >= 0 && (post.roam || post.cube === owed);
    const crowded =
      !forced &&
      !post.roam &&
      (this.active.some((a) => a.post.cube === post.cube) ||
        (this.lastCube >= 0 && post.cube === this.lastCube));
    if (queued && post.kind !== 'picture' && crowded && this.waited < SPREAD_TRIES) {
      this.waited++;
      this.queue.later();
      this.last = time - every * 0.75;
      return;
    }
    this.last = time;

    const { el, shadow } = this.build(post);
    this.layer.append(el);
    const bw = el.offsetWidth;
    const bh = el.offsetHeight;
    const own = post.by ?? (post.me ? 0 : -1);
    let candidates = own >= 0 ? (crowd.free(own) ? [own] : []) : crowd.speakers(post.cube).slice(0, 16);
    // A roaming line goes to whoever has room under a block that isn't talking, didn't just speak and
    // isn't next to the one that did; any block at all if none of those can.
    if (post.roam && own < 0 && forced) {
      candidates = crowd.speakers(owed).slice(0, 16);
    } else if (post.roam && own < 0) {
      const blocks = this.blocks.flatMap((b, c) => (b.feature ? [] : [c]));
      const quiet = (c: number) => !this.active.some((a) => a.post.cube === c) && c !== this.lastCube;
      const pick = (cs: number[]) => cs.flatMap((c) => crowd.speakers(c).slice(0, 6)).sort(() => Math.random() - 0.5);
      candidates = pick(blocks.filter(quiet));
      if (!candidates.length) candidates = pick(blocks);
    }
    // A picture is wide: if its own block's crowd has no room (a block at the edge), anyone else's may.
    if (post.kind === 'picture') {
      const others = this.thumbs.flatMap((_, c) => (c === post.cube ? [] : crowd.speakers(c)));
      candidates = [...candidates, ...others.sort(() => Math.random() - 0.5).slice(0, 24)];
    }
    // The speaker whose bubble covers least of the section blocks (ideally none, at most a corner)
    // and sits furthest from the bubbles already up, so they spread across the screen.
    // Those who spoke in the last REST seconds wait their turn, unless nobody else can say it.
    // A line that's someone's own (your Mii's, the DJ's) is theirs whenever.
    let best: { speaker: number; at: ReturnType<Bubbles['place']>; cover: number; score: number } | null = null;
    const rested = (i: number) => own >= 0 || time - (this.spoke.get(i) ?? -Infinity) >= REST;
    const diagonal = Math.hypot(w, h);
    const apart = (box: Box) =>
      this.active.reduce((near, a) => Math.min(near, Math.hypot(a.box.x + a.box.w / 2 - box.x - box.w / 2, a.box.y + a.box.h / 2 - box.y - box.h / 2) / diagonal), 1);
    for (const pass of [candidates.filter(rested), candidates.filter((i) => !rested(i))]) {
      for (const speaker of pass) {
        const at = this.place(crowd, speaker, camera, w, h, bw, bh);
        if (!at.fits || this.active.some((a) => overlap(a.box, at.box))) continue;
        const cover = avoid.reduce((s, b) => s + area(b, at.box), 0) / (bw * bh);
        // The DJ stands under the Music block, so what they say goes over it.
        // A block owed its turn may cover a little more, so one tucked away still gets a say.
        if (post.by === undefined && cover > (forced ? 0.4 : 0.18)) continue;
        // Covering a block costs most; being far from the others counts for a little.
        const score = cover * 4 - Math.min(apart(at.box), 0.5);
        if (best && score >= best.score) continue;
        best = { speaker, at, cover, score };
      }
      if (best) break;
    }
    if (best) {
      const { speaker, at } = best;
      let shown = post;
      // A roaming line takes on the block of whoever says it.
      const home = crowd.homeOf(speaker);
      if (post.roam && home >= 0 && home !== post.cube && this.blocks[home]) {
        const b = this.blocks[home];
        el.href = b.href;
        const tagEl = el.querySelector('.plaza-bubble-tag');
        if (tagEl) tagEl.textContent = b.label;
        const iconEl = el.querySelector<HTMLImageElement>(':scope > img');
        if (iconEl && !post.thumb) iconEl.src = this.thumbs[home] ?? iconEl.src;
        shown = { ...post, cube: home, tag: b.label, href: b.href };
      }
      const life = post === this.first ? this.firstLife : LIFE;
      const a: Active = { post: shown, el, shadow, speaker, until: time + life, box: at.box, shapeKey: '' };
      this.move(a, at);
      el.classList.add('is-in');
      crowd.say(speaker, time, life, post.text, post.feel);
      this.spoke.set(speaker, time);
      this.lastCube = shown.cube;
      this.talked.set(shown.cube, time);
      this.waited = 0;
      this.active.push(a);
      if (post.kind === 'picture') {
        this.pictureAt = time;
        this.pictured = true;
      }
      this.bubbled++;
      if (post === this.first) {
        // Alone until it ends; the others follow a beat after.
        this.first = null;
        this.firstLife = LIFE;
        this.alone = a;
        this.last = a.until - every + 0.8;
      } else if (post === this.soon[0]) {
        this.soon.shift();
        this.soonTries = 0;
      } else this.queue.skip();
      this.onSay?.(post);
      return;
    }
    // Nobody suitable in view: try again soon, with the next post; this one goes to the back of its deck, still to be said. One
    // going ahead of the rest gets a few tries, then takes its turn in the queue.
    el.remove();
    if (post.kind === 'picture') this.pictureRetry = time + PICTURE_RETRY;
    if (post === this.soon[0]) {
      if (++this.soonTries >= HURRY_TRIES) {
        this.soon.shift();
        this.soonTries = 0;
      }
    } else if (queued) this.queue.later();
    this.last = time - every * 0.75;
  }

  /** One line about the shaking, from someone with room under any block, if it is time. */
  private shakeTalk(time: number, crowd: Crowd, camera: THREE.Camera, w: number, h: number, avoid: Box[]) {
    // Struggling to keep up: clear bubbles, oldest first, until the frames come quickly again.
    if (this.shakeSince < 0) this.shakeSince = time;
    const settled = time - this.shakeSince >= SHAKE_STRAIN.after;
    this.strained = settled && (this.shakeFps < SHAKE_STRAIN.slow || (this.strained && this.shakeFps < SHAKE_STRAIN.fine));
    if (this.strained && this.active.length >= SHAKE_STRAIN.keep) {
      if (this.active.length > SHAKE_STRAIN.keep && time - this.shakeLast >= SHAKE_STRAIN.clear) {
        this.shakeLast = time;
        this.close(this.active.shift()!);
      }
      return;
    }
    const [slow, fast] = SHAKE_TALK.every;
    // Quicker and quicker: each step of the charge shortens the wait by the same share.
    if (!this.shake || this.active.length >= SHAKE_TALK.most || time - this.shakeLast < slow * (fast / slow) ** this.shakeLevel) return;
    this.shakeLast = time;
    const stage: keyof ShakeLines = this.shakeLevel < 1 / 3 ? 'mild' : this.shakeLevel < 2 / 3 ? 'strong' : 'wild';
    const deck = this.shakeDecks[stage];
    if (!deck.length) deck.push(...[...this.shake[stage]].sort(() => Math.random() - 0.5));
    // A line not already up if there is one.
    const up = new Set(this.active.map((a) => a.post.text));
    const [text] = deck.splice(Math.max(0, deck.findIndex((t) => !up.has(t))), 1);
    // Everyone joins in, the feature blocks' crowds too.
    const speakers = this.blocks.flatMap((_, c) => crowd.speakers(c).slice(0, 10)).sort(() => Math.random() - 0.5).slice(0, 16);
    const first = speakers.find((i) => this.blocks[crowd.homeOf(i)]);
    if (first === undefined) return;
    const block = this.blocks[crowd.homeOf(first)];
    const post: PlazaPost = { cube: crowd.homeOf(first), tag: block.label, href: block.href, text, kind: 'shaking' };
    const { el, shadow } = this.build(post);
    this.layer.append(el);
    const bw = el.offsetWidth;
    const bh = el.offsetHeight;
    // Somewhere clear of the other bubbles and the blocks if there is, anywhere on screen if not.
    let pick: { speaker: number; at: ReturnType<Bubbles['place']> } | null = null;
    for (const speaker of speakers) {
      if (!this.blocks[crowd.homeOf(speaker)]) continue;
      const at = this.place(crowd, speaker, camera, w, h, bw, bh);
      if (!at.fits) continue;
      const clear = avoid.reduce((s, b) => s + area(b, at.box), 0) / (bw * bh) <= 0.18 && !this.active.some((a) => overlap(a.box, at.box));
      if (clear) {
        pick = { speaker, at };
        break;
      }
      pick ??= { speaker, at };
    }
    if (!pick) {
      el.remove();
      deck.push(text);
      return;
    }
    const home = crowd.homeOf(pick.speaker);
    const b = this.blocks[home];
    el.href = b.href;
    const tagEl = el.querySelector('.plaza-bubble-tag');
    if (tagEl) tagEl.textContent = b.label;
    const iconEl = el.querySelector<HTMLImageElement>(':scope > img');
    if (iconEl) iconEl.src = this.thumbs[home] ?? iconEl.src;
    const a: Active = { post: { ...post, cube: home, tag: b.label, href: b.href }, el, shadow, speaker: pick.speaker, until: time + SHAKE_TALK.life, box: pick.at.box, shapeKey: '' };
    this.move(a, pick.at);
    el.classList.add('is-in');
    crowd.say(pick.speaker, time, SHAKE_TALK.life, text);
    this.active.push(a);
  }

  private close(a: Active) {
    a.el.classList.replace('is-in', 'is-out');
    setTimeout(() => a.el.remove(), OUT);
  }

  private move(a: Active, at: { box: Box; tail: number }) {
    a.box = at.box;
    const tx = Math.round(at.tail);
    // Placed with `translate`, which the grow and shrink (`scale`) leave alone; inside `transform`
    // the scale would shrink the placement too and fly the bubble in from the corner.
    a.el.style.translate = `${Math.round(at.box.x)}px ${Math.round(at.box.y)}px`;
    const key = `${at.box.w}|${at.box.h}|${tx}|${this.unit.toFixed(2)}`;
    if (key !== a.shapeKey) {
      a.shapeKey = key;
      const { d, tailH } = bubbleShape(at.box.w, at.box.h, tx, this.unit);
      a.el.style.setProperty('--tail', `${tx}px`);
      a.el.style.setProperty('--tail-h', `${tailH.toFixed(2)}px`);
      a.el.style.setProperty('--bubble-path', `path("${d}")`);
      a.shadow.setAttribute('d', d);
    }
  }

  /** Where a bubble of this size sits for this speaker: above the head, tail pointing down at it. */
  private place(crowd: Crowd, speaker: number, camera: THREE.Camera, w: number, h: number, bw: number, bh: number) {
    crowd.headTop(speaker, _v).project(camera);
    const sx = (_v.x + 1) * 0.5 * w;
    const sy = (1 - _v.y) * 0.5 * h;
    const x = clamp(sx - bw * 0.42, MARGIN, Math.max(MARGIN, w - bw - MARGIN));
    // Room under the bubble for its tail, which ends just over the head.
    const y = sy - bh - ABOVE;
    const pad = Math.min(tailInset(bw, bh, this.unit), bw / 2);
    return {
      box: { x, y, w: bw, h: bh },
      tail: clamp(sx - x, pad, bw - pad),
      fits: _v.z < 1 && sx > 40 && sx < w - 40 && y > MARGIN + 14 && sy < h - 24,
    };
  }

  private build(post: PlazaPost) {
    const el = document.createElement('a');
    el.className = 'plaza-bubble';
    // It grows out of the head, this far below it.
    el.style.setProperty('--to-head', `${ABOVE}px`);
    el.href = post.href;
    el.tabIndex = -1;
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'plaza-bubble-shadow');
    svg.setAttribute('aria-hidden', 'true');
    const shadow = document.createElementNS(SVG_NS, 'path');
    svg.append(shadow);
    const tag = document.createElement('span');
    tag.className = 'plaza-bubble-tag';
    tag.textContent = post.tag;
    const icon = post.date ? calendar(post.date) : document.createElement('img');
    if (icon instanceof HTMLImageElement) {
      if (post.mii && post.thumb) icon.className = 'is-mii';
      icon.src = post.thumb ?? this.thumbs[post.cube] ?? '';
      icon.alt = '';
      icon.decoding = 'async';
    }
    let body: HTMLElement;
    if (post.drawing) {
      // Sized by the page's styles before it loads, so the bubble is measured at its full size.
      const img = document.createElement('img');
      img.className = `plaza-bubble-drawing${post.drawing.ink ? ' is-ink' : ''}${post.drawing.photo ? ' is-photo' : ''}`;
      img.src = post.drawing.src;
      img.alt = post.text;
      img.decoding = 'async';
      el.classList.add('has-drawing');
      body = img;
    } else {
      body = document.createElement('span');
      body.className = 'plaza-bubble-text';
      body.textContent = post.text;
    }
    el.append(svg, tag, icon, body);
    return { el, shadow };
  }
}

/** A calendar page for a timeline event: its month on a strip in the color of its kind, the day, the year. */
function calendar({ iso, color }: { iso: string; color: string }) {
  const d = new Date(`${iso}T00:00:00Z`);
  const el = document.createElement('time');
  el.className = 'plaza-bubble-cal';
  el.dateTime = iso;
  el.style.setProperty('--k', color);
  const month = document.createElement('span');
  month.textContent = d.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = document.createElement('b');
  day.textContent = String(d.getUTCDate());
  const year = document.createElement('small');
  year.textContent = String(d.getUTCFullYear());
  el.append(month, day, year);
  return el;
}

/** Minimum horizontal inset for the tail center so its base stays clear of the squircle corners. */
function tailInset(w: number, h: number, b: number) {
  const r = Math.min(b * 5.2, w / 2, h / 2);
  return r + b * 2.7 + b * 0.75;
}

/**
 * One continuous SVG path for the whole bubble (squircle body + smoothly joined rounded-tip tail),
 * so the frosted glass blurs the plaza in a single pass and the outer shadow wraps the tip too.
 */
function bubbleShape(w: number, h: number, tail: number, b: number) {
  const r = Math.min(b * 5.2, w / 2, h / 2);
  const c = r * SQUIRCLE_K;
  const tw = b * 2.7;
  const th = b * 2.8;
  const join = b * 0.75;
  const tip = b * 0.9;
  const pad = Math.min(r + tw + join, w / 2);
  const tx = clamp(tail, pad, w - pad);

  const len = Math.hypot(tw, th);
  const ux = tw / len;
  const uy = th / len;
  const f = (n: number) => n.toFixed(2);

  const d = [
    `M 0 ${f(r)}`,
    `C 0 ${f(c)} ${f(c)} 0 ${f(r)} 0`,
    `L ${f(w - r)} 0`,
    `C ${f(w - c)} 0 ${f(w)} ${f(c)} ${f(w)} ${f(r)}`,
    `L ${f(w)} ${f(h - r)}`,
    `C ${f(w)} ${f(h - c)} ${f(w - c)} ${f(h)} ${f(w - r)} ${f(h)}`,
    `L ${f(tx + tw + join)} ${f(h)}`,
    `Q ${f(tx + tw)} ${f(h)} ${f(tx + tw - join * ux)} ${f(h + join * uy)}`,
    `L ${f(tx + tip * ux)} ${f(h + th - tip * uy)}`,
    `Q ${f(tx)} ${f(h + th)} ${f(tx - tip * ux)} ${f(h + th - tip * uy)}`,
    `L ${f(tx - tw + join * ux)} ${f(h + join * uy)}`,
    `Q ${f(tx - tw)} ${f(h)} ${f(tx - tw - join)} ${f(h)}`,
    `L ${f(r)} ${f(h)}`,
    `C ${f(c)} ${f(h)} 0 ${f(h - c)} 0 ${f(h - r)}`,
    'Z',
  ].join(' ');

  return { d, tailH: th };
}

/** Posts in a random order, taking turns between blocks so the same block never speaks twice running. */
/** A post's kind for its share of turns: what it says it is, or else its block. */
const kindOf = (p: PlazaPost) => p.kind ?? `cube-${p.cube}`;

/** How much of two boxes overlaps, in square pixels. */
function area(a: Box, b: Box) {
  const x = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const y = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return x > 0 && y > 0 ? x * y : 0;
}

/** Whether two boxes overlap at all. */
function touches(a: Box, b: Box) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

function overlap(a: Box, b: Box) {
  const gap = 16;
  return a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap + 20 && b.y < a.y + a.h + gap + 20;
}
