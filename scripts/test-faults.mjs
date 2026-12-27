// Checks What's Wrong? (src/data/faults.ts): `pnpm test:faults`. Needs no build.
import assert from 'node:assert/strict';
import { CONSOLES, FAULTS, UNKNOWN, fold, look } from '../src/data/faults.ts';

const unique = (list, what) => assert.equal(new Set(list).size, list.length, `${what} repeats: ${list.filter((x, i) => list.indexOf(x) !== i)}`);
unique(CONSOLES.map((c) => c.id), 'console');
for (const c of CONSOLES) {
  unique(c.faults.map((f) => f.id), `${c.name} id`);
  unique(c.faults.map((f) => f.sign), `${c.name} sign`);
  unique(c.faults.flatMap((f) => f.codes.map(fold)), `${c.name} code`);
}
for (const { console: c, fault: f } of FAULTS) {
  const at = `${c.id}/${f.id}`;
  assert.ok(f.sign && f.means && f.fix, `${at} is missing something`);
  assert.ok(f.try.length >= 1 && f.try.length <= 3 && f.try.every(Boolean), `${at}: one to three things to try`);
  // Heat is never the advice, only warned against.
  assert.ok(!/towel|heat gun|oven|reflow/i.test(f.try.join(' ')), `${at}: no heat`);
  // Every code answers to itself, and to its entry.
  for (const code of f.codes) assert.ok(look(code).found.some((x) => x.fault === f), `${at}: ${code}`);
}

const is = (typed, at) => assert.deepEqual(look(typed).found.map((x) => `${x.console.id}/${x.fault.id}`), [at], typed);
for (const typed of ['CE-34878-0', 'ce 34878 0', 'CE348780', '34878-0', 'Error code CE-34878-0']) is(typed, 'ps4/34878');
for (const typed of ['E74', 'e 74', 'E-74', '1022']) is(typed, 'x360/e74');
is('0102', 'x360/0102');
is('o1o2', 'x360/0102');
is('160-0103', 'wiiu/0103');
is('1600103', 'wiiu/0103');
is('2110-1100', 'switch/2110');
is('21101100', 'switch/2110');
is('e102', 'xone/e1xx');
assert.deepEqual(look('2016-0247').found.map((x) => x.console.id), ['switch', 'switch2']);
// The original Xbox's two digit codes are chips only: too short to type.
for (const f of CONSOLES.find((c) => c.id === 'xbox').faults) assert.deepEqual(f.codes, [], f.id);
assert.deepEqual(look('13'), { text: '', found: null });

// Part of a code lists what starts that way; too little says nothing; nonsense says so.
assert.ok(look('2016').found.length === 3 && /like that/.test(look('2016').text));
assert.deepEqual(look('E7'), { text: '', found: null });
assert.deepEqual(look(' - '), { text: '', found: null });
for (const typed of ['E999', 'CE-00000-0', 'banana']) assert.equal(look(typed).text, UNKNOWN, typed);
console.log(`ok   what's wrong (${FAULTS.length} entries: ${CONSOLES.map((c) => `${c.name} ${c.faults.length}`).join(', ')})`);
