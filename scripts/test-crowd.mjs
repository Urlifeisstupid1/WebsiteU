// Checks that a Mii leaving the plaza runs off rather than gliding (src/components/plaza/crowd.ts): `pnpm test:crowd`. Needs no build.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

// The site's own imports leave off .ts, which Astro fills in and Node doesn't.
registerHooks({ resolve: (what, from, next) => next(/^\.\.?\/(.*\/)?[\w-]+$/.test(what) ? `${what}.ts` : what, from) });
const { Crowd } = await import('../src/components/plaza/crowd.ts');
const motion = await import('../src/components/plaza/motion.ts');
const { restPose } = await import('../src/components/mii/rig.ts');

const RUN = 9.5;
const crowd = Object.assign(Object.create(Crowd.prototype), { r: () => 0.5, dj: -1, layout: { hero: { x: 0, z: 0 } } });
// As `shed` sends one off, well to the side of the middle group.
const m = { act: 'leave', x: 20, z: 0, tx: 20, tz: -40, yaw: Math.PI, vel: RUN, pace: 1, gaitSpeed: RUN, stride: 0, blink: 99, k: 0.5, detour: 0 };
let swing = 0;
for (let time = 0; time < 2; time += 1 / 60) {
  crowd.think(m, 1 / 60, time, { x: 0, y: 0, z: 10 }, false);
  const pose = restPose();
  crowd.evaluate(m, motion.run, 0, time, pose);
  if (time > 1) swing = Math.max(swing, Math.abs(pose.legL));
}
assert.ok(m.vel > RUN * 0.9, `it keeps up its run (${m.vel.toFixed(1)} of ${RUN})`);
assert.ok(swing > 0.7, `its legs swing as it goes (${swing.toFixed(2)})`);
console.log('ok   Miis run off the plaza');
