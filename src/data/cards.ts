/** Right Card's facts (/cards/): what storage each console takes. Looked up in December 2026. */
export interface Card {
  name: string;
  takes: string;
  /** The biggest size the maker states. */
  biggest: string;
  /** What works beyond that, where it's well reported. */
  practice?: string;
  format: string;
  watch: string[];
}

const BIG_SD = 'People report 64 GB and bigger cards working once formatted as FAT32 with 32 KB clusters. Not every card does.';
const EXFAT_3DS = 'A 64 GB card comes as exFAT, which the console will not read.';

export const CARDS: Card[] = [
  {
    name: 'Wii',
    takes: 'SD or SDHC card',
    biggest: '32 GB',
    format: 'FAT32. Cards of 2 GB or less usually come as FAT16, which is fine.',
    watch: ['Cards over 2 GB need Wii Menu 4.0 or later.', 'The Wii mini has no SD card slot.'],
  },
  {
    name: 'Wii U',
    takes: 'SD or SDHC card, and a USB drive for games',
    biggest: 'SD card 32 GB, USB drive 2 TB',
    practice: 'People report bigger SD cards working for homebrew as FAT32 with 32 KB or 64 KB clusters.',
    format: 'SD card: FAT32. USB drive: the console formats it its own way.',
    watch: ['Wii U games can go on a USB drive, not on the SD card.', 'Use a drive with its own power supply. Once formatted it only works with that Wii U.'],
  },
  // en.wikipedia.org/wiki/Nintendo_DSi
  {
    name: 'DS and DS Lite',
    takes: 'No memory card: saves are kept on the game cartridge',
    biggest: 'None',
    format: 'Nothing to format.',
    watch: ['The DSi is the first of the family with an SD card slot.', 'A Game Boy Advance slot on the bottom takes old cartridges, not memory cards.'],
  },
  {
    name: 'DSi',
    takes: 'SD or SDHC card (DSi and DSi XL)',
    biggest: '32 GB',
    format: 'FAT32',
    watch: ['A 64 GB or bigger card is SDXC, which is over the limit.', 'A microSD card needs an SD adapter.'],
  },
  {
    name: '3DS',
    takes: 'SD or SDHC card (3DS, 3DS XL and 2DS)',
    biggest: '32 GB',
    practice: BIG_SD,
    format: 'FAT32',
    watch: [EXFAT_3DS],
  },
  {
    name: 'New 3DS',
    takes: 'microSD or microSDHC card (New 3DS, New 3DS XL and New 2DS XL)',
    biggest: '32 GB',
    practice: BIG_SD,
    format: 'FAT32',
    watch: [EXFAT_3DS, 'It takes microSD. The older 3DS and 2DS take full size SD.'],
  },
  {
    name: 'Switch',
    takes: 'microSD, microSDHC or microSDXC card (Switch, Lite and OLED)',
    biggest: '2 TB',
    format: 'FAT32 or exFAT. The console can format it for you, and uses exFAT for big cards.',
    watch: ['A 64 GB or bigger card needs a system update, over the internet, before it works.', 'For homebrew, people recommend FAT32 because they report exFAT cards getting corrupted. FAT32 cannot hold a file over 4 GB.'],
  },
  {
    name: 'Switch 2',
    takes: 'microSD Express card only',
    biggest: '2 TB',
    format: 'Let the console format it.',
    watch: ['An ordinary microSD card only lets you copy across your Switch screenshots and videos.', 'The first microSD Express card needs a system update over the internet.'],
  },
  {
    name: 'PSP',
    takes: 'Memory Stick PRO Duo. The PSP Go takes Memory Stick Micro (M2).',
    biggest: '32 GB. PSP Go: about 16 GB, the biggest M2 made.',
    practice: 'People report bigger microSD cards working in a Memory Stick adapter.',
    format: 'Format it on the PSP: Settings, System Settings, Format Memory Stick.',
    watch: ['The PSP Go does not take Duo sticks.'],
  },
  {
    name: 'PS Vita',
    takes: "Its own PS Vita memory card",
    biggest: '64 GB (that size was mostly sold in Japan)',
    format: 'Format it on the Vita: Settings, Format, Format Memory Card.',
    watch: ['SD cards and Memory Sticks do not fit. Check a used console comes with a card.'],
  },
  // obsoletemedia.org/sony-playstation-memory-card
  {
    name: 'PS1',
    takes: 'PlayStation memory card',
    biggest: '128 KB, which is 15 blocks',
    format: 'The console manages it.',
    watch: ['A PS2 memory card is a different thing: use a PS1 card.', 'Some games will not save to bigger unofficial cards.'],
  },
  {
    name: 'PS2',
    takes: 'PS2 memory card. Homebrew can also read USB drives.',
    biggest: 'Memory card: 8 MB',
    practice: 'Bigger unofficial cards exist. People report some of them losing saves.',
    format: 'Memory card: the console formats it. USB drive: FAT32.',
    watch: ['A PS1 memory card cannot hold PS2 saves.'],
  },
  {
    name: 'PS3',
    takes: 'USB stick or drive',
    biggest: 'No official limit that this page could find',
    format: 'FAT32',
    watch: ['It will not read an NTFS drive, and it does not support exFAT either.', 'On FAT32 one file cannot be over 4 GB.'],
  },
  {
    name: 'PS4',
    takes: 'USB drive',
    biggest: '8 TB. For extended storage the drive must be at least 250 GB and use USB 3.0 or newer.',
    format: 'Extended storage: the console formats it. For backups and videos: exFAT or FAT32.',
    watch: ['Formatting as extended storage wipes the drive, and it then holds only games and add-ons.'],
  },
  {
    name: 'PS5',
    takes: 'USB drive, or an M.2 SSD fitted inside',
    biggest: '8 TB, for a USB drive or an M.2 SSD. Both must be at least 250 GB, and the USB drive must be 5 Gbps or faster.',
    format: 'Extended storage: the console formats it. For backups and videos: exFAT or FAT32.',
    watch: ['PS5 games can be kept on a USB drive but not played from it. PS4 games can.', 'To play PS5 games from added storage, fit an M.2 SSD: PCIe Gen4 NVMe, with a heatsink. Check it is one that fits the PS5.'],
  },
  // en.wikipedia.org/wiki/Nintendo_64_accessories
  {
    name: 'Nintendo 64',
    takes: 'Controller Pak, which plugs into the controller. Many games save on the cartridge instead.',
    biggest: '32 KB (123 pages)',
    format: 'The console manages it.',
    watch: ['The Controller Pak keeps saves with a CR2032 battery, so old ones can lose them.', 'Many games do not need one.'],
  },
  {
    name: 'GameCube',
    takes: 'GameCube memory card',
    biggest: '1019 blocks (there are 59 and 251 block cards too)',
    format: 'The console formats it.',
    watch: ['An SD card does not fit the memory card slot without an adapter.', 'People report a few games having trouble with the 1019 block card.'],
  },
  // en.wikipedia.org/wiki/Xbox_technical_specifications
  {
    name: 'Xbox',
    takes: 'Its built-in hard drive, or a memory unit in the controller',
    biggest: 'Memory unit: 8 MB',
    format: 'The console manages it.',
    watch: ['The hard drive is locked to the console.'],
  },
  {
    name: 'Xbox 360',
    takes: 'USB stick or drive',
    biggest: '2 TB',
    format: 'FAT32, then set it up in the console under Settings, Storage.',
    watch: ['Setting up the whole drive for the console wipes it.', 'A console without the April 2015 update stops at 32 GB.'],
  },
  {
    name: 'Xbox One',
    takes: 'USB 3.0 drive',
    biggest: 'No set limit, and a drive over 16 TB is split into parts. At least 128 GB to hold games.',
    format: 'Let the console format it for games.',
    watch: ['A smaller or slower drive is only used for music, video and pictures.'],
  },
  {
    name: 'Series X and S',
    takes: 'USB 3.0 drive, or a Storage Expansion Card',
    biggest: 'USB drive: no set limit, and a drive over 16 TB is split into parts. At least 128 GB to hold games.',
    format: 'Let the console format it.',
    watch: ['Games made for Series X and S will not run from a USB drive. Play them from the console or an expansion card.'],
  },
  // en.wikipedia.org/wiki/Dreamcast and /Sega_Saturn
  {
    name: 'Dreamcast',
    takes: 'VMU memory card, in the controller',
    biggest: '128 KB',
    format: 'The console manages it.',
    watch: ['It also has a small screen of its own.'],
  },
  {
    name: 'Saturn',
    takes: 'Built-in memory, or a backup memory cartridge',
    biggest: 'Built in: 32 KB. Cartridge: 512 KB',
    format: 'The console manages it.',
    watch: ['The built-in memory runs on a CR2032 battery: saves go when it dies.', 'A memory cartridge goes in the cartridge slot.'],
  },
  {
    name: 'Steam Deck',
    takes: 'microSD, microSDHC or microSDXC card (UHS-I)',
    biggest: 'Valve states no limit. microSDXC goes up to 2 TB.',
    format: 'Format it in the Deck: Settings, System, Format SD Card. It uses ext4.',
    watch: ['Formatting it in the Deck wipes it, and Windows cannot read it afterwards.', 'A UHS-II card works, but no faster.'],
  },
];
