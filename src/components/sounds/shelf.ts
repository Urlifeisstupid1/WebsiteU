// The Console Sound Board bookcase in three.js. Every console is built from shapes at its real size
// in millimetres; give one a `model` (a .glb in public/) and that replaces the shapes, scaled to the
// same size, with its power light kept where `at` says, and a `sound` to play when it's clicked.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

type Shape = 'slab' | 'ps5' | 'seriesx' | 'cube' | 'handheld' | 'clam' | 'switch';
type Led = 'dot' | 'bar' | 'vbar' | 'ring';
export interface Console {
  name: string;
  year: number;
  family: string;
  shape: Shape;
  /** Width, height and depth in mm. A clam is width, one half's depth, and one half's thickness. */
  size: [number, number, number];
  body: string;
  led: string;
  /** Where the power light is, as a fraction across and up the front of the console. */
  at: [number, number];
  kind?: Led;
  joycons?: [string, string];
  model?: string;
  /** The start-up sound, a file in public/ (e.g. '/sounds/ps2.mp3'), or several to pick one at random each
   *  click. Without one the light stays on 3 seconds. */
  sound?: string | string[];
}

const BLACK = '#1d1e21';
const GREEN = '#46ff7a';
const BLUE = '#4aa3ff';
const WHITE = '#ffffff';
export const CONSOLES: Console[] = [
  { name: 'PS2', year: 2000, family: 'PlayStation', shape: 'slab', size: [230, 28, 152], body: BLACK, led: GREEN, at: [0.9, 0.5], sound: '/sounds/ps2.mp3' },
  { name: 'PS3', year: 2006, family: 'PlayStation', shape: 'slab', size: [290, 65, 290], body: BLACK, led: GREEN, at: [0.92, 0.6], sound: '/sounds/ps3.mp3' },
  { name: 'PS4', year: 2013, family: 'PlayStation', shape: 'slab', size: [265, 39, 288], body: BLACK, led: BLUE, at: [0.14, 0.55], kind: 'bar', sound: '/sounds/ps4.mp3' },
  { name: 'PS5', year: 2020, family: 'PlayStation', shape: 'ps5', size: [104, 390, 260], body: '#f3f4f6', led: BLUE, at: [0.5, 0.5], kind: 'vbar', sound: '/sounds/ps5.mp3' },
  { name: 'PSP', year: 2004, family: 'PlayStation', shape: 'handheld', size: [170, 74, 23], body: BLACK, led: GREEN, at: [0.93, 0.25], sound: '/sounds/psp.mp3' },
  { name: 'PS Vita', year: 2011, family: 'PlayStation', shape: 'handheld', size: [182, 84, 19], body: BLACK, led: BLUE, at: [0.1, 0.25] },
  { name: 'Xbox', year: 2001, family: 'Xbox', shape: 'slab', size: [320, 100, 260], body: BLACK, led: GREEN, at: [0.5, 0.55], kind: 'ring', sound: '/sounds/xbox.mp3' },
  { name: 'Xbox 360', year: 2005, family: 'Xbox', shape: 'slab', size: [309, 83, 258], body: '#121214', led: GREEN, at: [0.86, 0.5], kind: 'ring', sound: ['/sounds/xbox-360.mp3', '/sounds/xbox-360-2010.mp3'] },
  { name: 'Xbox One', year: 2013, family: 'Xbox', shape: 'slab', size: [295, 63, 230], body: '#eeeff1', led: WHITE, at: [0.9, 0.5], sound: '/sounds/xbox-one.mp3' },
  { name: 'Series X', year: 2020, family: 'Xbox', shape: 'seriesx', size: [151, 301, 151], body: '#141416', led: WHITE, at: [0.2, 0.93], sound: '/sounds/series-x.mp3' },
  { name: 'GameCube', year: 2001, family: 'Nintendo', shape: 'cube', size: [150, 110, 161], body: '#b9bec6', led: GREEN, at: [0.86, 0.15], sound: '/sounds/gamecube.mp3' },
  { name: 'DSi XL', year: 2009, family: 'Nintendo', shape: 'clam', size: [161, 92, 21], body: '#7a1f2b', led: BLUE, at: [0.92, 0.08], sound: '/sounds/dsi.mp3' },
  { name: '3DS', year: 2011, family: 'Nintendo', shape: 'clam', size: [134, 74, 21], body: '#47b7c9', led: BLUE, at: [0.92, 0.08], sound: '/sounds/3ds.mp3' },
  { name: 'Wii U', year: 2012, family: 'Nintendo', shape: 'slab', size: [268, 46, 172], body: '#151517', led: BLUE, at: [0.92, 0.5], sound: '/sounds/wii-u.mp3' },
  { name: 'Switch', year: 2017, family: 'Nintendo', shape: 'switch', size: [173, 104, 54], body: '#2a2a2c', led: GREEN, at: [0.86, 0.06], joycons: ['#00b8e6', '#ff4554'], sound: '/sounds/switch.mp3' },
  { name: 'Switch 2', year: 2025, family: 'Nintendo', shape: 'switch', size: [200, 115, 51], body: '#1d1d1f', led: GREEN, at: [0.86, 0.06], joycons: ['#2b2d31', '#2b2d31'], sound: '/sounds/switch-2.mp3' },
  { name: 'Steam Deck', year: 2022, family: 'PC handhelds', shape: 'handheld', size: [298, 117, 49], body: BLACK, led: WHITE, at: [0.8, 0.9] },
  { name: 'AYN Thor', year: 2025, family: 'PC handhelds', shape: 'clam', size: [160, 90, 22], body: BLACK, led: WHITE, at: [0.92, 0.08] },
];

const SHELF_H = 470; // every shelf the same height: the tallest console (PS5) plus headroom
const SLOT = 330; // every console gets the same width of shelf
const DEPTH = 340;
const BOARD = 60;
const SIDE = 30;
const SCREEN_OFF = '#1c2027';
const SCREEN_ON = '#cfe9ff';
const LED_OFF = '#4a4e55';

const mats = new Map<string, THREE.MeshStandardMaterial>();
const mat = (color: string, rough = 0.45) => {
  const key = color + rough;
  if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 }));
  return mats.get(key)!;
};
/** Lets go of the shared paint and glow when a scene stops: each one holds on to every renderer that drew it. */
function freeShared() {
  for (const m of mats.values()) m.dispose();
  mats.clear();
  glowTex?.dispose();
  glowTex = null;
}
const box = (w: number, h: number, d: number, color: string, r = Math.min(w, h, d) * 0.12) => {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) / 2 - 0.01)), mat(color));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const screen = (w: number, h: number) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: SCREEN_OFF }));

/** The console from shapes, its bottom centre at the origin and its front facing +z. */
function shapes(c: Console): { group: THREE.Group; screens: THREE.Mesh[] } {
  const [w, h, d] = c.size;
  const g = new THREE.Group();
  const screens: THREE.Mesh[] = [];
  const add = (m: THREE.Object3D, x: number, y: number, z: number) => {
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  if (c.shape === 'slab') {
    add(box(w, h, d, c.body, 4), 0, h / 2, 0);
    add(box(w * 0.94, 3, 2, '#000', 1), 0, h * 0.2, d / 2);
  } else if (c.shape === 'ps5') {
    add(box(w * 0.46, h * 0.97, d * 0.94, '#16171a', 6), 0, h * 0.485, 0);
    for (const s of [-1, 1]) add(box(w * 0.27, h, d, c.body, 10), s * w * 0.365, h / 2, 0);
  } else if (c.shape === 'seriesx') {
    add(box(w, h, d, c.body, 6), 0, h / 2, 0);
    const vent = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.4, w * 0.4, 4, 48), mat('#1f5a32', 0.8));
    add(vent, 0, h - 1, 0);
  } else if (c.shape === 'cube') {
    add(box(w, h, d, c.body, 12), 0, h / 2, 0);
    add(new THREE.Mesh(new THREE.CylinderGeometry(w * 0.32, w * 0.32, 3, 48), mat('#a3a9b2')), 0, h + 1, 0);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(w * 0.3, 7, 12, 32, Math.PI), mat('#8f959e'));
    add(handle, 0, h - 4, -d / 2 + 14);
  } else if (c.shape === 'handheld') {
    // Stood up on a little stand, leaning back, screen to the front.
    add(box(w * 0.5, 14, 60, '#2a2c30', 3), 0, 7, 0);
    const body = new THREE.Group();
    body.add(box(w, h, d, c.body, Math.min(h, d) * 0.45));
    const s = screen(w * 0.55, h * 0.76);
    s.position.z = d / 2 + 0.6;
    body.add(s);
    screens.push(s);
    body.rotation.x = -0.14;
    add(body, 0, 14 + h / 2, 0);
  } else if (c.shape === 'clam') {
    // Open, like it sits on a desk: the bottom half flat, the lid up and leaning back.
    add(box(w, d, h, c.body, d * 0.4), 0, d / 2, 0);
    const low = screen(w * 0.5, h * 0.62);
    low.rotation.x = -Math.PI / 2;
    screens.push(add(low, 0, d + 0.6, 0) as THREE.Mesh);
    const lid = new THREE.Group();
    const shell = box(w, h, d, c.body, d * 0.4);
    shell.position.y = h / 2;
    const top = screen(w * 0.62, h * 0.7);
    top.position.set(0, h / 2, d / 2 + 0.6);
    lid.add(shell, top);
    screens.push(top);
    lid.rotation.x = -0.26;
    add(lid, 0, d, -h / 2 + d / 2);
  } else {
    // Docked: the dock in front, the tablet and its Joy-Cons standing up out of it.
    const [left, right] = c.joycons!;
    const tab = new THREE.Group();
    tab.add(box(w * 0.98, 102, 14, '#202124', 3));
    const s = screen(w * 0.86, 80);
    s.position.z = 7.6;
    tab.add(s);
    screens.push(s);
    for (const [x, col] of [
      [-1, left],
      [1, right],
    ] as const) {
      const joy = box(36, 102, 14, col, 7);
      joy.position.x = x * (w * 0.49 + 18);
      tab.add(joy);
    }
    add(tab, 0, h - 102 / 2 + 42, -4);
    add(box(w, h, d, c.body, 5), 0, h / 2, 0);
  }
  return { group: g, screens };
}

let glowTex: THREE.Texture | null = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return (glowTex = new THREE.CanvasTexture(cv));
}

/** The power light, put on the front of whatever is in `body` at `c.at`. */
function powerLight(c: Console, body: THREE.Object3D) {
  const b = new THREE.Box3().setFromObject(body);
  const size = b.getSize(new THREE.Vector3());
  const kind = c.kind ?? 'dot';
  const material = new THREE.MeshBasicMaterial({ color: LED_OFF });
  const geo =
    kind === 'ring'
      ? new THREE.TorusGeometry(10, 2.6, 8, 32)
      : kind === 'bar'
        ? new THREE.BoxGeometry(46, 6, 2)
        : kind === 'vbar'
          ? new THREE.BoxGeometry(6, size.y * 0.8, 2)
          : new THREE.SphereGeometry(5, 16, 12);
  const led = new THREE.Mesh(geo, material);
  led.position.set(b.min.x + size.x * c.at[0], b.min.y + size.y * c.at[1], b.max.z + 1.5);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: c.led, transparent: true, depthWrite: false, opacity: 0 }));
  const g = kind === 'vbar' ? [70, size.y * 0.95] : kind === 'bar' ? [130, 60] : [90, 90];
  glow.scale.set(g[0], g[1], 1);
  glow.position.copy(led.position).add(new THREE.Vector3(0, 0, 4));
  return { led, glow };
}

/** Draws the shelf-edge label: name and year. */
function labelTexture(c: Console, ink: string) {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 96;
  const ctx = cv.getContext('2d')!;
  ctx.font = '600 44px system-ui, sans-serif';
  const yearW = ctx.measureText(String(c.year)).width;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  const nameW = ctx.measureText(c.name).width;
  const x = (512 - nameW - yearW - 28) / 2;
  ctx.fillText(c.name, x, 50);
  ctx.globalAlpha = 0.6;
  ctx.font = '500 40px system-ui, sans-serif';
  ctx.fillText(String(c.year), x + nameW + 28, 50);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** `play(i)` starts console i (stopping any other) or stops it if it's already on; `onChange` hears which is on, -1 for none. */
export function mountShelf(canvas: HTMLCanvasElement, onChange: (i: number) => void): { play: (i: number) => void; stop: () => void } {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();

  const families = [...new Set(CONSOLES.map((c) => c.family))];
  const perRow = Math.max(...families.map((f) => CONSOLES.filter((c) => c.family === f).length));
  const W = perRow * SLOT;
  const H = families.length * SHELF_H + BOARD;

  // The bookcase: back, sides, top, and one board under each shelf, all the same.
  // Its own materials, so the theme can recolour them (see paint below).
  const wood = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const backing = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W + SIDE * 2, H + BOARD, 12), backing);
  back.position.set(0, H / 2, -DEPTH / 2 - 6);
  back.receiveShadow = true;
  scene.add(back);
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(SIDE, H + BOARD, DEPTH + 12), wood);
    side.position.set(s * (W / 2 + SIDE / 2), H / 2, -6);
    side.castShadow = side.receiveShadow = true;
    scene.add(side);
  }
  for (let r = 0; r <= families.length; r++) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(W, BOARD, DEPTH), wood);
    board.position.set(0, r * SHELF_H + BOARD / 2, 0);
    board.castShadow = board.receiveShadow = true;
    scene.add(board);
  }

  type Slot = { c: Console; root: THREE.Group; body: THREE.Group; screens: THREE.Mesh[]; led: THREE.Mesh; glow: THREE.Sprite };
  const slots: Slot[] = [];
  const tags: [Console, THREE.Mesh][] = [];
  const pickable: THREE.Object3D[] = [];
  families.forEach((f, r) => {
    const row = CONSOLES.filter((c) => c.family === f);
    const y = (families.length - 1 - r) * SHELF_H + BOARD; // first family on the top shelf
    // Each console centred in its own equal slot, the row centred on the shelf.
    row.forEach((c, k) => {
      const x = (k - (row.length - 1) / 2) * SLOT;
      const root = new THREE.Group();
      root.position.set(x, y, 20);
      const { group: body, screens } = shapes(c);
      const { led, glow } = powerLight(c, body);
      root.add(body, led, glow);
      const tag = new THREE.Mesh(new THREE.PlaneGeometry(SLOT - 20, ((SLOT - 20) * 96) / 512), new THREE.MeshBasicMaterial({ transparent: true }));
      tags.push([c, tag]);
      tag.position.set(0, -BOARD / 2, DEPTH / 2 - 20 + 0.5);
      root.add(tag);
      root.userData.i = CONSOLES.indexOf(c);
      scene.add(root);
      pickable.push(body);
      slots[CONSOLES.indexOf(c)] = { c, root, body, screens, led, glow };
    });
  });

  // Swap in a downloaded model where one is given: scaled to the console's real size.
  const loader = new GLTFLoader();
  for (const s of slots) {
    if (!s.c.model) continue;
    loader.load(s.c.model, (gltf) => {
      if (stopped) return;
      const m = gltf.scene;
      const size = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
      const [w, h, d] = s.c.size;
      m.scale.setScalar(Math.min(w / size.x, h / size.y, d / size.z));
      const b = new THREE.Box3().setFromObject(m);
      m.position.set(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
      m.traverse((o) => (o.castShadow = o.receiveShadow = true));
      s.body.clear();
      s.body.add(m);
      s.screens = [];
      s.root.remove(s.led, s.glow);
      Object.assign(s, powerLight(s.c, s.body));
      s.root.add(s.led, s.glow);
      draw();
    });
  }

  const sky = new THREE.HemisphereLight('#ffffff', '#c3c8d0', 2.3);
  scene.add(sky);
  const sun = new THREE.DirectionalLight('#ffffff', 2.2);
  sun.position.set(W * 0.25, H * 0.9, DEPTH * 10);
  sun.target.position.set(0, H / 2, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -W * 0.7, right: W * 0.7, top: H * 0.7, bottom: -H * 0.7, near: 10, far: DEPTH * 30 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  const lamp = new THREE.PointLight('#fff', 0, 180, 1);
  scene.add(lamp);

  const camera = new THREE.PerspectiveCamera(26, 1, 10, 20000);
  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = THREE.MathUtils.degToRad(camera.fov / 2);
    const dist = Math.max((H + 160) / 2 / Math.tan(half), (W + SIDE * 2 + 120) / 2 / (Math.tan(half) * camera.aspect)) + DEPTH / 2;
    camera.position.set(W * 0.1, H / 2 + H * 0.12, dist);
    camera.lookAt(0, H / 2, 0);
    camera.updateProjectionMatrix();
  };
  canvas.style.aspectRatio = `${W + SIDE * 2 + 120} / ${H + 160}`;

  let playing = -1;
  let since = 0;
  let raf = 0;
  let stopped = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LENGTH = 3200; // how long the light stays on for a console with no sound yet
  const audio = new Audio(); // one player for all, so two sounds can never overlap
  canvas.after(audio); // in the page, so the radio hears it and waits (scripts/music/engine.ts)
  audio.addEventListener('ended', () => off());
  audio.addEventListener('error', () => off()); // a missing or broken file

  function light(s: Slot, on: number) {
    (s.led.material as THREE.MeshBasicMaterial).color.set(on > 0 ? s.c.led : LED_OFF);
    s.glow.material.opacity = on * 0.9;
    for (const sc of s.screens) (sc.material as THREE.MeshBasicMaterial).color.set(on > 0 ? SCREEN_ON : SCREEN_OFF);
  }
  function draw() {
    if (!stopped) renderer.render(scene, camera);
  }
  function frame(now: number) {
    raf = 0;
    if (stopped || playing < 0) return;
    const t = now - since;
    const s = slots[playing];
    if (!s.c.sound && t > LENGTH) return off();
    // Power on: two quick blinks, then steady.
    const on = !calm && t < 600 ? (Math.sin((t / 600) * Math.PI * 4) > 0 ? 1 : 0.15) : 1;
    light(s, on);
    lamp.intensity = on * 4000;
    draw();
    // Steady now: nothing more to draw, unless it's one with no sound that has to time itself out.
    if (t < 600 || !s.c.sound) raf = requestAnimationFrame(frame);
  }
  function off() {
    audio.pause();
    if (playing < 0) return;
    light(slots[playing], 0);
    lamp.intensity = 0;
    playing = -1;
    onChange(-1);
    draw();
  }
  function play(i: number) {
    const again = i === playing;
    off();
    if (again) return;
    playing = i;
    since = performance.now();
    const s = slots[i];
    lamp.color.set(s.c.led);
    lamp.position.copy(s.led.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, 0, 60));
    if (s.c.sound) {
      const all = [s.c.sound].flat();
      audio.src = all[Math.floor(Math.random() * all.length)];
      // AbortError is only another console taking over, whose light has to stay on.
      audio.play().catch((err) => err.name !== 'AbortError' && off());
    }
    onChange(i);
    if (!raf) raf = requestAnimationFrame(frame);
  }

  const ray = new THREE.Raycaster();
  const at = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    let o: THREE.Object3D | null = ray.intersectObjects(pickable, true)[0]?.object ?? null;
    while (o && o.userData.i === undefined) o = o.parent;
    return o ? (o.userData.i as number) : -1;
  };
  const onClick = (e: PointerEvent) => {
    const i = at(e);
    if (i >= 0) play(i);
  };
  const onMove = (e: PointerEvent) => (canvas.style.cursor = at(e) >= 0 ? 'pointer' : '');
  canvas.addEventListener('click', onClick as EventListener);
  canvas.addEventListener('pointermove', onMove);
  // Light: a white bookcase. Dark: the bookcase takes the page's own colour (--color-surface, read
  // through the canvas's CSS color), with dimmer lights so its front comes out close to that colour.
  function paint() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const page = new THREE.Color(getComputedStyle(canvas).color);
    wood.color.set(dark ? page : '#f4f5f7');
    backing.color.set(dark ? page.clone().multiplyScalar(0.75) : '#e3e6ea');
    sky.intensity = dark ? 1.05 : 2.3;
    sun.intensity = dark ? 0.9 : 2.2;
    for (const [c, tag] of tags) {
      const m = tag.material as THREE.MeshBasicMaterial;
      m.map?.dispose();
      m.map = labelTexture(c, dark ? '#d6dae0' : '#3a3d42');
      m.needsUpdate = true;
    }
    draw();
  }
  paint();
  const themed = new MutationObserver(paint);
  themed.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const resized = new ResizeObserver(() => {
    fit();
    draw();
  });
  resized.observe(canvas);

  return {
    play,
    stop: () => {
      stopped = true;
      audio.pause();
      audio.removeAttribute('src');
      cancelAnimationFrame(raf);
      resized.disconnect();
      themed.disconnect();
      canvas.removeEventListener('click', onClick as EventListener);
      canvas.removeEventListener('pointermove', onMove);
      freeShared();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
