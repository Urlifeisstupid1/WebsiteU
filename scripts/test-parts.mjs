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
for (const typed of ['RVL-00', 'CUH-ZC', 'SCPH-105', 'PSP-N']) {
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
says('CFI-9', 'Starts with CFI, so');
says('CFI-ZZZ9', 'Starts with CFI-Z, so');
says('CUH-72', 'Starts with CUH, so');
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
has('ps one', 'SCPH-115', 'SCPH-10010');
has('gamecube', 'DOL-002', 'RVL-002');
has('xbox', '1914', 'RVL-002');
has('game boy advance sp', 'AGS-002', 'AGB-009');

// What is dropped or limited.
assert.ok(!look('CUH-ZWA1').exact);
const names = (number) => look(number).text;
for (const [number, limit] of [
  ['PSP-380', 'PSP-3000 only'], ['SCPH-70100', '70000 slim'], ['SCPH-10090', 'not for the slim'], ['SCPH-20401', '30000 and some 50000'],
  ['SCPH-10350', '30000 and some 50000'], ['PSP-S150', '2000 and 3000'], ['DOL-010', 'DOL-001'], ['SCPH-113', 'North American'],
  ['SCPH-115', 'UK'], ['HAC-002', 'no TV mode'], ['CUH-ZCT2', 'PS4 games only'], ['CUH-ZEY2', 'adaptor'],
]) assert.ok(names(number).includes(limit), `${number}: ${names(number)}`);

// The UK NES supply finds its own row, however its region is written.
for (const typed of ['NES-002E', 'nes 002 e', 'NES-002(GBR)', 'NES-002 GBR', 'NES-002 (EUR)']) is(typed, 'NES-002E');
is('NES-002', 'NES-002');
is('NES-002(USA)', 'NES-002');
is('NGN-01', 'NGN-01');
is('NGN-01(GBR)', 'NGN-01');
says('NGN-99', 'Starts with NGN,');

// A console's own number is not a part and lists none.
for (const typed of ['SCPH-1002', 'SCPH-102', 'SCPH-9002', 'SCPH-39003', 'SCPH-70003', 'CTR-001', 'WUP-101', 'CUH-1216A', 'CFI-1016A', 'CECH-2503', 'CECHA00', 'PSP-3003', 'PCH-2003', 'RVL-001', 'HAC-001', 'DOL-101', 'HAC-001(-01)']) {
  const found = look(typed);
  assert.ok(/console's own number/.test(found.text) && found.show.length === 0, `${typed}: ${found.text}`);
}

// A kind of part narrows by name, and "Model No." in front is ignored.
has('charger', 'WAP-002', 'RVL-003');
has('Power Supply', 'RVL-002', 'AGB-008');
has('controllers', 'CUH-ZCT1', 'NUS-004');
has('controller', 'RVL-003', 'WUP-011');
has('memory card', 'PCH-Z041', 'CECH-ZC2');
has('dock', 'HAC-007', 'HAC-002');
has('cable', 'RVL-009', 'RVL-002');
has('lead', 'CECH-ZUC1', 'RVL-002');
for (const typed of ['Model RVL-002', 'Model No. RVL-002', 'MODEL: RVL-002', 'model number rvl-002']) is(typed, 'RVL-002');

// A part's name, or a console and a kind.
has('wii remote', 'RVL-003', 'RVL-002');
has('Wii Remotes', 'RVL-036', 'CFI-ZMR1');
has('wii charger', 'RVL-002', 'WAP-002');
has('PS4 controller', 'CUH-ZCT1', 'CFI-ZCT1');
has('game boy advance sp charger', 'AGS-002', 'WAP-002');
has('nunchuk', 'RVL-004', 'RVL-003');
for (const typed of ['ps4 toaster', 'zz', 'wii 099']) assert.equal(look(typed).show?.length, 0, typed);

// Nicknames, and a maker is not a console.
for (const typed of ['series s', 'Xbox Series S', 'series x']) has(typed, '1914', 'RVL-002');
has('gameboy colour', 'CGB-003', 'AGB-005');
has('gameboy', 'DMG-04', 'WAP-002');
assert.equal(look('nintendo').show, null);
assert.match(look('xbox').text, /for those consoles/);
assert.match(look('wii').text, /for that console/);
console.log(`ok   lost parts (${PARTS.length} numbers)`);
