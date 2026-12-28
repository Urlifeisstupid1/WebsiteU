// Photo Mode (/photo/): the real plaza with a camera you fly yourself. main.ts hands it the view, the
// Mii being dragged and the clock (`frozen` stops everyone but not the camera); the buttons are in
// pages/photo.astro.
import * as THREE from 'three';
import type { Crowd } from './crowd';
import { blankView } from './layout';
import { clamp, damp } from './util';

/** The lens, in degrees top to bottom, from the widest to the closest. */
const LENS = { wide: 85, close: 10 };
const SPEED = { normal: 5, fast: 14 };
/** How far the camera can go: the plaza and a little of its haze, never into the floor. */
const ROOM = { side: 45, low: 0.15, high: 28 };
const HAZE = [38, 78] as const;
/** What each key does: right, up and ahead for flying, then turning right and up. */
const KEYS: Record<string, readonly number[]> = {
  KeyW: [0, 0, 1],
  KeyS: [0, 0, -1],
  KeyA: [-1, 0, 0],
  KeyD: [1, 0, 0],
  KeyE: [0, 1, 0],
  KeyQ: [0, -1, 0],
  ArrowLeft: [0, 0, 0, -1, 0],
  ArrowRight: [0, 0, 0, 1, 0],
  ArrowUp: [0, 0, 0, 0, 1],
  ArrowDown: [0, 0, 0, 0, -1],
};

/** The picture's colours, each -100 to 100 (`edges`, the darker corners, and `blur`, softer above and below, from 0), and the ready made looks. */
export const COLOURS = { light: 'Brightness', contrast: 'Contrast', colour: 'Saturation', warmth: 'Warmth', edges: 'Vignette', blur: 'Edge blur' };
type Colours = Partial<Record<keyof typeof COLOURS, number>>;
export const LOOKS: Record<string, Colours> = {
  Normal: {},
  Vivid: { light: -6, contrast: 10, colour: 45 },
  Warm: { light: 5, colour: 10, warmth: 50 },
  Cool: { contrast: 8, warmth: -50 },
  Retro: { light: 5, contrast: -20, colour: -40, warmth: 45, edges: 50 },
  Mono: { contrast: 25, colour: -100, edges: 25 },
};

const vertex = /* glsl */ `
  varying vec2 vAt;
  void main() {
    vAt = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
const fragment = /* glsl */ `
  uniform sampler2D uPicture;
  uniform float light, contrast, colour, warmth, edges, blur, uAspect;
  varying vec2 vAt;
  void main() {
    vec3 c = texture2D(uPicture, vAt).rgb;
    // Sharp across the middle and soft towards the top and bottom, as a photo of a model is.
    float soft = 0.022 * blur * smoothstep(0.1, 0.5, abs(vAt.y - 0.5));
    if (soft > 0.0) {
      for (int i = 1; i < 32; i++) {
        float a = float(i) * 2.4;
        c += texture2D(uPicture, vAt + soft * sqrt(float(i) / 32.0) * vec2(cos(a) / uAspect, sin(a))).rgb;
      }
      c /= 32.0;
    }
    c *= vec3(1.0 + 0.22 * warmth, 1.0 + 0.03 * warmth, 1.0 - 0.25 * warmth);
    c = (c * (1.0 + 0.5 * light) - 0.5) * (1.0 + 0.6 * contrast) + 0.5;
    c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.0 + colour);
    c *= 1.0 - 0.75 * edges * smoothstep(0.3, 1.05, length(vAt - 0.5) * 1.414);
    gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  }
`;

interface Host {
  root: HTMLElement;
  camera: THREE.PerspectiveCamera;
  crowd: Crowd;
  /** Where your Mii stands. */
  hero: THREE.Vector3;
  calm: boolean;
  /** The pointer on a Mii, or holding it, whose drag isn't the camera's; null for none. */
  holder(): number | null;
  /** Time stops or starts: whoever is in hand is let go first. */
  letGo(): void;
  now(): number;
  shoot(): Promise<Blob | null>;
}

export function photoMode({ root, camera, crowd, hero, calm, holder, letGo, now, shoot }: Host) {
  const ui = document.querySelector<HTMLElement>('[data-photo-ui]')!;
  const $ = <E extends HTMLElement>(q: string) => ui.querySelector<E>(q)!;
  const zoom = $<HTMLInputElement>('[data-zoom]');
  const tilt = $<HTMLInputElement>('[data-tilt]');
  const said = $('[data-said]');
  const coarse = matchMedia('(pointer: coarse)').matches;

  const view = blankView();
  view.haze = [...HAZE];
  const at = new THREE.Vector3();
  const drift = new THREE.Vector3();
  const want = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const turn = new THREE.Euler(0, 0, 0, 'YXZ');
  const held = new Set<string>();
  /** Where the thumb stick is pushed, right and ahead, each -1 to 1. */
  const stick = { x: 0, y: 0 };
  let fast = false;
  /** How far in front of the camera the Mii in hand is, and where on it the pointer took hold. */
  let depth = 0;
  let inHand = -1;
  /** A frozen Mii in hand can be turned: the arrows, or a second finger. */
  const turning = () => state.frozen && !!root.dataset.holding;
  const grip = new THREE.Vector3();
  const spot = new THREE.Vector3();

  camera.near = 0.08;
  camera.far = 400;

  // The colours are the last thing drawn, over a copy of the finished frame, so the saved photo has them too.
  const colours = (Object.keys(COLOURS) as (keyof typeof COLOURS)[]).map((key) => ({ key, input: $<HTMLInputElement>(`[data-colour="${key}"]`) }));
  const uniforms: Record<string, THREE.IUniform> = { uPicture: { value: null }, uAspect: { value: 1 } };
  for (const { key } of colours) uniforms[key] = { value: 0 };
  const cover = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, depthTest: false, depthWrite: false }),
  );
  cover.frustumCulled = false;
  let copy: THREE.FramebufferTexture | null = null;
  const size = new THREE.Vector2();
  /** Fills a slider up to its knob (.slide, global.css). */
  const fill = (i: HTMLInputElement) => i.style.setProperty('--v', String(((Number(i.value) - Number(i.min)) / (Number(i.max) - Number(i.min))) * 100));
  function recolour() {
    for (const { key, input } of colours) {
      uniforms[key].value = Number(input.value) / 100;
      fill(input);
    }
    for (const b of ui.querySelectorAll<HTMLElement>('[data-look]')) {
      const look = LOOKS[b.dataset.look!];
      b.setAttribute('aria-pressed', String(colours.every(({ key, input }) => Number(input.value) === (look[key] ?? 0))));
    }
  }
  for (const { input } of colours) input.addEventListener('input', recolour);
  for (const b of ui.querySelectorAll<HTMLElement>('[data-look]'))
    b.addEventListener('click', () => {
      for (const { key, input } of colours) input.value = String(LOOKS[b.dataset.look!][key] ?? 0);
      recolour();
    });
  // A browser can bring the sliders back where they were left.
  recolour();

  function reset() {
    at.set(hero.x + 2.2, 1.9, hero.z + 9);
    turn.set(-0.07, 0.24, 0);
    drift.set(0, 0, 0);
    zoom.value = '32';
    tilt.value = '0';
  }
  reset();
  for (const el of ui.querySelectorAll('[inert]')) el.removeAttribute('inert');

  const state = {
    frozen: false,
    blocks: true,
    smile: false,
    /** Moves the camera on by `dt` seconds of real time, puts it there, and says what it sees. */
    view(dt: number) {
      const go = [stick.x, 0, stick.y, 0, 0];
      for (const key of held) KEYS[key].forEach((n, i) => (go[i] += n));
      const pace = fast ? SPEED.fast : SPEED.normal;
      view.fov = LENS.wide * (LENS.close / LENS.wide) ** (Number(zoom.value) / 100);
      // Zoomed in, turning slows with the lens so it stays easy to aim.
      const slow = Math.min(1, view.fov / 45);
      if (turning()) {
        crowd.turnBy(inHand, go[3] * 2.5 * dt);
        go[3] = 0;
      }
      turn.y -= go[3] * 1.3 * slow * dt;
      turn.x = clamp(turn.x + go[4] * slow * dt, -1.5, 1.5);
      turn.z = THREE.MathUtils.degToRad(-Number(tilt.value));
      fill(zoom);
      fill(tilt);
      camera.quaternion.setFromEuler(turn);
      ahead.set(0, 0, -1).applyQuaternion(camera.quaternion);
      // Sideways stays level however the camera is tilted.
      want.copy(ahead).multiplyScalar(go[2]);
      want.x += Math.cos(turn.y) * go[0];
      want.z -= Math.sin(turn.y) * go[0];
      want.y += go[1];
      if (want.lengthSq() > 1) want.normalize();
      want.multiplyScalar(pace);
      for (const k of ['x', 'y', 'z'] as const) drift[k] = calm ? want[k] : damp(drift[k], want[k], 9, dt);
      at.addScaledVector(drift, dt);
      at.set(clamp(at.x, -ROOM.side, ROOM.side), clamp(at.y, ROOM.low, ROOM.high), clamp(at.z, -ROOM.side, ROOM.side));
      camera.position.copy(at);
      if (camera.fov !== view.fov) {
        camera.fov = view.fov;
        camera.updateProjectionMatrix();
      }
      camera.updateMatrixWorld();
      crowd.smile(state.smile ? at : null, dt, calm);
      view.target.copy(at).add(ahead);
      return view;
    },
    /** Gives the finished frame its colours. */
    finish(renderer: THREE.WebGLRenderer) {
      if (colours.every(({ key }) => !uniforms[key].value)) return;
      renderer.getDrawingBufferSize(size);
      if (copy?.image.width !== size.x || copy.image.height !== size.y) {
        copy?.dispose();
        uniforms.uPicture.value = copy = new THREE.FramebufferTexture(size.x, size.y);
      }
      uniforms.uAspect.value = size.x / size.y;
      renderer.copyFramebufferToTexture(copy);
      renderer.autoClear = false;
      renderer.render(cover, camera);
      renderer.autoClear = true;
    },
    /** Takes hold of Mii `i`: picked up as usual, or, frozen, moved as it stands. */
    lift(i: number, ray: THREE.Ray) {
      if (!(state.frozen ? crowd.take(i) : crowd.grab(i, now(), ray))) return false;
      inHand = i;
      if (coarse) {
        navigator.vibrate?.(15);
        say(state.frozen ? 'Got one! Slide a second finger to turn it.' : 'Got one!');
      }
      crowd.collarOf(i, spot);
      depth = spot.sub(camera.position).dot(ahead);
      crowd.collarOf(i, spot);
      reach(ray, -Infinity);
      grip.copy(spot).sub(crowd.collarOf(i, want));
      return true;
    },
    /** Keeps the Mii in hand under the pointer: across and up the picture, or along the floor below that. */
    carry(i: number, ray: THREE.Ray) {
      const floor = crowd.collarHeight(i);
      reach(ray, floor + grip.y);
      crowd.carryTo(i, spot.sub(grip));
    },
  };

  /** Where `ray` is `depth` in front of the camera, or sooner if it comes down to height `low` first, into `spot`. */
  function reach(ray: THREE.Ray, low: number) {
    let t = depth / Math.max(0.05, ray.direction.dot(ahead));
    if (ray.origin.y + ray.direction.y * t < low && ray.origin.y > low) t = (low - ray.origin.y) / ray.direction.y;
    ray.at(t, spot);
  }

  /** Says what just happened, for a few seconds. */
  let hush = 0;
  function say(text: string) {
    said.textContent = text;
    clearTimeout(hush);
    hush = window.setTimeout(() => (said.textContent = ''), 4000);
  }

  function smile() {
    state.smile = !state.smile;
    $('[data-smile]').setAttribute('aria-pressed', String(state.smile));
    say(state.smile ? 'Say cheese!' : 'As you were.');
  }

  function freeze(on = !state.frozen) {
    letGo();
    state.frozen = on;
    if (!on) crowd.thaw(now());
    $('[data-freeze]').setAttribute('aria-pressed', String(on));
    ui.toggleAttribute('data-frozen', on);
    say(on ? coarse ? 'Time is frozen. Hold a Mii to move it.' : 'Time is frozen. Drag a Mii to move it, and turn it with the arrow keys.' : 'Time is moving again.');
  }

  // Two fingers pinch the lens.
  let look: { id: number; x: number; y: number } | null = null;
  const fingers = new Map<number, { x: number; y: number }>();
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  };
  root.addEventListener('pointerdown', (e) => {
    // The first finger down: any still counted were never seen to lift.
    if (e.isPrimary) {
      fingers.clear();
      look = null;
    }
    if (e.pointerType === 'touch') fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  });
  root.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    if (turning() && e.pointerId !== holder()) crowd.turnBy(inHand, (e.clientX - f.x) * 0.012);
    const was = fingers.size === 2 && !root.dataset.holding ? spread() : 0;
    f.x = e.clientX;
    f.y = e.clientY;
    if (was) zoom.value = String(Number(zoom.value) + Math.log(spread() / was) * 45);
  });

  // Dragging anywhere but on a Mii turns the camera.
  const startLook = (e: PointerEvent) => {
    if (e.button > 0 || look || holder() !== null) return;
    look = { id: e.pointerId, x: e.clientX, y: e.clientY };
    root.setPointerCapture(e.pointerId);
    root.dataset.panning = '';
  };
  root.addEventListener('pointerdown', startLook);
  root.addEventListener('pointermove', (e) => {
    // A finger that began on a Mii but moved on, or the one left after a pinch, takes the camera from here.
    if (fingers.size === 1 && fingers.has(e.pointerId)) startLook(e);
    if (look?.id !== e.pointerId || fingers.size > 1) {
      // Where the finger is now, so the view doesn't jump when the other one lifts.
      if (look?.id === e.pointerId) Object.assign(look, { x: e.clientX, y: e.clientY });
      return;
    }
    const perPixel = (THREE.MathUtils.degToRad(view.fov) / root.clientHeight) * 1.6;
    turn.y -= (e.clientX - look.x) * perPixel;
    turn.x = clamp(turn.x - (e.clientY - look.y) * perPixel, -1.5, 1.5);
    look.x = e.clientX;
    look.y = e.clientY;
  });
  const endLook = (e: PointerEvent) => {
    fingers.delete(e.pointerId);
    if (look?.id !== e.pointerId) return;
    look = null;
    delete root.dataset.panning;
  };
  addEventListener('pointerup', endLook);
  addEventListener('pointercancel', endLook);
  // The wheel zooms the lens, or, with a Mii in hand, pushes it away and pulls it back.
  root.addEventListener(
    'wheel',
    (e) => {
      const by = e.deltaY * (e.deltaMode === 1 ? 32 : 1);
      if (root.dataset.holding) depth = clamp(depth - by * 0.006, 0.8, 50);
      else zoom.value = String(Number(zoom.value) - by * 0.04);
    },
    { passive: true },
  );

  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    fast = e.shiftKey;
    // A slider keeps the arrows for itself.
    if (e.target instanceof HTMLInputElement && e.key.startsWith('Arrow')) return;
    if (KEYS[e.code]) {
      held.add(e.code);
      ui.dataset.moved = '';
      e.preventDefault();
    } else if (e.repeat) return;
    else if (e.code === 'KeyF') freeze();
    else if (e.code === 'KeyV') smile();
    else if (e.code === 'KeyR') reset();
    else if (e.code === 'KeyP') void take();
    else if (e.code === 'KeyC') adjust();
    else if (e.code === 'Escape') {
      // Its own Close button, which also puts the focus somewhere useful.
      if (!$('[data-print]').hidden) $('[data-close]').click();
      else if (!$('[data-panel]').hidden) $('[data-panel-close]').click();
    }
  });
  addEventListener('keyup', (e) => {
    fast = e.shiftKey;
    held.delete(e.code);
  });
  addEventListener('blur', () => held.clear());
  // On a phone, a thumb stick to fly and two buttons for up and down.
  const base = $('[data-stick]');
  const push = (e: PointerEvent) => {
    const box = base.getBoundingClientRect();
    const r = box.width / 2;
    const [x, y] = [(e.clientX - box.left - r) / r, (e.clientY - box.top - r) / r];
    const far = Math.max(1, Math.hypot(x, y));
    Object.assign(stick, { x: x / far, y: -y / far });
    base.style.setProperty('--x', String(stick.x));
    base.style.setProperty('--y', String(-stick.y));
  };
  let thumb = -1;
  base.addEventListener('pointerdown', (e) => {
    if (thumb >= 0) return;
    thumb = e.pointerId;
    base.setPointerCapture(thumb);
    push(e);
    ui.dataset.moved = '';
  });
  base.addEventListener('pointermove', (e) => e.pointerId === thumb && push(e));
  for (const end of ['pointerup', 'pointercancel'] as const)
    base.addEventListener(end, (e) => {
      if (e.pointerId !== thumb) return;
      thumb = -1;
      Object.assign(stick, { x: 0, y: 0 });
      base.removeAttribute('style');
    });
  for (const b of ui.querySelectorAll<HTMLButtonElement>('[data-key]')) {
    const key = b.dataset.key!;
    b.addEventListener('pointerdown', (e) => {
      // Not dropped if the thumb slides off it.
      b.setPointerCapture(e.pointerId);
      held.add(key);
    });
    for (const end of ['pointerup', 'pointercancel']) b.addEventListener(end, () => held.delete(key));
  }

  // On a phone the panel covers the picture, so it clears away but for the slider being moved.
  for (const row of ui.querySelectorAll('label')) {
    row.addEventListener('pointerdown', () => row.setAttribute('data-sliding', ''));
    for (const end of ['pointerup', 'pointercancel']) row.addEventListener(end, () => row.removeAttribute('data-sliding'));
  }

  function adjust(on = $('[data-panel]').hidden) {
    $('[data-panel]').hidden = !on;
    $('[data-adjust]').setAttribute('aria-expanded', String(on));
  }
  $('[data-adjust]').addEventListener('click', () => adjust());
  $('[data-panel-close]').addEventListener('click', () => {
    adjust(false);
    $('[data-adjust]').focus();
  });
  $('[data-freeze]').addEventListener('click', () => freeze());
  $('[data-smile]').addEventListener('click', smile);
  $('[data-reset]').addEventListener('click', reset);
  $('[data-blocks]').addEventListener('click', (e) => {
    state.blocks = !state.blocks;
    (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(state.blocks));
  });

  let url = '';
  let photo: File | null = null;
  let taking = false;
  async function take() {
    if (taking) return;
    taking = true;
    const blob = await shoot();
    taking = false;
    if (!blob) {
      say('That photo came out wrong. Try again?');
      return;
    }
    if (!calm) $('.flash').animate([{ opacity: 0.85 }, { opacity: 0 }], 400);
    URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    photo = new File([blob], 'plaza-photo.png', { type: 'image/png' });
    $<HTMLImageElement>('[data-print] img').src = url;
    $<HTMLAnchorElement>('[data-save]').href = url;
    $('[data-print]').hidden = false;
    say('Got it! Save it, or keep shooting.');
  }
  $('[data-shoot]').addEventListener('click', () => void take());
  // A phone's share sheet is how a picture gets into its photos.
  $('[data-save]').addEventListener('click', (e) => {
    if (!photo || !coarse || !navigator.canShare?.({ files: [photo] })) return;
    e.preventDefault();
    void navigator.share({ files: [photo] }).catch(() => {});
  });
  $('[data-close]').addEventListener('click', () => {
    $('[data-print]').hidden = true;
    $('[data-shoot]').focus();
  });

  return state;
}
