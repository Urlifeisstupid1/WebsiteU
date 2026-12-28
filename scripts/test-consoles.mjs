// The console tools group consoles differently: checks that one picked in any of them opens as the same
// one in the others (src/lib/console-key.ts). Run with `pnpm test:consoles`.
import assert from 'node:assert/strict';
import { CARDS } from '../src/data/cards.ts';
import { CARE } from '../src/data/care.ts';
import { CHECKS } from '../src/data/checks.ts';
import { CONSOLES as FAULTS } from '../src/data/faults.ts';
import { CONSOLES as MODELS } from '../src/data/models.ts';
import { look, partsConsole } from '../src/data/parts.ts';
import { WIPE } from '../src/data/wipe.ts';
import { consoleKeys, findConsole } from '../src/lib/console-key.ts';

const tools = Object.entries({ checker: CHECKS, which: MODELS, cards: CARDS, wrong: FAULTS, care: CARE, wipe: WIPE }).map(([tool, list]) => [tool, list.map((c) => c.name)]);
for (const [tool, names] of tools) for (const name of names) assert.equal(names[findConsole(names, consoleKeys(name)[0])], name, `${tool}: ${name}`);

const lands = (name, tool) => {
  const names = tools.find(([t]) => t === tool)[1];
  return names[findConsole(names, consoleKeys(name)[0])];
};
for (const [name, tool, want] of [
  ['Series X and S', 'which', 'Xbox Series X and S'],
  ['Series S', 'care', 'Xbox One and Series X and S'],
  ['Xbox Series X and S', 'cards', 'Series X and S'],
  ['Xbox One and Series X and S', 'which', 'Xbox One'],
  ['DSi', 'care', 'DS and DSi'],
  ['DSi', 'which', 'DS family'],
  ['DSi or 3DS', 'wipe', 'DSi'],
  ['DS and DSi', 'wipe', 'DSi'],
  ['DS family', 'wipe', 'DSi'],
  ['New 3DS', 'checker', 'DSi or 3DS'],
  ['3DS and 2DS', 'cards', '3DS'],
  ['3DS family', 'care', '3DS and 2DS'],
  ...['SNES', 'Xbox', 'Game Boy', 'DS', 'PS2', 'Saturn'].map((n) => [n, 'wipe', 'Older consoles']),
  // Not a near miss instead.
  ['Xbox 360', 'wipe', 'Xbox 360'],
  ['Switch 2', 'which', undefined],
])
  assert.equal(lands(name, tool), want, `${name} in ${tool}`);

// Lost Parts lists the parts for a console sent to it, and isn't offered one it has none for.
for (const [key, want] of [['ps4', 'PlayStation 4'], ['ps1', 'PlayStation'], ['series-s', 'Xbox Series X and S'], ['snes', 'Super Nintendo'], ['new-3ds', 'New 3DS'], ['xbox', undefined], ['mega-drive', undefined], ['', undefined]])
  assert.equal(partsConsole(key), want, `${key} in parts`);
for (const key of new Set(tools.flatMap(([, names]) => names.flatMap(consoleKeys)))) {
  const name = partsConsole(key);
  if (name) assert.ok(look(name).show.every((p) => p.consoles.some((c) => c === name || c === 'PS one')) && look(name).show.length, `${key}: ${name}`);
}

// Typed by hand.
for (const key of ['PS4', 'ps4/']) assert.equal(['PS5', 'PS4'][findConsole(['PS5', 'PS4'], key)], 'PS4', key);

if (process.argv.includes('-v')) for (const name of new Set(tools.flatMap(([, n]) => n))) console.log(name, '|', tools.map(([t]) => `${t}: ${lands(name, t) ?? '-'}`).join(', '));
console.log('ok   the console picked is the same one in every tool');
