// Checks Which Model Is It? (src/data/models.ts, src/lib/switch-serial.ts): `pnpm test:models`. Needs no build.
import assert from 'node:assert/strict';
import { CONSOLES, SERIALS, narrow } from '../src/data/models.ts';
import { switchSerial } from '../src/lib/switch-serial.ts';

const ids = (list) => list.map((m) => m.id);
const unique = (list, what) => assert.equal(new Set(list).size, list.length, `${what} repeats: ${list}`);
unique(ids(CONSOLES), 'console id');

for (const c of CONSOLES) {
  unique(ids(c.models), `${c.id} model id`);
  unique(ids(c.questions), `${c.id} question id`);
  assert.ok(!ids(c.questions).includes('console'), `${c.id}: "console" is taken in the address`);
  for (const q of c.questions) {
    unique(ids(q.answers), `${c.id} ${q.id} answer id`);
    for (const a of q.answers) {
      assert.ok(a.id && a.models.length, `${c.id} ${q.id}: an empty answer`);
      for (const m of a.models) assert.ok(ids(c.models).includes(m), `${c.id} ${q.id}: no model ${m}`);
    }
    // Every real model has a true answer to every question, so honest answers never leave nothing
    // (narrowing is an "and" of the answers, so this covers every combination of them).
    for (const m of c.models) assert.ok(q.answers.some((a) => a.models.includes(m.id)), `${c.id} ${q.id}: ${m.id} has no answer`);
  }
  // Every model can be reached alone: of the answer sets that fit it, one leaves only it.
  for (const m of c.models) {
    let sets = [{}];
    for (const q of c.questions) sets = sets.flatMap((s) => q.answers.filter((a) => a.models.includes(m.id)).map((a) => ({ ...s, [q.id]: a.id })));
    for (const s of sets) assert.ok(ids(narrow(c, s)).includes(m.id), `${c.id}: ${m.id} lost by ${JSON.stringify(s)}`);
    // All but the Zephyr: some early Falcons have the same label, so it can only come down to those two.
    if (m.id !== 'zephyr') assert.ok(sets.some((s) => narrow(c, s).length === 1), `${c.id}: ${m.id} is never alone`);
  }
}

const left = (console, picks) => ids(narrow(CONSOLES.find((c) => c.id === console), picks));
assert.deepEqual(left('x360', { shape: 'big', hdmi: 'yes', amps: '14' }), ['falcon']);
assert.deepEqual(left('x360', { hdmi: 'yes', amps: '12' }), ['jasper']);
assert.deepEqual(left('x360', { hdmi: 'no', amps: '16' }), ['xenon']);
assert.deepEqual(left('x360', { hdmi: 'yes', amps: '16' }), ['zephyr', 'falcon'], 'some early Falcons read 16.5 A too');
assert.deepEqual(left('x360', { shape: 's', amps: '9' }), ['corona']);
assert.deepEqual(left('ps3', { usb: '4', shape: 'fat', number: 'c' }), ['cechc']);
assert.deepEqual(left('ps2', { size: 'slim', power: 'mains' }), ['slim9']);
assert.deepEqual(left('x360', { hdmi: 'no', shape: 's' }), [], 'contradictions leave nothing, which the page explains');
assert.equal(left('x360', { hdmi: 'purple', nonsense: 'x' }).length, 8, 'unknown answers are ignored');

for (const r of SERIALS) if (r.unsure) assert.ok(r.unsure.startsWith(r.prefix) && r.patched.startsWith(r.prefix) && r.unsure < r.patched, r.prefix);
const says = (serial, start) => assert.ok(switchSerial(serial).startsWith(start), `${serial}: ${switchSerial(serial)}`);
says('XAW10000000001', 'Likely an early');
says('xaw1 006499999 9', 'Likely an early');
says('XAW10065000000', 'Unsure: this is in the band');
says('XAW10120000000', 'Likely patched');
says('XAJ40050000000', 'Unsure: this is in the band');
says('XAK10000000000', 'Unsure. Some');
says('XKW10000000000', 'This is a later kind');
says('XAE10000000000', "The published lists don't");
says('XAW1', 'Keep typing');
says('hello', 'Keep typing');
says('XAW1007000000O', "That doesn't look right");
says('XAW100700000001', "That doesn't look right");
assert.equal(switchSerial('  '), '');
console.log('ok   which model');
