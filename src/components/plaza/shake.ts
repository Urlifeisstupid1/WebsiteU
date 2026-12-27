import * as THREE from 'three';

// A shake is two really hard jolts (the phone's own movement, gravity aside, at well over twice
// the pull of gravity) within half a second, so walking about, putting it down or a gentle wiggle
// doesn't count. The readings stay on the phone.
const SHAKE = { least: 25, most: 60 };

/**
 * Calls `shaken` when the phone is shaken: `hard` is 0 to 1, by its hardest jolt, and `aim` the way
 * the phone was pushed first, as a direction on the floor as `camera` sees it (null if it can't tell).
 */
export function onShake(camera: THREE.Camera, shaken: (hard: number, aim: { x: number; z: number } | null) => void) {
  let jolt = -Infinity;
  let peak = 0;
  let push: { x: number; y: number } | null = null;
  addEventListener('devicemotion', (e) => {
    const a = e.acceleration;
    const g = e.accelerationIncludingGravity;
    const own = !!a && a.x !== null;
    const force = own ? Math.hypot(a.x ?? 0, a.y ?? 0, a.z ?? 0) : g ? Math.abs(Math.hypot(g.x ?? 0, g.y ?? 0, g.z ?? 0) - 9.81) : 0;
    if (force < SHAKE.least) return;
    const now = performance.now();
    if (now - jolt > 600) {
      // A fresh shake. Across the screen is the phone's x; into the scene is up the screen, or
      // pushing the phone away from you (its z points out at you), turned to how the screen sits.
      jolt = now;
      peak = force;
      push = null;
      if (own) {
        const turn = ((screen.orientation?.angle ?? 0) * Math.PI) / 180;
        const [x, y] = [a.x ?? 0, a.y ?? 0];
        const up = x * Math.sin(turn) + y * Math.cos(turn);
        push = { x: x * Math.cos(turn) - y * Math.sin(turn), y: (up - (a.z ?? 0)) / Math.SQRT2 };
      }
      return;
    }
    peak = Math.max(peak, force);
    if (now - jolt < 120) return;
    const hard = Math.min(1, (peak - SHAKE.least) / (SHAKE.most - SHAKE.least));
    let aim: { x: number; z: number } | null = null;
    if (push && Math.hypot(push.x, push.y) > 1) {
      // The screen's across and into the scene, as directions on the floor.
      camera.updateMatrixWorld();
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
      const ahead = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 2).negate().setY(0).normalize();
      const x = right.x * push.x + ahead.x * push.y;
      const z = right.z * push.x + ahead.z * push.y;
      const d = Math.hypot(x, z) || 1;
      aim = { x: x / d, z: z / d };
    }
    shaken(hard, aim);
    jolt = -Infinity;
  });
}
