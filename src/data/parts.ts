/**
 * Lost Parts (/parts/): what a loose charger, lead, controller or memory card is, from the number printed on it.
 * Every number was checked against Sony's support lists or Nintendo's pages, or else two of: nindb.net,
 * maru-chang.com, switchbrew.org, wiiubrew.org, Wikipedia, iFixit and parts listings.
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
const GB = ['Game Boy Pocket', 'Game Boy Color', 'Game Boy Light'];
const PSP = ['PSP'];
const VITA = ['PS Vita', 'PS Vita TV'];

type Row = [number: string, name: string, ...consoles: string[]];

const group = (name: string, rows: Row[]) => ({ name, parts: rows.map(([number, name, ...consoles]): Part => ({ number, name, consoles })) });

export const GROUPS = [
  group('Nintendo DS and 3DS', [
    ['WAP-002', 'Power supply (charger)', ...DS3],
    ['USG-002', 'Power supply (charger)', 'DS Lite'],
    ['NTR-002', 'Power supply (charger)', 'DS', 'Game Boy Advance SP'],
    ['CTR-009', 'Circle Pad Pro (second stick)', '3DS'],
  ]),
  group('Game Boy', [
    ['MGB-005', 'Power supply', ...GB],
    ['AGS-002', 'Power supply (charger)', 'Game Boy Advance SP'],
    ['OXY-002', 'Power supply (charger)', 'Game Boy micro'],
    ['AGB-009', 'Power supply (needs the AGB-008 adapter in the battery slot)', 'Game Boy Advance'],
    ['AGB-008', 'Adapter in the battery slot, for the AGB-009 power supply', 'Game Boy Advance'],
    ['DMG-04', 'Game Link Cable', 'Game Boy'],
    ['MGB-008', 'Game Link Cable (small plugs)', 'Game Boy Pocket'],
    ['CGB-003', 'Game Link Cable', 'Game Boy Color'],
    ['AGB-005', 'Game Link Cable', 'Game Boy Advance'],
    ['AGB-015', 'Wireless Adapter', 'Game Boy Advance'],
    ['MGB-006', 'Game Boy Camera', 'Game Boy'],
    ['MGB-007', 'Game Boy Printer', 'Game Boy'],
  ]),
  group('NES and Super Nintendo', [
    ['NES-002', 'Power supply', 'NES'],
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
    ['DOL-003', 'Controller', 'GameCube'],
    ['DOL-004', 'WaveBird wireless controller', 'GameCube'],
    ['DOL-005', 'WaveBird receiver', 'GameCube'],
    ['DOL-008', 'Memory Card 59', 'GameCube'],
    ['DOL-014', 'Memory Card 251', 'GameCube'],
    ['DOL-020', 'Memory Card 1019', 'GameCube'],
    ['DOL-010', 'Component video lead', 'GameCube'],
    ['DOL-013', 'RGB SCART lead', 'GameCube'],
    ['DOL-011', 'Lead from a Game Boy Advance to a GameCube', 'GameCube', 'Game Boy Advance'],
    ['DOL-017', 'Game Boy Player', 'GameCube'],
    ['DOL-015', 'Broadband Adapter', 'GameCube'],
    ['DOL-021', 'DK Bongos', 'GameCube'],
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
    ['RVL-009', 'AV lead (red, white and yellow)', 'Wii'],
    ['RVL-011', 'Component video lead', 'Wii'],
    ['RVL-013', 'RGB SCART lead', 'Wii'],
    ['RVL-015', 'LAN adapter (wired internet, by USB)', 'Wii'],
  ]),
  group('Wii U', [
    ['WUP-002', 'Power supply for the console', 'Wii U'],
    ['WUP-011', 'Power supply for the GamePad', 'Wii U'],
    ['WUP-010', 'GamePad', 'Wii U'],
    ['WUP-005', 'Pro Controller', 'Wii U'],
    ['WUP-014', 'GamePad charging cradle', 'Wii U'],
    ['WUP-016', 'GamePad stand', 'Wii U'],
    ['WUP-028', 'GameCube controller adapter', 'Wii U'],
  ]),
  group('Switch', [
    ['HAC-002', 'Power supply', ...SWITCH],
    ['HAC-007', 'Dock', 'Switch'],
    ['HEG-007', 'Dock with a LAN port (came with the OLED)', 'Switch OLED'],
    ['HAC-015', 'Left Joy-Con', 'Switch', 'Switch OLED'],
    ['HAC-016', 'Right Joy-Con', 'Switch', 'Switch OLED'],
    ['HAC-013', 'Pro Controller', ...SWITCH],
    ['HAC-012', 'Joy-Con charging grip', 'Switch', 'Switch OLED'],
  ]),
  group('Switch 2', [
    ['BEE-005', 'Dock', 'Switch 2'],
    ['BEE-012', 'Left Joy-Con 2', 'Switch 2'],
    ['BEE-014', 'Right Joy-Con 2', 'Switch 2'],
    ['BEE-008', 'Pro Controller', 'Switch 2'],
    ['BEE-010', 'Joy-Con 2 charging grip', 'Switch 2'],
  ]),
  group('PlayStation and PS one', [
    ['SCPH-113', 'Power supply', 'PS one'],
    ['SCPH-1080', 'Controller (no sticks)', 'PlayStation'],
    ['SCPH-1200', 'DualShock controller', 'PlayStation'],
    ['SCPH-110', 'DualShock controller', 'PS one'],
    ['SCPH-1020', 'Memory card', 'PlayStation'],
    ['SCPH-1070', 'Multitap (more controller ports)', 'PlayStation'],
    ['SCPH-1050', 'RGB lead', 'PlayStation', 'PlayStation 2'],
  ]),
  group('PlayStation 2', [
    ['SCPH-70100', 'Power supply for the slim console', 'PlayStation 2'],
    ['SCPH-10010', 'DualShock 2 controller', 'PlayStation 2'],
    ['SCPH-10020', 'Memory card (8 MB)', 'PlayStation 2'],
    ['SCPH-10090', 'Multitap (more controller ports)', 'PlayStation 2'],
    ['SCPH-10350', 'Network Adaptor', 'PlayStation 2'],
    ['SCPH-20401', 'Hard disk drive', 'PlayStation 2'],
    ['SCPH-10500', 'AV lead (red, white and yellow)', 'PlayStation 2'],
    ['SCPH-10142', 'SCART lead', 'PlayStation 2'],
    ['SCPH-10490', 'Component video lead', 'PlayStation 2', 'PlayStation 3'],
  ]),
  group('PlayStation 3', [
    ['CECH-ZC2', 'DualShock 3 controller', 'PlayStation 3'],
    ['CECH-ZC1', 'Sixaxis controller', 'PlayStation 3'],
    ['CECH-ZDC1', 'DualShock 3 charging stand', 'PlayStation 3'],
    ['CECH-ZCM1', 'Move motion controller', 'PlayStation 3', 'PlayStation 4'],
    ['CECH-ZM1', 'Memory card adaptor (for old save cards)', 'PlayStation 3'],
    ['CECH-ZUC1', 'USB cable', 'PlayStation 3', 'PSP'],
  ]),
  group('PSP and PS Vita', [
    ['PSP-100', 'Power supply', ...PSP],
    ['PSP-380', 'Power supply (came with the PSP-3000)', ...PSP],
    ['PSP-N100', 'Power supply', 'PSP Go'],
    ['PCH-ZAC1', 'Power supply', ...VITA],
    ['PSP-110', 'Battery for the PSP-1000', ...PSP],
    ['PSP-S110', 'Battery for the PSP-2000 and 3000', ...PSP],
    ['PSP-S150', 'AV lead', ...PSP],
    ['PCH-Z041', 'Memory card (4 GB)', ...VITA],
    ['PCH-Z081', 'Memory card (8 GB)', ...VITA],
    ['PCH-Z161', 'Memory card (16 GB)', ...VITA],
    ['PCH-Z321', 'Memory card (32 GB)', ...VITA],
    ['PCH-Z641', 'Memory card (64 GB)', ...VITA],
  ]),
  group('PlayStation 4', [
    ['CUH-ZCT1', 'DualShock 4 controller (first version)', 'PlayStation 4'],
    ['CUH-ZCT2', 'DualShock 4 controller (second version)', 'PlayStation 4'],
    ['CUH-ZDC1', 'DualShock 4 charging station', 'PlayStation 4'],
    ['CUH-ZWA1', 'DualShock 4 USB wireless adaptor', 'PlayStation 4'],
    ['CUH-ZEY1', 'PlayStation Camera', 'PlayStation 4'],
    ['CUH-ZEY2', 'PlayStation Camera (newer, round)', 'PlayStation 4'],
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
    ['1520', 'Kinect sensor', 'Xbox One'],
    ['1637', 'Kinect adaptor', 'Xbox One'],
    ['1537', 'Controller (first Xbox One version)', 'Xbox One'],
    ['1697', 'Controller (with headphone socket)', 'Xbox One'],
    ['1708', 'Controller (with Bluetooth)', 'Xbox One'],
    ['1914', 'Controller (with Share button)', 'Xbox Series X and S', 'Xbox One'],
    ['1698', 'Elite controller', 'Xbox One'],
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
};

const plain = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');
/** A number without its spaces, dashes or a region in brackets. */
const clean = (number: string) => number.toUpperCase().replace(/\([A-Z ]*\)/g, '').replace(/[^A-Z0-9]/g, '');
/** O and 0, I and 1 look alike. One for one, so positions still line up with `clean`. */
const fold = (number: string) => number.replace(/O/g, '0').replace(/I/g, '1');
const keys = PARTS.map((part) => ({ part, key: fold(clean(part.number)) }));
const prefixes = PREFIXES.map(([prefix, what]) => ({ prefix, what, key: fold(clean(prefix)) })).sort((a, b) => b.key.length - a.key.length);

const listed = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]);
const count = (n: number) => (n === 1 ? '1 part' : `${n} parts`);

export const UNKNOWN =
  "I don't know that one. Check it against the part: the number is usually on a label or moulded into the plastic, underneath, on the back or on the plug.";

/** The words to say about what's typed, and which parts to leave in the list (null: all of them). */
export function look(typed: string): { text: string; show: Part[] | null; exact?: boolean } {
  const raw = clean(typed);
  const key = fold(raw);
  if (key.length < 2) return { text: '', show: null };

  // The whole number, then the same with a few letters after it (a region or a colour: WAP-002UKV, SCPH-1200W).
  const hit = keys.find((k) => k.key === key) ?? keys.find((k) => key.startsWith(k.key) && /^(?!O)[A-Z]{1,4}$/.test(raw.slice(k.key.length)));
  if (hit) return { text: `${hit.part.number}: ${hit.part.name}. For ${listed(hit.part.consoles)}.`, show: [], exact: true };

  const word = plain(typed);
  const name = NICKNAMES[word] ?? word;
  const named = (test: (console: string) => boolean) => PARTS.filter((p) => p.consoles.some((c) => test(plain(c))));
  // PS1 means the PS one too.
  const exactly = named((c) => c === name || (name === 'playstation' && c === 'psone'));
  const sorts = exactly.length ? exactly : named((c) => c.includes(name));
  if (sorts.length) return { text: `${count(sorts.length)} for that console.`, show: sorts };

  const starts = keys.filter((k) => k.key.startsWith(key)).map((k) => k.part);
  if (starts.length) return { text: `${starts.length === 1 ? '1 number starts' : `${starts.length} numbers start`} like that. Keep typing.`, show: starts };

  const maker = prefixes.find((p) => key.startsWith(p.key) && /\d/.test(key.slice(p.key.length)));
  if (maker) return { text: `Starts with ${maker.prefix}, so it is ${maker.what}. The full number isn't in my list.`, show: [] };

  return { text: UNKNOWN, show: [] };
}
