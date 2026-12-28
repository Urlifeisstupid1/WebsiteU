// The Mii Photo Booth (/booth/): up to three Miis doing one of the plaza's own animations in front
// of a painted backdrop. Taking the picture draws the backdrop, the Miis and a white frame onto one
// canvas, here in the browser; nothing is sent anywhere.
import { lessMovement } from '../../scripts/settings';
import * as THREE from 'three';
import { decodeMii } from '../mii/data';
import { loadMiiKit } from '../mii/kit';
import { MiiSet, TALLEST, restPose, withLook } from '../mii/rig';
import type { MiiLook } from '../plaza/types';
import * as motion from '../plaza/motion';
import day from './plaza-day.webp';
import night from './plaza-night.webp';

/** What they can do, and for a one-off how long it runs before it starts again. */
export const POSES: Record<string, { label: string; clip: motion.Clip; length?: number }> = {
  wave: { label: 'Wave', clip: motion.wave, length: motion.LENGTH.wave },
  laugh: { label: 'Laugh', clip: motion.laugh },
  dance: { label: 'Dance', clip: motion.dance },
  point: { label: 'Point', clip: motion.point },
  flex: { label: 'Flex', clip: motion.flex, length: 2.2 },
  dab: { label: 'Dab', clip: motion.dab },
  disco: { label: 'Disco', clip: motion.disco },
  jacks: { label: 'Star jumps', clip: motion.jacks },
  wink: { label: 'Wink', clip: motion.wink, length: motion.LENGTH.wink },
  shock: { label: 'Shocked', clip: motion.shock, length: motion.LENGTH.shock },
  argue: { label: 'Cross', clip: motion.argue },
  stand: { label: 'Just stand', clip: motion.stand },
};

type Paint = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
const fade = (...stops: string[]): Paint => (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};
/** The same dots every time, so the picture matches what was on show. */
const dots = (n: number, draw: (x: number, y: number, k: number) => void) => {
  for (let i = 1; i <= n; i++) draw((i * 0.61803) % 1, (i * 0.75488) % 1, (i * 0.5698) % 1);
};
const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
/** The real plaza, by day or by night: pictures taken in Photo Mode, a touch out of focus. The last one stays until the next is ready. */
let scene: HTMLImageElement | undefined;
async function loadScene() {
  const now = theme();
  const img = new Image();
  img.src = (now === 'dark' ? night : day).src;
  // Without any the backdrop is a plain fade.
  await img.decode().then(() => now === theme() && (scene = img), () => {});
}
export const BACKDROPS: Record<string, { label: string; paint: Paint }> = {
  plaza: {
    label: 'Plaza',
    paint(ctx, w, h) {
      if (scene) ctx.drawImage(scene, 0, 0, w, h);
      else fade('#cfe9f2', '#eef7f9', '#dfeaec')(ctx, w, h);
    },
  },
  sky: {
    label: 'Blue sky',
    paint(ctx, w, h) {
      fade('#4aaee8', '#a9dcf6', '#e9f7fd')(ctx, w, h);
      ctx.fillStyle = 'rgb(255 255 255 / 0.85)';
      for (const [x, y, s] of [
        [0.16, 0.2, 1],
        [0.82, 0.14, 0.8],
        [0.68, 0.4, 0.55],
      ])
        for (const [dx, dy, r] of [
          [-0.06, 0.012, 0.045],
          [0, -0.012, 0.065],
          [0.065, 0.012, 0.05],
        ]) {
          ctx.beginPath();
          ctx.arc((x + dx * s) * w, y * h + dy * s * w, r * s * w, 0, Math.PI * 2);
          ctx.fill();
        }
    },
  },
  sunset: { label: 'Sunset', paint: fade('#3d2c6b', '#c2527c', '#f79a5b', '#ffdc93') },
  night: {
    label: 'Night',
    paint(ctx, w, h) {
      fade('#0b1026', '#1d2a55', '#3a4a7d')(ctx, w, h);
      ctx.fillStyle = '#fff';
      dots(90, (x, y, k) => {
        ctx.globalAlpha = 0.3 + k * 0.7;
        ctx.beginPath();
        ctx.arc(x * w, y * h * 0.8, (0.6 + k) * (h / 500), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    },
  },
  party: {
    label: 'Party',
    paint(ctx, w, h) {
      fade('#ffe27a', '#ffb3c9')(ctx, w, h);
      const colors = ['#ee4a4f', '#2380dc', '#5fae3e', '#7a4fe0', '#fff'];
      dots(110, (x, y, k) => {
        ctx.save();
        ctx.translate(x * w, y * h);
        ctx.rotate(k * 6.3);
        ctx.fillStyle = colors[Math.floor(k * colors.length)];
        ctx.fillRect(-h / 90, -h / 220, h / 45, h / 110);
        ctx.restore();
      });
    },
  },
  photo: { label: 'Plain grey', paint: fade('#dfe3e6', '#f7f8f9', '#c9cfd3') },
};

export type Person = { code: string } & Pick<MiiLook, 'parts' | 'leftEye'>;
const PHOTO = { w: 1200, h: 900, edge: 40, foot: 110 };

export async function mountBooth(canvas: HTMLCanvasElement, back: HTMLCanvasElement) {
  const kit = await loadMiiKit();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 4 / 3, 0.1, 50);
  const calm = lessMovement();
  let set: MiiSet | null = null;
  let count = 0;
  let pose = POSES.wave;
  let backdrop = BACKDROPS.plaza;
  let since = performance.now();
  let raf = 0;

  function sizeTo(w: number, h: number, ratio: number) {
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Back far enough for three across, whatever the shape of the picture.
    const across = Math.max(1, count) * 0.95 + 0.35;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, TALLEST * 0.62, Math.max((TALLEST * 1.24) / 2 / half, across / 2 / half / camera.aspect));
    camera.lookAt(0, TALLEST * 0.52, 0);
    camera.updateProjectionMatrix();
  }
  function paintBack() {
    back.width = Math.round(back.clientWidth * Math.min(devicePixelRatio, 2));
    back.height = Math.round(back.clientHeight * Math.min(devicePixelRatio, 2));
    backdrop.paint(back.getContext('2d')!, back.width, back.height);
  }
  function draw(now: number) {
    if (!set) return;
    // Holding still for reduced motion: each at the middle of the move.
    const t = calm ? (pose.length ?? 1.2) / 2 : (now - since) / 1000;
    for (let i = 0; i < count; i++) {
      const p = restPose();
      const at = calm ? t : t + i * 0.13;
      pose.clip(p, pose.length ? at % pose.length : at, i * 0.37);
      p.x = (i - (count - 1) / 2) * 0.95;
      // Turned in a little toward the middle, as people stand for a photo.
      p.yaw += (count - 1) / 2 === i ? 0 : i < (count - 1) / 2 ? 0.16 : -0.16;
      set.setPose(i, p);
    }
    set.commit();
    renderer.render(scene, camera);
  }
  function frame(now: number) {
    draw(now);
    raf = requestAnimationFrame(frame);
  }
  function fit() {
    if (!canvas.clientWidth) return;
    sizeTo(canvas.clientWidth, canvas.clientHeight, Math.min(devicePixelRatio, 2));
    paintBack();
    draw(performance.now());
  }
  const resized = new ResizeObserver(fit);
  resized.observe(canvas);
  const rescene = () => loadScene().then(paintBack);
  const themed = new MutationObserver(rescene);
  themed.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  await rescene();
  raf = requestAnimationFrame(frame);

  return {
    /** Whether `mii` can be drawn: a damaged one can have a good checksum and still no face. */
    draws(mii: Uint8Array) {
      const one = new MiiSet(kit, renderer, [withLook(kit, mii, undefined)], { resolution: 64, happy: true, shadows: false });
      one.build();
      const ok = one.hasHead(0);
      one.dispose();
      return ok;
    },
    people(list: Person[]) {
      const data = list.flatMap((p) => {
        const mii = decodeMii(p.code);
        return mii ? [withLook(kit, mii, p)] : [];
      });
      set?.dispose();
      count = data.length;
      set = count ? new MiiSet(kit, renderer, data, { resolution: 512, happy: true, shadows: true }) : null;
      if (set) {
        set.build();
        scene.add(set.group);
      }
      fit();
    },
    pose(id: string) {
      pose = POSES[id];
      since = performance.now();
    },
    backdrop(id: string) {
      backdrop = BACKDROPS[id];
      paintBack();
    },
    /** The picture as it stands this moment, in its white frame with `words` along the foot. */
    photo(words: string) {
      const { w, h, edge, foot } = PHOTO;
      const out = document.createElement('canvas');
      out.width = w + edge * 2;
      out.height = h + edge + foot;
      const ctx = out.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.save();
      ctx.translate(edge, edge);
      backdrop.paint(ctx, w, h);
      sizeTo(w, h, 1);
      draw(performance.now());
      // Straight after drawing, while the picture is still in the canvas.
      ctx.drawImage(canvas, 0, 0, w, h);
      ctx.restore();
      ctx.fillStyle = '#3d4245';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 40px ${getComputedStyle(document.body).fontFamily}`;
      ctx.fillText(words, out.width / 2, edge + h + foot / 2, w);
      fit();
      return out;
    },
    stop() {
      cancelAnimationFrame(raf);
      resized.disconnect();
      themed.disconnect();
      set?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
