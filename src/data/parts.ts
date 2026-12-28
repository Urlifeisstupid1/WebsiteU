/**
 * Lost Parts (/parts/): what a loose charger, lead, controller or memory card is, from the number printed on it.
 * Every number was checked against Sony's support lists or Nintendo's pages, or else two of: nindb.net,
 * maru-chang.com, switchbrew.org, wiiubrew.org, Wikipedia, iFixit and parts listings.

 * `consoles` are the ones a part works with, not only the one it was sold for. Any limit is said in the name.
 *
 * No volts or amps here, on purpose: the page identifies, it never says a supply is safe with a console.
 */
export interface Part {
  number: string;
  name: string;
  consoles: string[];
}

const DS3 = ['DSi', 'DSi XL', '3DS', '3DS XL', '2DS', 'New 3DS', 'New 3DS XL', 'New 2DS XL'];
const SWITCH = ['Switch', 'Switch Lite', 'Switch OLED'];
const WIIS = ['Wii', 'Wii U'];
const PSP = ['PSP'];
const PADS = ['Xbox One', 'Xbox Series X and S'];
const PS12 = ['PlayStation', 'PS one', 'PlayStation 2'];
const GBA = ['Game Boy Advance', 'Game Boy Advance SP'];
const ALLGB = ['Game Boy', 'Game Boy Pocket', 'Game Boy Color', ...GBA];
const GCWII = ['GameCube', 'Wii'];
const VITA = ['PS Vita', 'PS Vita TV'];

type Row = [number: string, name: string, ...consoles: string[]];

const group = (name: string, rows: Row[]) => ({ name, parts: rows.map(([number, name, ...consoles]): Part => ({ number, name, consoles })) });

export const GROUPS = [
  group('Nintendo DS and 3DS', [
    ['WAP-002', 'Power supply (charger)', ...DS3],
    ['USG-002', 'Power supply (charger)', 'DS Lite'],
    ['NTR-002', 'Power supply (charger)', 'DS', 'Game Boy Advance SP'],
    ['CTR-009', 'Circle Pad Pro (second stick)', '3DS'],
    ['NTR-003', 'Battery', 'DS'],
    ['USG-003', 'Battery', 'DS Lite'],
    ['TWL-003', 'Battery', 'DSi'],
    ['UTL-003', 'Battery', 'DSi XL'],
    ['CTR-003', 'Battery (on Wii U, for the Pro Controller)', '3DS', '2DS', 'Wii U'],
    ['SPR-003', 'Battery', '3DS XL', 'New 3DS XL'],
    ['KTR-003', 'Battery', 'New 3DS'],
  ]),
  group('Game Boy', [
    ['MGB-005', 'Power supply', 'Game Boy Pocket', 'Game Boy Color'],
    ['AGS-002', 'Power supply (charger)', 'Game Boy Advance SP', 'DS'],
    ['OXY-002', 'Power supply (charger)', 'Game Boy micro'],
    ['AGB-009', 'Power supply (needs the AGB-008 adapter in the battery slot)', 'Game Boy Advance'],
    ['AGB-008', 'Adapter in the battery slot, for the AGB-009 power supply', 'Game Boy Advance'],
    ['DMG-04', 'Game Link Cable', 'Game Boy'],
    ['MGB-008', 'Game Link Cable (small plugs; Game Boy and Color games)', ...ALLGB.slice(1)],
    ['CGB-003', 'Game Link Cable (Game Boy and Color games)', ...ALLGB.slice(1)],
    ['AGB-005', 'Game Link Cable (Advance games)', ...GBA],
    ['AGB-015', 'Wireless Adapter', ...GBA],
    ['MGB-006', 'Game Boy Camera', ...ALLGB],
    ['MGB-007', 'Game Boy Printer', ...ALLGB],
  ]),
  group('NES and Super Nintendo', [
    ['NES-002', 'Power supply (North American; the UK one is NES-002E or marked GBR)', 'NES'],
    ['NES-002E', 'Power supply (UK and Europe)', 'NES', 'Super Nintendo'],
    ['SNS-002', 'Power supply (North American)', 'Super Nintendo'],
    ['NES-004', 'Controller', 'NES'],
    ['NES-005', 'Zapper light gun', 'NES'],
    ['NES-034', 'Four Score (four player adapter)', 'NES'],
    ['SNSP-005', 'Controller (UK and Europe)', 'Super Nintendo'],
    ['SNS-005', 'Controller (North American)', 'Super Nintendo'],
  ]),
  group('Nintendo 64', [
    ['NUS-002', 'Power supply', 'Nintendo 64'],
    ['NUS-005', 'Controller', 'Nintendo 64'],
    ['NUS-004', 'Controller Pak (save memory, in the controller)', 'Nintendo 64'],
    ['NUS-007', 'Expansion Pak (extra memory, in the console)', 'Nintendo 64'],
    ['NUS-008', 'Jumper Pak (fills the Expansion Pak slot)', 'Nintendo 64'],
    ['NUS-013', 'Rumble Pak', 'Nintendo 64'],
    ['NUS-019', 'Transfer Pak (reads Game Boy games)', 'Nintendo 64'],
  ]),
  group('GameCube', [
    ['DOL-002', 'Power supply', 'GameCube'],
    ['DOL-003', 'Controller (on a Wii, only models with GameCube sockets)', ...GCWII],
    ['DOL-004', 'WaveBird wireless controller (on a Wii, only models with GameCube sockets)', ...GCWII],
    ['DOL-005', 'WaveBird receiver (on a Wii, only models with GameCube sockets)', ...GCWII],
    ['DOL-008', 'Memory Card 59 (on a Wii, only models with GameCube sockets)', ...GCWII],
    ['DOL-014', 'Memory Card 251 (on a Wii, only models with GameCube sockets)', ...GCWII],
    ['DOL-020', 'Memory Card 1019 (on a Wii, only models with GameCube sockets)', ...GCWII],
    ['DOL-010', 'Component video lead (only for a DOL-001 console, with the digital port)', 'GameCube'],
    ['DOL-013', 'RGB SCART lead', 'GameCube'],
    ['DOL-011', 'Lead from a Game Boy Advance to a GameCube or Wii (on a Wii, only models with GameCube sockets)', ...GCWII, ...GBA],
    ['DOL-017', 'Game Boy Player', 'GameCube'],
    ['DOL-015', 'Broadband Adapter', 'GameCube'],
    ['DOL-021', 'DK Bongos (on a Wii, only models with GameCube sockets)', ...GCWII],
  ]),
  group('Wii', [
    ['RVL-002', 'Power supply', 'Wii'],
    ['RVL-003', 'Wii Remote', ...WIIS],
    ['RVL-036', 'Wii Remote Plus', ...WIIS],
    ['RVL-004', 'Nunchuk', ...WIIS],
    ['RVL-005', 'Classic Controller', ...WIIS],
    ['RVL-026', 'Wii MotionPlus adapter', ...WIIS],
    ['RVL-014', 'Sensor Bar', ...WIIS],
    ['RVL-021', 'Balance Board', ...WIIS],
    ['RVL-023', 'Wii Zapper', 'Wii'],
    ['RVL-009', 'AV lead (red, white and yellow)', ...WIIS],
    ['RVL-011', 'Component video lead', ...WIIS],
    ['RVL-013', 'RGB SCART lead (UK and European Wii)', 'Wii'],
    ['RVL-015', 'LAN adapter (wired internet, by USB)', ...WIIS],
  ]),
  group('Wii U', [
    ['WUP-002', 'Power supply for the console', 'Wii U'],
    ['WUP-011', 'Power supply for the GamePad', 'Wii U'],
    ['WUP-010', 'GamePad', 'Wii U'],
    ['WUP-005', 'Pro Controller', 'Wii U'],
    ['WUP-014', 'GamePad charging cradle', 'Wii U'],
    ['WUP-016', 'GamePad stand', 'Wii U'],
    ['WUP-012', 'GamePad battery', 'Wii U'],
    ['WUP-013', 'GamePad battery (the bigger one)', 'Wii U'],
    ['WUP-028', 'GameCube controller adapter (on Wii U, only for some games)', 'Wii U', 'Switch', 'Switch OLED'],
  ]),
  group('Switch', [
    ['HAC-002', 'Power supply (on Switch 2 it only charges, no TV mode)', ...SWITCH, 'Switch 2'],
    ['HAC-007', 'Dock', 'Switch', 'Switch OLED'],
    ['HEG-007', 'Dock with a LAN port (came with the OLED)', 'Switch OLED', 'Switch'],
    ['HAC-015', 'Left Joy-Con (wireless only on Switch 2)', 'Switch', 'Switch OLED', 'Switch 2'],
    ['HAC-016', 'Right Joy-Con (wireless only on Switch 2)', 'Switch', 'Switch OLED', 'Switch 2'],
    ['HAC-013', 'Pro Controller (wireless only on Switch 2)', ...SWITCH, 'Switch 2'],
    ['HAC-012', 'Joy-Con charging grip', 'Switch', 'Switch OLED'],
    ['HAC-006', 'Joy-Con battery', 'Switch'],
  ]),
  group('Switch 2', [
    ['NGN-01', 'Power supply', 'Switch 2'],
    ['BEE-005', 'Dock', 'Switch 2'],
    ['BEE-012', 'Left Joy-Con 2', 'Switch 2'],
    ['BEE-014', 'Right Joy-Con 2', 'Switch 2'],
    ['BEE-008', 'Pro Controller', 'Switch 2'],
    ['BEE-010', 'Joy-Con 2 charging grip', 'Switch 2'],
  ]),
  group('PlayStation and PS one', [
    ['SCPH-113', 'Power supply (North American)', 'PS one'],
    ['SCPH-115', 'Power supply (UK)', 'PS one'],
    ['SCPH-1080', 'Controller (no sticks)', ...PS12],
    ['SCPH-1200', 'DualShock controller', ...PS12],
    ['SCPH-110', 'DualShock controller', ...PS12],
    ['SCPH-1020', 'Memory card (on PlayStation 2, for PlayStation games only)', ...PS12],
    ['SCPH-1070', 'Multitap (on PlayStation 2, for PlayStation games only)', ...PS12],
    ['SCPH-1050', 'RGB lead', ...PS12, 'PlayStation 3'],
  ]),
  group('PlayStation 2', [
    ['SCPH-70100', 'Power supply (70000 slim models only)', 'PlayStation 2'],
    ['SCPH-10010', 'DualShock 2 controller', 'PlayStation 2'],
    ['SCPH-10020', 'Memory card (8 MB)', 'PlayStation 2'],
    ['SCPH-10090', 'Multitap (not for the slim console)', 'PlayStation 2'],
    ['SCPH-10350', 'Network Adaptor (30000 and some 50000 models only)', 'PlayStation 2'],
    ['SCPH-20401', 'Hard disk drive (30000 and some 50000 models only)', 'PlayStation 2'],
    ['SCPH-10500', 'AV lead (red, white and yellow)', 'PlayStation 2', 'PlayStation 3'],
    ['SCPH-10142', 'SCART lead', 'PlayStation 2'],
    ['SCPH-10490', 'Component video lead', 'PlayStation 2', 'PlayStation 3'],
  ]),
  group('PlayStation 3', [
    ['CECH-ZC2', 'DualShock 3 controller', 'PlayStation 3', 'PS Vita TV'],
    ['CECH-ZC1', 'Sixaxis controller', 'PlayStation 3', 'PS Vita TV'],
    ['CECH-ZDC1', 'DualShock 3 charging stand', 'PlayStation 3'],
    ['CECH-ZCM1', 'Move motion controller (on PlayStation 5, PS VR games only)', 'PlayStation 3', 'PlayStation 4', 'PlayStation 5'],
    ['CECH-ZM1', 'Memory card adaptor (for old save cards)', 'PlayStation 3'],
    ['CECH-ZUC1', 'USB cable', 'PlayStation 3', 'PSP', 'PSP Go', 'PS Vita TV'],
  ]),
  group('PSP and PS Vita', [
    ['PSP-100', 'Power supply (not for the PSP Go)', ...PSP],
    ['PSP-380', 'Power supply (PSP-3000 only)', ...PSP],
    ['PSP-N100', 'Power supply', 'PSP Go'],
    ['PCH-ZAC1', 'Power supply', ...VITA],
    ['PSP-110', 'Battery for the PSP-1000', ...PSP],
    ['PSP-S110', 'Battery for the PSP-2000 and 3000', ...PSP],
    ['PSP-S150', 'AV lead (PSP-2000 and 3000 only)', ...PSP],
    ['PCH-Z041', 'Memory card (4 GB)', ...VITA],
    ['PCH-Z081', 'Memory card (8 GB)', ...VITA],
    ['PCH-Z161', 'Memory card (16 GB)', ...VITA],
    ['PCH-Z321', 'Memory card (32 GB)', ...VITA],
    ['PCH-Z641', 'Memory card (64 GB)', ...VITA],
  ]),
  group('PlayStation 4', [
    ['CUH-ZCT1', 'DualShock 4 controller (first version; on PlayStation 5, PS4 games only)', 'PlayStation 4', 'PlayStation 5'],
    ['CUH-ZCT2', 'DualShock 4 controller (second version; on PlayStation 5, PS4 games only)', 'PlayStation 4', 'PlayStation 5'],
    ['CUH-ZDC1', 'DualShock 4 charging station', 'PlayStation 4'],
    ['CUH-ZEY1', 'PlayStation Camera (on PlayStation 5, only for PS VR, with an adaptor)', 'PlayStation 4', 'PlayStation 5'],
    ['CUH-ZEY2', 'PlayStation Camera, newer and round (on PlayStation 5, only for PS VR, with an adaptor)', 'PlayStation 4', 'PlayStation 5'],
  ]),
  group('PlayStation 5', [
    ['CFI-ZCT1', 'DualSense controller', 'PlayStation 5'],
    ['CFI-ZCP1', 'DualSense Edge controller', 'PlayStation 5'],
    ['CFI-ZDS1', 'DualSense charging station', 'PlayStation 5'],
    ['CFI-ZWH1', 'Pulse 3D wireless headset', 'PlayStation 5', 'PlayStation 4'],
    ['CFI-ZMR1', 'Media Remote', 'PlayStation 5'],
    ['CFI-ZEY1', 'HD Camera', 'PlayStation 5'],
  ]),
  group('Xbox', [
    ['1414', 'Kinect sensor', 'Xbox 360'],
    ['1520', 'Kinect sensor (One S and X need the 1637 adaptor)', 'Xbox One'],
    ['1637', 'Kinect adaptor (for One S and One X)', 'Xbox One'],
    ['1537', 'Controller (the first version)', ...PADS],
    ['1697', 'Controller (with headphone socket)', ...PADS],
    ['1708', 'Controller (with Bluetooth)', ...PADS],
    ['1914', 'Controller (with Share button)', 'Xbox Series X and S', 'Xbox One'],
    ['1698', 'Elite controller', ...PADS],
    ['1797', 'Elite Series 2 controller', 'Xbox One', 'Xbox Series X and S'],
  ]),
];

export const PARTS = GROUPS.flatMap((g) => g.parts);

/** What a maker's prefix says when the whole number isn't listed. Microsoft's four digits have none. */
export const PREFIXES: [prefix: string, what: string][] = [
  ['DMG', 'something for the Game Boy'],
  ['MGB', 'something for the Game Boy Pocket or Light'],
  ['CGB', 'something for the Game Boy Color'],
  ['AGB', 'something for the Game Boy Advance'],
  ['AGS', 'something for the Game Boy Advance SP'],
  ['OXY', 'something for the Game Boy micro'],
  ['NTR', 'something for the DS'],
  ['USG', 'something for the DS Lite'],
  ['TWL', 'something for the DSi'],
  ['UTL', 'something for the DSi XL'],
  ['CTR', 'something for the 3DS'],
  ['SPR', 'something for the 3DS XL'],
  ['FTR', 'something for the 2DS'],
  ['KTR', 'something for the New 3DS'],
  ['RED', 'something for the New 3DS XL'],
  ['JAN', 'something for the New 2DS XL'],
  ['NES', 'something for the NES'],
  ['HVC', 'something for the Famicom'],
  ['SHVC', 'something for the Super Famicom'],
  ['SNS', 'something for the Super Nintendo'],
  ['SNSP', 'something for the UK and European Super Nintendo'],
  ['NUS', 'something for the Nintendo 64'],
  ['DOL', 'something for the GameCube'],
  ['RVL', 'something for the Wii'],
  ['WUP', 'something for the Wii U'],
  ['HAC', 'something for the Switch'],
  ['HDH', 'something for the Switch Lite'],
  ['HEG', 'something for the Switch OLED'],
  ['BEE', 'something for the Switch 2'],
  ['NGN', 'something for the Switch 2'],
  ['SCPH', 'something Sony made for a PlayStation console'],
  ['CECH', 'something for the PlayStation 3'],
  ['CUH', 'a PlayStation 4 or one of its accessories'],
  ['CUH-Z', 'an accessory for the PlayStation 4'],
  ['CFI', 'a PlayStation 5 or one of its accessories'],
  ['CFI-Z', 'an accessory for the PlayStation 5'],
  ['PSP', 'something for the PSP'],
  ['PCH', 'something for the PS Vita'],
];

/** Other ways people type a console's name. */
const NICKNAMES: Record<string, string> = {
  ps1: 'playstation',
  psx: 'playstation',
  ps2: 'playstation2',
  ps3: 'playstation3',
  ps4: 'playstation4',
  ps5: 'playstation5',
  vita: 'psvita',
  n64: 'nintendo64',
  snes: 'supernintendo',
  gc: 'gamecube',
  gba: 'gameboyadvance',
  gbasp: 'gameboyadvancesp',
  gbc: 'gameboycolor',
  gameboycolour: 'gameboycolor',
  gbp: 'gameboypocket',
  gbm: 'gameboymicro',
  gameboyadvancedsp: 'gameboyadvancesp',
  gameboyadvanced: 'gameboyadvance',
  seriess: 'xboxseriesxands',
  seriesx: 'xboxseriesxands',
  xboxseriess: 'xboxseriesxands',
  xboxseriesx: 'xboxseriesxands',
  xboxseries: 'xboxseriesxands',
};

const plain = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
/** A number without its spaces, dashes or a region in brackets. */
const clean = (number: string) => number.toUpperCase().replace(/\([A-Z ]*\)/g, '').replace(/[^A-Z0-9]/g, '');
/** O and 0, I and 1 look alike. One for one, so positions still line up with `clean`. */
const fold = (number: string) => number.replace(/O/g, '0').replace(/I/g, '1');
const keys = PARTS.map((part) => ({ part, key: fold(clean(part.number)) }));
const prefixes = PREFIXES.map(([prefix, what]) => ({ prefix, what, key: fold(clean(prefix)) })).sort((a, b) => b.key.length - a.key.length);

/** Words for a kind of part, and the names they mean. Brackets in a name don't count. */
const CONTROLLER = /(controller|^wii remote( plus)?|^nunchuk|joy-con( 2)?|^gamepad)$/i;
const POWER = /^power supply/i;
const LEAD = /\b(lead|cable)\b/i;
const KINDS: Record<string, RegExp> = {
  charger: POWER,
  powersupply: POWER,
  psu: POWER,
  controller: CONTROLLER,
  memorycard: /memory card(?! adaptor)/i,
  dock: /\bdock\b/i,
  cable: LEAD,
  lead: LEAD,
};

/** Consoles' own numbers, which aren't parts: /which/ tells those apart. Written folded, like the keys. */
const CONSOLE_NUMBER = new RegExp(
  `^(${[
    // PS one and PlayStation, then PlayStation 2.
    'SCPH(10[0-3]|(10|30|35|50|55|70|75|90)0[0-3]|5552|5903|1[058]000|[3579]\\d0\\d\\d)[A-Z]{0,3}',
    fold('CECH') + '([A-Y]\\d\\d|\\d{4})[A-Z]?',
    'CUH\\d{4}[A-Z]?',
    fold('CFI') + '\\d{4}[A-Z]?(\\d\\d)?',
    'PCH\\d{4}',
    'VTE\\d{4}',
    fold('PSP') + '[NE]?' + '[123]00\\d',
    `(${'CTR SPR KTR RED FTR JAN NTR USG TWL UTL AGB AGS OXY MGB CGB RVL WUP HAC HDH HEG BEE DOL NUS NES SNS SNSP'.split(' ').map(fold).join('|')})(001|101|201)A?(0\\d)?`,
    `(${fold('DMG')}|HVC|SHVC)(01|001|101)`,
  ].join('|')})$`,
);

const listed = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);
const count = (n: number) => (n === 1 ? '1 part' : `${n} parts`);

export const UNKNOWN =
  "I don't know that one. Check it against the part: the number is usually on a label or moulded into the plastic, underneath, on the back or on the plug.";

const CONSOLES = [...new Set(PARTS.flatMap((p) => p.consoles))];

/** The console another tool sent (console-key.ts), as the parts call it, if there are any for it. */
export const partsConsole = (key: string) => CONSOLES.find((c) => plain(c) === (NICKNAMES[plain(key)] ?? plain(key)));

/** The consoles a name means: that one, or else all that start that way. */
function consolesIn(text: string) {
  const name = NICKNAMES[plain(text)] ?? plain(text);
  // PS1 means the PS one too.
  const exact = CONSOLES.filter((c) => plain(c) === name || (name === 'playstation' && plain(c) === 'psone'));
  return { name, meant: exact.length ? exact : CONSOLES.filter((c) => plain(c).startsWith(name)) };
}

/** A part by its name ("wii remote"), or a console then a kind or name ("ps4 controller"). */
function named(text: string): Part[] {
  const called = (words: string) => {
    const word = plain(words).replace(/s$/, '');
    // Two letters would be found inside too many names.
    return PARTS.filter((p) => {
      const name = p.name.replace(/ \(.*\)/, '');
      return KINDS[word] ? KINDS[word].test(name) : word.length > 2 && plain(name).includes(word);
    });
  };
  const words = text.trim().split(/\s+/);
  for (let i = words.length - 1; i > 0; i--) {
    const { meant } = consolesIn(words.slice(0, i).join(' '));
    const parts = called(words.slice(i).join(' ')).filter((p) => p.consoles.some((c) => meant.includes(c)));
    if (parts.length) return parts;
  }
  return called(text);
}

/** The words to say about what's typed, and which parts to leave in the list (null: all of them). */
export function look(typed: string): { text: string; show: Part[] | null; exact?: boolean } {
  const text = typed
    .replace(/^\s*model(\s*(number|no)\b)?[\s.:#]*/i, '')
    // The UK NES supply can be marked NES-002 (GBR), and a region tail is otherwise ignored.
    .replace(/(NES[- ]?[0O]{2}2)[- ]*\(?\s*(GBR|UKV|EUR|EU)\b\s*\)?/i, '$1E');
  const raw = clean(text);
  const key = fold(raw);
  if (key.length < 2) return { text: '', show: null };

  // The whole number, then the same with a few letters after it (a region or a colour: WAP-002UKV, SCPH-1200W).
  const hit = keys.find((k) => k.key === key) ?? [...keys].sort((a, b) => b.key.length - a.key.length).find((k) => key.startsWith(k.key) && /^(?!O)[A-Z]{1,4}$/.test(raw.slice(k.key.length)));
  if (hit) return { text: `${hit.part.number}: ${hit.part.name}. For ${listed(hit.part.consoles)}.`, show: [], exact: true };

  const word = plain(text).replace(/s$/, '');
  if (KINDS[word]) {
    const kind = PARTS.filter((p) => KINDS[word].test(p.name.replace(/ \(.*\)/, '')));
    return { text: `${count(kind.length)} of that kind.`, show: kind };
  }

  if (word === 'nintendo' || word === 'sony') return { text: "That's a maker with lots of consoles. Type a console's name or the number.", show: null };

  const { name, meant } = consolesIn(text);
  if (meant.length) {
    const sorts = PARTS.filter((p) => p.consoles.some((c) => meant.includes(c)));
    const one = meant.length === 1 || name === 'playstation';
    return { text: `${count(sorts.length)} for ${one ? 'that console' : 'those consoles'}.`, show: sorts };
  }

  if (CONSOLE_NUMBER.test(key)) return { text: "That looks like a console's own number, not a part's.", show: [] };

  const starts = keys.filter((k) => k.key.startsWith(key)).map((k) => k.part);
  if (starts.length) return { text: `${starts.length === 1 ? '1 number starts' : `${starts.length} numbers start`} like that. Keep typing.`, show: starts };

  const maker = prefixes.find((p) => key.startsWith(p.key) && /\d/.test(key.slice(p.key.length)));
  if (maker) return { text: `Starts with ${maker.prefix}, so it is ${maker.what}. The full number isn't in my list.`, show: [] };

  const parts = /\d{3}/.test(text) ? [] : named(text);
  if (parts.length) return { text: `${count(parts.length)} by that name.`, show: parts };

  return { text: UNKNOWN, show: [] };
}
