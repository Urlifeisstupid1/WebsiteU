// Checks how the plaza keeps up on slow machines (src/components/plaza/governor.ts), on made-up
// frame rates: `pnpm test:governor`. Needs no build.
import assert from 'node:assert/strict';
import { Governor } from '../src/components/plaza/governor.ts';

let now = 0;
performance.now = () => now;
/** A plaza on resolution step `step` of 0 to 5, with `spare` Miis that can leave and `ready` waiting to come in. */
function plaza(step, { spare = 3, ready = 0 } = {}) {
  now = 1000;
  const did = { shed: 0, grown: 0 };
  const governor = new Governor(step, {
    steps: 6,
    setStep() {},
    shed: () => did.shed < spare && !!++did.shed,
    grow: () => did.grown < ready && !!++did.grown,
  });
  governor.crowd(now, 0, true);
  const run = (seconds, fps, judge = true) => {
    for (let i = 0; i < seconds * fps; i++) {
      now += 1000 / fps;
      governor.sharpness(1 / fps);
      governor.crowd(now, 1000 / fps, judge);
    }
  };
  return { governor, did, run };
}
/** A 60 fps display that keeps dropping to 20. */
const stutter = (p, seconds) => {
  for (let t = 0; t < seconds; ) for (const fps of [60, 20, 20, 20]) p.run(1 / fps, fps), (t += 1 / fps);
};

let p = plaza(0);
p.run(100, 60);
assert.deepEqual([p.governor.step, p.did.shed], [0, 0], 'a fast machine is left alone');

p = plaza(0);
stutter(p, 25);
assert.equal(p.governor.step, 0, 'a slow spell under 30 seconds changes nothing');
stutter(p, 10);
assert.equal(p.governor.step, 1, 'a longer one drops the resolution a step');
p.run(35, 60);
assert.equal(p.governor.step, 0, 'and it comes back once there is room');

p = plaza(0);
p.run(100, 29.9);
assert.deepEqual([p.governor.step, p.did.shed], [0, 0], 'a screen held to 30 is not a slow machine');

p = plaza(1);
p.governor.hold();
stutter(p, 45);
assert.ok(p.governor.step > 1 && p.did.shed === 0, 'holding X may drop the resolution, never the crowd');
p.governor.letGo();
assert.equal(p.governor.step, 1, 'letting go puts it back');
stutter(p, 19);
assert.deepEqual([p.governor.step, p.did.shed], [1, 0], 'and nothing is judged while they fly');

p = plaza(5, { ready: 9 });
p.run(41, 20);
assert.equal(p.did.shed, 2, 'a slow crowd thins every 20 seconds');
p.run(60, 60);
assert.equal(p.did.grown, 0, 'and never grows back that visit');

p = plaza(0, { ready: 2 });
p.run(60, 60);
assert.equal(p.did.grown, 2, 'a fast one grows while there are Miis ready');

p = plaza(5);
p.run(100, 20, false);
assert.equal(p.did.shed, 0, 'nothing counts behind another tab');

p = plaza(0);
p.governor.thrown();
stutter(p, 45);
assert.equal(p.governor.step, 0, 'nothing is judged while everyone flies');

p = plaza(5);
for (let i = 0; i < 40; i++) p.run(8, 20), p.governor.blurred();
assert.equal(p.did.shed, 0, 'a window left behind starts the count again');

p = plaza(5);
for (let i = 0; i < 400; i++) p.governor.crowd((now += 3100), 3100, true);
assert.equal(p.did.shed, 0, 'a pause is not a slow frame rate');
console.log('ok   the plaza keeps up on slow machines');
