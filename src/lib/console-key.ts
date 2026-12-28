const OLDER = ['ps1', 'ps2', 'gamecube', 'nintendo-64', 'snes', 'nes', 'game-boy', 'game-boy-advance', 'ds', 'ds-lite', 'mega-drive', 'game-gear', 'dreamcast', 'saturn', 'xbox'];

// The consoles a name covers, as the console tools' addresses call them (/wipe/#ps4), because the
// tools group them differently: "Xbox One and Series X and S" is xbox-one, series-x and series-s.
// The first is the one its own address uses.
export function consoleKeys(name: string) {
  // Clean Slate has one card for every console with no account to sign out of.
  if (name === 'Older consoles') return ['older-consoles', ...OLDER];
  // DSi first: it has the most to lose, so it's the one Clean Slate should open on.
  const keys = name
    .replace(/^DS (family|and DSi)$/, 'DSi and DS')
    .replace(' family', '')
    .replace(/^Xbox (?=Series)/, '')
    .replace(/Series( X and S)?$/, 'Series X and Series S')
    .split(/ and | or /)
    .map((n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
  // Only Right Card tells a New 3DS from the rest.
  return keys.includes('3ds') ? [...keys, 'new-3ds'] : keys;
}

/** Which of `names` the console `key` is, or else is part of: its index, or -1. */
export function findConsole(names: string[], key: string) {
  const all = names.map(consoleKeys);
  // As typed by hand, too: #PS4, #ps4/.
  key = key.toLowerCase().replace(/\/$/, '');
  const own = all.findIndex(([first]) => first === key);
  return own < 0 ? all.findIndex((keys) => keys.includes(key)) : own;
}
