/**
 * Shelf Care's facts (/care/): what to do to a console before it's put away for months or years.
 * Looked up in December 2026. Each line is in the maker's own manual or support pages, or in two good
 * repair or news sources; where owners only report it, the line says so. A console with nothing of its
 * own to say (PS1, Mega Drive) is left out: the page's rules for any console cover it.
 */
export type Kind = 'charge' | 'batteries' | 'clock' | 'saves' | 'update' | 'watch';

export interface Care {
  name: string;
  lines: [Kind, string][];
}

export const KINDS: Record<Kind, string> = {
  charge: 'Keep it charged',
  batteries: 'Take the batteries out',
  clock: 'Clock battery',
  saves: 'Look after your saves',
  update: 'Before it goes away',
  watch: 'Watch out',
};

export const CARE: Care[] = [
  {
    name: 'Wii U',
    lines: [
      ['charge', 'Charge the GamePad at least every six months. If its battery is worn out, you can swap it.'],
      ['clock', 'A CR2032 coin battery keeps the time, and you can replace it.'],
      ['watch', 'Owners report error 160-0103 on consoles left off for years. Turning it on now and then might help, but nobody has proved it.'],
    ],
  },
  {
    name: 'Wii',
    lines: [
      ['batteries', 'Take the batteries out of the Wii Remotes before you put them away.'],
      ['clock', 'A CR2032 coin battery keeps the time, and you can replace it.'],
    ],
  },
  { name: 'GameCube', lines: [['clock', 'When its battery dies it forgets the date and settings. The battery is soldered in, so changing it takes a soldering iron.']] },
  { name: 'Nintendo 64', lines: [['saves', "Some cartridges keep saves with a battery, others need none. When that battery dies, the saves go too. Nintendo's own Controller Pak has one, a CR2032."]] },
  { name: 'SNES', lines: [['saves', 'Some cartridges keep saves with a battery, which dies in the end and takes the saves with it.']] },
  { name: 'NES', lines: [['saves', 'Some cartridges keep saves with a battery, which dies in the end and takes the saves with it.']] },
  { name: 'Switch', lines: [['charge', 'Charge the console and its Joy-Con at least every six months.']] },
  { name: 'Switch 2', lines: [['charge', 'Charge the console and its Joy-Con 2 at least every six months.']] },
  { name: '3DS and 2DS', lines: [['charge', 'Charge it at least every six months.'], ['watch', 'The battery can swell with age. If it does, stop using it and get a new one.']] },
  { name: 'DS and DSi', lines: [['charge', 'Charge it at least every six months.']] },
  {
    name: 'Game Boy Advance',
    lines: [
      ['batteries', 'Take the AA batteries out. They can leak.'],
      ['charge', "The SP and Micro have a rechargeable battery instead. Don't leave an SP flat for a long time, and charge a Micro at least every six months."],
    ],
  },
  {
    name: 'Game Boy',
    lines: [
      ['batteries', 'Take them out. They can leak.'],
      ['saves', 'Some cartridges keep saves with a battery, which dies in the end and takes the saves with it.'],
    ],
  },
  { name: 'PS2', lines: [['clock', 'When its battery dies it forgets the date and time. Which battery it takes depends on the model.']] },
  { name: 'PS3', lines: [['charge', "Charge the pads fully at least once a year, even if you don't use them."]] },
  {
    name: 'PS4',
    lines: [
      ['charge', "Charge the pads fully at least once a year, even if you don't use them."],
      ['update', 'Update it to system software 9.00 or later. Before that, a dead clock battery could stop games from starting.'],
    ],
  },
  { name: 'PS5', lines: [['charge', "Charge the pads fully at least once a year, even if you don't use them."]] },
  { name: 'PSP', lines: [['batteries', 'If the battery comes out, keep it out of the PSP, somewhere cool and dry.']] },
  { name: 'PS Vita', lines: [['watch', 'Sony says to keep it away from heat, damp and direct sunlight.']] },
  {
    name: 'Xbox',
    lines: [['watch', "Versions 1.0 to 1.5 have a small part, the clock capacitor, that often leaks and damages the circuit board, so have it taken out. Version 1.6 won't start without one, so leave it in or have it replaced."]],
  },
  { name: 'Xbox 360', lines: [['batteries', 'Take the AA batteries out of the pads. A rechargeable pack can go flat, so charge it before you play again.']] },
  { name: 'Xbox One and Series X and S', lines: [['batteries', "Take the AA batteries out of the pads if you won't use them for months."]] },
  {
    name: 'Dreamcast',
    lines: [
      ['clock', 'The clock and settings only last about 20 days unplugged, so expect to set them again.'],
      ['watch', 'If you change the battery inside, never fit an ordinary CR2032. The console charges its battery, and an ordinary CR2032 must not be charged.'],
    ],
  },
  {
    name: 'Saturn',
    lines: [['saves', 'A CR2032 keeps your saves, and Sega says to change it every year. Taking it out wipes them, so copy them to a backup cartridge first.']],
  },
  { name: 'Steam Deck', lines: [['update', "Turn on battery storage mode in the Deck's BIOS menu. Plugging in the charger wakes it up again."]] },
];
