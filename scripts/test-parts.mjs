// Checks Lost Parts (src/data/parts.ts): `pnpm test:parts`. Needs no build.
import assert from 'node:assert/strict';
import { PARTS, PREFIXES, UNKNOWN, look } from '../src/data/parts.ts';

const unique = (list, what) => assert.equal(new Set(list).size, list.length, `${what} repeats: ${list.filter((x, i) => list.indexOf(x) !== i)}`);
const folded = (s) => s.replace(/-/g, '').replace(/O/g, '0').replace(/I/g, '1');
unique(PARTS.map((p) => folded(p.number)), 'number');
unique(PREFIXES.map(([p]) => p), 'prefix');

// Every console is spelt one way: no two spellings differ only in case, spaces or signs.
const consoles = [...new Set(PARTS.flatMap((p) => p.consoles))];
unique(consoles.map((c) => c.toLowerCase().replace(/[^a-z0-9]/g, '')), 'console spelling');
for (const p of PARTS) {
  assert.ok(p.name && p.consoles.length, `${p.number} is missing something`);
  unique(p.consoles, `${p.number} console`);
  assert.ok(!/\d ?(V|mA|A)\b/.test(p.name), `${p.number}: no volts or amps`);
  // Every number answers to itself.
  assert.ok(look(p.number).text.startsWith(`${p.number}: `), `${p.number}: ${look(p.number).text}`);
}

const is = (typed, number) => assert.ok(look(typed).exact && look(typed).text.startsWith(`${number}: `), `${typed}: ${look(typed).text}`);
is('rvl-002', 'RVL-002');
is('RVL 002', 'RVL-002');
is('wap002', 'WAP-002');
is('WAP-002(UKV)', 'WAP-002');
is('WAP-002 (EUR)', 'WAP-002');
is('WAP-002 GBR', 'WAP-002');
is('D0L-OO3', 'DOL-003');
is('cf1-zct1w', 'CFI-ZCT1');
is('SCPH-1200W', 'SCPH-1200');
is('CECHZC2J', 'CECH-ZC2');
is('1708', '1708');
assert.match(look('WAP-002').text, /DSi, DSi XL, 3DS, /);

// Part of a number lists what starts that way and claims nothing.
for (const typed of ['RVL-00', 'CUH-ZC', 'SCPH-100', 'PSP-N']) {
  const found = look(typed);
  assert.ok(!found.exact && found.show.length && /like that/.test(found.text), `${typed}: ${found.text}`);
}
// A longer number must not pass as a shorter one.
assert.ok(!look('SCPH-1100').exact);
assert.ok(!look('SCPH-11OO').exact);
assert.ok(!look('RVL-005(-02)').exact);

const says = (typed, start) => assert.ok(look(typed).text.startsWith(start), `${typed}: ${look(typed).text}`);
says('RVL-099', 'Starts with RVL, so it is something for the Wii.');
says('rvl 099', 'Starts with RVL,');
says('SNSP-099', 'Starts with SNSP,');
says('SNS-099', 'Starts with SNS,');
says('CFI-1216A', 'Starts with CFI, so');
says('CFI-ZZZ9', 'Starts with CFI-Z, so');
says('CUH-7216B', 'Starts with CUH, so');
assert.equal(look('XYZ-123').text, UNKNOWN);
assert.equal(look('9999').text, UNKNOWN);
assert.deepEqual(look('').show, null);
assert.deepEqual(look('r').show, null);

// A console's name lists its parts.
const has = (typed, number, not) => {
  const numbers = look(typed).show.map((p) => p.number);
  assert.ok(numbers.includes(number) && !numbers.includes(not), `${typed}: ${numbers}`);
};
has('wii', 'RVL-002', 'WUP-002');
has('Wii U', 'WUP-002', 'RVL-002');
has('3ds', 'WAP-002', 'USG-002');
has('ps2', 'SCPH-10020', 'CECH-ZC2');
has('ps1', 'SCPH-113', 'SCPH-10010');
has('gamecube', 'DOL-002', 'RVL-002');
has('xbox', '1914', 'RVL-002');
has('game boy advance sp', 'AGS-002', 'AGB-005');
console.log(`ok   lost parts (${PARTS.length} numbers)`);
