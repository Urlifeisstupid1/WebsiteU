/** Which Model Is It? (/which/): how to tell each console's revision apart from the outside, and why it matters. */
export interface Model {
  id: string;
  name: string;
  sold: string;
  /** How to be sure. */
  sure: string;
  why: string[];
}

export interface Question {
  id: string;
  ask: string;
  where: string;
  /** Each answer lists every model it fits; `id` is what goes in the address. */
  answers: { id: string; label: string; models: string[] }[];
}

export interface Console {
  id: string;
  name: string;
  models: Model[];
  questions: Question[];
}

/** The models that fit every answer given (question id to answer id). Unknown ids are ignored. */
export const narrow = (console: Console, picks: Record<string, string>) =>
  console.models.filter((model) => console.questions.every((q) => q.answers.find((a) => a.id === picks[q.id])?.models.includes(model.id) ?? true));

/**
 * Switch serials from the first run (HAC-001), from the community lists at switch.hacks.guide and
 * suchmememanyskill.github.io. Below `unsure` is early, from `patched` up is patched, and between is
 * unsure. Where the two lists differ, the unsure band covers both. A prefix with no numbers is unsure throughout.
 */
export const SERIALS: { prefix: string; unsure?: string; patched?: string }[] = [
  { prefix: 'XAW1', unsure: 'XAW10065000000', patched: 'XAW10120000000' },
  { prefix: 'XAW4', unsure: 'XAW40011000000', patched: 'XAW40012500000' },
  { prefix: 'XAW7', unsure: 'XAW70017500000', patched: 'XAW70030000000' },
  { prefix: 'XAW9' },
  { prefix: 'XAJ1', unsure: 'XAJ10020000000', patched: 'XAJ10030000000' },
  { prefix: 'XAJ4', unsure: 'XAJ40044000000', patched: 'XAJ40083000000' },
  { prefix: 'XAJ7', unsure: 'XAJ70040000000', patched: 'XAJ70050000000' },
  { prefix: 'XAJ9' },
  { prefix: 'XAK' },
];

const all = (models: Model[]) => models.map((m) => m.id);

const x360: Model[] = [
  {
    id: 'xenon',
    name: 'Xenon (the first one)',
    sold: 'About 2005 to 2007',
    sure: 'The first big shape, no HDMI port and about 16.5 A on the label.',
    why: ['One of the two boards with the most red ring of death trouble.', 'No HDMI: it needs component, VGA or older cables.', 'Modders ask for the board name first, as the method depends on it.'],
  },
  {
    id: 'zephyr',
    name: 'Zephyr',
    sold: 'About 2007',
    sure: 'The big shape with HDMI and about 16.5 A. A few early Falcons are said to carry the same figure, so treat this as likely, not certain.',
    why: ['The first with HDMI, but still one of the two boards with the most red ring of death trouble.', 'Modders ask for the board name first, as the method depends on it.'],
  },
  {
    id: 'falcon',
    name: 'Falcon',
    sold: 'About 2007 to 2008',
    sure: 'The big shape with HDMI and about 14.2 A on the label. A few early ones are said to read 16.5 A, like a Zephyr.',
    why: ['Runs cooler than the first two boards and has less red ring trouble, though it is not immune.', 'Modders ask for the board name first, as the method depends on it.'],
  },
  {
    id: 'opus',
    name: 'Opus (a repair board)',
    sold: 'From about 2008, as a replacement',
    sure: 'The big shape with no HDMI but about 14.2 A. Uncommon.',
    why: ['A Falcon without HDMI, fitted to older consoles that were repaired.', 'No HDMI cable will ever fit it.'],
  },
  {
    id: 'jasper',
    name: 'Jasper',
    sold: 'About 2008 to 2010',
    sure: 'The big shape with about 12.1 A on the label.',
    why: ['Widely thought the most reliable of the big consoles.', 'The one many collectors and modders look for.'],
  },
  {
    id: 'trinity',
    name: 'Trinity (360 S)',
    sold: 'About 2010 to 2011',
    sure: 'The S shape with about 10.83 A on the label.',
    why: ['A newer design, past the worst of the red ring years. HDMI and optical sound.', 'Can be modded with a chip.'],
  },
  {
    id: 'corona',
    name: 'Corona (360 S)',
    sold: 'From about 2011',
    sure: 'The S shape with about 9.6 A on the label.',
    why: ['Uses a little less power than Trinity.', 'Can be modded with a chip, though it is a fiddlier job on some.'],
  },
  {
    id: 'e',
    name: '360 E (Stingray or Winchester)',
    sold: 'About 2013 to 2016',
    sure: 'The E shape, about 9.6 A. The two boards inside cannot be told apart from the label.',
    why: ['No component or optical sockets: HDMI, or one small socket for older TVs.', 'Winchester, the last board, cannot be modded with a chip the way the others can, so ask before buying one to mod.'],
  },
];
const original = ['xenon', 'zephyr', 'falcon', 'opus', 'jasper'];

const ps3: Model[] = [
  {
    id: 'import',
    name: 'Imported early console (CECHA, CECHB or CECHE)',
    sold: 'About 2006 to 2007, not in Europe',
    sure: 'The number on the sticker: CECHA, CECHB or CECHE. These were made for America and Asia.',
    why: ['CECHA and CECHB have the PS2 chips inside and run PS2 discs best. CECHE does more of the work in software.', 'PS2 and PS1 games keep their own region, so an import may not run PAL discs.', 'Early, hot running boards: the ones the yellow light of death is best known for. Check the voltage before using one in the UK.'],
  },
  {
    id: 'cechc',
    name: '60 GB, first European model (CECHC)',
    sold: 'From about March 2007',
    sure: 'CECHC03 (UK and Ireland) or CECHC04 (Europe), with four USB ports and card reader slots.',
    why: ['The only European PS3 that runs PS2 discs. It does part of the job in software, so not every game works well.', 'Four USB ports and memory card readers.', 'Its early, hot graphics chip makes it one of the models most known for the yellow light of death.'],
  },
  {
    id: 'ghj',
    name: '40 GB (CECHG, CECHH or CECHJ)',
    sold: 'From about late 2007',
    sure: 'CECHG, CECHH or CECHJ. The big shape with two USB ports.',
    why: ['No PS2 games. PS1 games still play.', 'Big consoles can all take custom firmware.'],
  },
  {
    id: 'klmpq',
    name: 'Later big console (CECHK, CECHL, CECHM, CECHP or CECHQ)',
    sold: 'About 2008 to 2009',
    sure: 'CECHK, L, M, P or Q. The big shape with two USB ports.',
    why: ['No PS2 games. PS1 games still play.', 'Big consoles can all take custom firmware.', 'Usually thought less prone to the yellow light than the first ones.'],
  },
  {
    id: 'slim2000',
    name: 'Slim, CECH-2000 or 2100 series',
    sold: 'About 2009 to 2010',
    sure: 'CECH-20 or CECH-21 on the sticker.',
    why: ['No PS2 games.', 'Cooler and quieter than the big ones.', 'The slims that can generally take custom firmware, so modders look for these.'],
  },
  {
    id: 'slim2500',
    name: 'Slim, CECH-2500 series',
    sold: 'About 2010 to 2011',
    sure: 'CECH-25 on the sticker.',
    why: ['No PS2 games.', 'Only some can take custom firmware, depending on when they were made. The rest are limited to a lighter kind of homebrew.'],
  },
  {
    id: 'slim3000',
    name: 'Slim, CECH-3000 series',
    sold: 'About 2011 to 2012',
    sure: 'CECH-30 on the sticker.',
    why: ['No PS2 games.', 'No ordinary custom firmware, only a lighter kind of homebrew.'],
  },
  {
    id: 'super',
    name: 'Super Slim (CECH-4000 series)',
    sold: 'From about late 2012',
    sure: 'A disc lid on top that slides open by hand. CECH-40, 42 or 43 on the sticker.',
    why: ['No PS2 games.', 'No ordinary custom firmware, only a lighter kind of homebrew.', 'The 12 GB ones have small built-in storage, so ask what drive is fitted.'],
  },
];
const fat = ['import', 'cechc', 'ghj', 'klmpq'];
const slims = ['slim2000', 'slim2500', 'slim3000'];

const ps2: Model[] = [
  {
    id: 'early',
    name: 'Early big PS2 (SCPH-30000 to 39000)',
    sold: 'About 2000 to 2003',
    sure: 'SCPH-3 and four more digits. UK ones end in 03 and other European ones in 04, such as 30003 or 39004.',
    why: ['Has the i.LINK port and the bay at the back for a network adapter and hard drive.', 'Older lasers: test it with a DVD game and a blue CD game.', 'Popular for memory card homebrew and hard drives.'],
  },
  {
    id: 'late',
    name: 'Later big PS2 (SCPH-50000 series)',
    sold: 'About 2003 to 2004',
    sure: 'SCPH-5 and four more digits, such as 50003.',
    why: ['No i.LINK port, but the remote receiver is built in.', 'Keeps the bay for a network adapter and hard drive, so modders like it.'],
  },
  {
    id: 'slim7',
    name: 'Slim with a power brick (SCPH-70000 to 79000)',
    sold: 'About 2004 to 2007',
    sure: 'SCPH-7 and four more digits, such as 70003 or 77004, with a separate power brick.',
    why: ['Small, with a network socket built in, but no room for a hard drive.', 'Needs its own power brick: check it is there.'],
  },
  {
    id: 'slim9',
    name: 'Last slim (SCPH-90000 series)',
    sold: 'About 2007 to 2013',
    sure: 'SCPH-9 and four more digits, such as 90003 or 90004. The mains lead goes straight into the console.',
    why: ['Power supply built in.', 'Many later ones (from about date code 8C) will not start the popular memory card mod by themselves, so ask for the date code.', 'No room for a hard drive.'],
  },
];
const bigPs2 = ['early', 'late'];
const slimPs2 = ['slim7', 'slim9'];

const nswitch: Model[] = [
  {
    id: 'v1',
    name: 'Original Switch (HAC-001)',
    sold: 'From March 2017',
    sure: 'HAC-001 with nothing after it. The serial number says whether it is likely an early one.',
    why: ['The early ones can run custom software without being opened or chipped. These are the unpatched ones.', 'Later ones of the same model were fixed at the factory and need a chip.', 'The model number alone does not tell you which: the serial number gives a good idea.'],
  },
  {
    id: 'v2',
    name: 'Revised Switch, sometimes called V2 (HAC-001(-01))',
    sold: 'From about August 2019',
    sure: '(-01) after HAC-001 on the back. Serials often start XKW or XKJ.',
    why: ['Noticeably longer battery life than the original.', 'Fixed at the factory: modding it means soldering a chip.'],
  },
  {
    id: 'lite',
    name: 'Switch Lite (HDH-001)',
    sold: 'From September 2019',
    sure: 'One small piece: the controllers do not come off.',
    why: ['Handheld only, it cannot show on a TV.', 'Modding it means soldering a chip.'],
  },
  {
    id: 'oled',
    name: 'Switch OLED model (HEG-001)',
    sold: 'From October 2021',
    sure: 'A stand nearly as wide as the console, and HEG-001 under it.',
    why: ['7 inch OLED screen and a sturdier stand.', 'Modding it means soldering a chip.'],
  },
];

const wii: Model[] = [
  {
    id: 'rvl001',
    name: 'Original Wii (RVL-001)',
    sold: 'From late 2006',
    sure: 'RVL-001 on the label, with GameCube controller ports under a flap.',
    why: ['Plays GameCube discs, with GameCube controllers and memory cards.', "Homebrew runs on it. Some older ones can also be better protected against a mod going wrong, but you can't tell from outside which ones they are."],
  },
  {
    id: 'rvl101',
    name: 'Wii Family Edition (RVL-101)',
    sold: 'From late 2011',
    sure: 'RVL-101 on the label: no GameCube ports, but still a disc slot.',
    why: ['No GameCube discs, controller ports or memory card slots.', 'Still runs Wii homebrew.'],
  },
  {
    id: 'mini',
    name: 'Wii mini (RVL-201)',
    sold: 'From about 2013',
    sure: 'Small, black with a red edge, with a disc lid on top.',
    why: ['No GameCube games, no internet and no SD card slot.', 'With no SD card slot, it is more awkward to mod than the others.'],
  },
];

const gamecube: Model[] = [
  {
    id: 'dol001',
    name: 'First GameCube (DOL-001)',
    sold: 'From about May 2002 in Europe',
    sure: 'DOL-001 on the sticker underneath, and a second video socket on the back marked Digital AV Out.',
    why: ['The Digital AV Out socket is what plug in HDMI adapters use, so these usually cost more.', 'Some later DOL-001s have lost one of the two serial ports underneath.'],
  },
  {
    id: 'dol101',
    name: 'Later GameCube (DOL-101)',
    sold: 'From about 2004',
    sure: 'DOL-101 on the sticker underneath, and only one video socket on the back.',
    why: ['No Digital AV Out, so HDMI means a soldering mod or an adapter on the analogue socket.', 'Plays the same games.'],
  },
];

const vita: Model[] = [
  {
    id: 'v1000',
    name: 'PS Vita 1000 (PCH-1000 series)',
    sold: 'From February 2012 in Europe',
    sure: "PCH-1 and three more digits, and Sony's own wide charging socket.",
    why: ['OLED screen. Some were sold with 3G.', 'Needs its own charging cable: check it comes with one.', 'Every Vita can be modded in software.'],
  },
  {
    id: 'v2000',
    name: 'PS Vita Slim (PCH-2000 series)',
    sold: 'From February 2014 in Europe',
    sure: 'PCH-2 and three more digits, and a micro USB charging socket.',
    why: ['LCD screen, thinner and lighter, with longer battery life.', 'Charges with micro USB and has 1 GB of storage built in.', 'Every Vita can be modded in software.'],
  },
];

const psp: Model[] = [
  {
    id: 'p1000',
    name: 'PSP 1000 (the first, thicker one)',
    sold: 'From September 2005 in Europe',
    sure: 'PSP-1003 or 1004 under the battery. Noticeably thicker than later ones.',
    why: ['The longest modding history, and the service battery trick for reviving a dead one works on it.', 'No video output to a TV.'],
  },
  {
    id: 'p2000',
    name: 'PSP 2000 (Slim & Lite)',
    sold: 'From about September 2007',
    sure: 'PSP-2003 or 2004 under the battery. Thin, with no microphone.',
    why: ['Lighter, with video output.', 'Modders care about the date code on the battery bay sticker: the early ones are more flexible than those from about 8C onwards.'],
  },
  {
    id: 'p3000',
    name: 'PSP 3000 (Brite)',
    sold: 'From about October 2008',
    sure: 'PSP-3003 or 3004 under the battery, and a built-in microphone.',
    why: ['Better screen and a microphone.', 'Can run custom software, but the service battery trick does not work on it.'],
  },
  {
    id: 'go',
    name: 'PSP Go (N1000 series)',
    sold: 'From October 2009',
    sure: 'The screen slides up to show the buttons, and there is no disc drive.',
    why: ['No UMD discs at all.', '16 GB built in. The battery is not meant to be changed by the owner.', 'Can run custom software.'],
  },
  {
    id: 'street',
    name: 'PSP Street (E1000 series)',
    sold: 'From October 2011, not sold in America or Japan',
    sure: 'Matte, with a single speaker.',
    why: ['No Wi-Fi.', 'The budget model.', 'Can run custom software.'],
  },
];

const n3ds: Model[] = [
  { id: 'o3ds', name: '3DS (CTR-001)', sold: 'From March 2011 in Europe', sure: 'CTR-001 on the label. Small, folds, with a 3D slider and no little C-stick.', why: ['The first model. 3D screen.', 'Every 3DS and 2DS can be modded in software.'] },
  { id: 'o3dsxl', name: '3DS XL (SPR-001)', sold: 'From July 2012', sure: 'SPR-001 on the label. Big, folds, 3D slider, no C-stick.', why: ['Much bigger screens than the first 3DS.', 'Every 3DS and 2DS can be modded in software.'] },
  { id: 'o2ds', name: '2DS (FTR-001)', sold: 'From October 2013', sure: 'FTR-001 on the label. A flat slab that does not fold.', why: ['No 3D and one speaker. No hinge to crack.', 'Plays 3DS and DS games, and can be modded in software.'] },
  { id: 'n3ds', name: 'New 3DS (KTR-001)', sold: 'From February 2015 in Europe', sure: 'KTR-001 on the label. Small, with a C-stick and ZL and ZR.', why: ['Faster, with extra buttons. Some games only run on a New model.', 'Its memory card is behind the back cover, which needs screws undoing.'] },
  { id: 'n3dsxl', name: 'New 3DS XL (RED-001)', sold: 'From February 2015 in Europe', sure: 'RED-001 on the label. Big, 3D slider and C-stick.', why: ['Faster, with extra buttons. Some games only run on a New model.', 'Its memory card is behind the back cover, which needs screws undoing.'] },
  { id: 'n2dsxl', name: 'New 2DS XL (JAN-001)', sold: 'From July 2017', sure: 'JAN-001 on the label. Big, folds, C-stick, no 3D slider.', why: ['New model speed without the 3D screen.', 'Plays the games made only for New models.'] },
];

// en.wikipedia.org/wiki/PlayStation_models
const ps1: Model[] = [
  { id: 'first', name: 'First PlayStation (SCPH-1002)', sold: 'From September 1995', sure: 'SCPH-1002 on the label, with red, white and yellow sockets on the back as well as the AV Multi Out.', why: ['Early lasers ride on plastic parts that wear, so test it with a game.', 'It has the parallel port, used by add-on cartridges.'] },
  { id: 'middle', name: 'Revised PlayStation (SCPH-5502, 5552, 7002 or 7502)', sold: 'From about 1997', sure: 'SCPH-55, 70 or 75 on the label: no red, white and yellow sockets, but still a cover for the parallel port.', why: ['The drive was moved away from the power supply, so it wears less.', 'Still has the parallel port.'] },
  { id: 'last', name: 'Last big PlayStation (SCPH-9002)', sold: 'From 1999', sure: 'SCPH-9002 on the label, usually with no parallel port cover on the back.', why: ['No parallel port, so add-on cartridges that need it will not fit.', 'Some early ones still have the port hidden inside.'] },
  { id: 'psone', name: 'PS one (SCPH-102)', sold: 'From 2000', sure: 'The small rounded one. SCPH-102 on the label.', why: ['Needs its own separate power adapter: check it is there.', 'No serial or parallel port, so no link cable.'] },
];

// en.wikipedia.org/wiki/PlayStation_4 and /PlayStation_4_technical_specifications
const ps4: Model[] = [
  { id: 'launch', name: 'First PS4 (CUH-1000 or 1100 series)', sold: 'From November 2013', sure: 'CUH-10 or CUH-11 on the label. Slanted two part case, with touch buttons that do not click.', why: ['500 GB or 1 TB hard drive, which you can replace.', 'Has an optical sound socket.', 'The oldest, so ask how loud the fan is.'] },
  { id: 'revised', name: 'Revised big PS4 (CUH-1200 series)', sold: 'From mid 2015', sure: 'CUH-12 on the label. The same shape with buttons you can feel click, and a matte hard drive cover.', why: ['Lighter and uses a little less power than the first.', 'Has an optical sound socket.'] },
  { id: 'slim', name: 'PS4 Slim (CUH-2000 series)', sold: 'From September 2016', sure: 'CUH-2 on the label. Smaller, rounded and matte.', why: ['Uses less power.', 'No optical sound socket.'] },
  { id: 'pro', name: 'PS4 Pro (CUH-7000 series)', sold: 'From November 2016', sure: 'CUH-7 on the label. Big, with a third USB port on the back.', why: ['Faster, with 4K output in supported games.', 'It does not play 4K Blu-ray discs.'] },
];

// en.wikipedia.org/wiki/PlayStation_5; the CFI numbers are from sellers' and repairers' guides.
const ps5: Model[] = [
  { id: 'first', name: 'First PS5 (CFI-1000 series)', sold: 'From November 2020', sure: 'CFI-1 on the label. The big one, with one USB-C and one ordinary USB port on the front.', why: ['Sold with a disc drive or as a Digital Edition. The drive cannot be added later.', 'Heavy and large: check it fits where you want it.'] },
  { id: 'slim', name: 'PS5 Slim (CFI-2000 series)', sold: 'From November 2023', sure: 'CFI-2 on the label. Smaller, with two USB-C ports on the front.', why: ['The disc drive comes off, and one can be added to a Digital Edition.', 'Newer, lighter design.'] },
  { id: 'pro', name: 'PS5 Pro (CFI-7000 series)', sold: 'From November 2024', sure: 'CFI-7 on the label.', why: ['Faster graphics and 2 TB of storage.', 'No disc drive or upright stand in the box; both are sold separately.'] },
];

// en.wikipedia.org/wiki/Xbox_technical_specifications, the Buyer's Check's capacitor line
const xbox: Model[] = [
  { id: 'any', name: 'Original Xbox (all versions, 1.0 to 1.6)', sold: 'From March 2002 in Europe', sure: 'The big black one with a green jewel. The versions cannot be told apart for certain from outside: the date on the label only hints.', why: ['Versions before 1.6 have a clock capacitor that can leak onto the board, so ask if it has been removed.', 'The hard drive is locked to the console.', 'Version 1.6 changes how modding is done. System Info in Settings helps: a kernel (K) number of 5838 usually means 1.6.'] },
];

// en.wikipedia.org/wiki/Xbox_One
const xone: Model[] = [
  { id: 'first', name: 'First Xbox One (model 1540)', sold: 'From November 2013', sure: 'Big and black, with a separate power brick and a Kinect port. Model 1540.', why: ['Needs its big power brick: check it comes with it.', 'No 4K Blu-ray discs.'] },
  { id: 's', name: 'Xbox One S (model 1681)', sold: 'From August 2016', sure: 'Smaller, usually white, with the power supply inside and a disc slot. Model 1681.', why: ['Plays 4K Blu-ray discs.', 'No Kinect port of its own.'] },
  { id: 'digital', name: 'Xbox One S All-Digital Edition', sold: 'From May 2019', sure: 'Looks like a One S with no disc slot.', why: ['No disc drive: games have to be downloaded, so discs are no use.'] },
  { id: 'x', name: 'Xbox One X (model 1787)', sold: 'From November 2017', sure: 'Small and black, with the power supply inside. Model 1787.', why: ['The most powerful Xbox One.', 'Plays 4K Blu-ray discs.'] },
];

// en.wikipedia.org/wiki/Xbox_Series_X_and_Series_S
const series: Model[] = [
  { id: 'x', name: 'Xbox Series X', sold: 'From November 2020', sure: 'A tall square tower with a disc slot.', why: ['Plays discs, including 4K Blu-ray.', 'The faster of the two.'] },
  { id: 'xdigital', name: 'Xbox Series X All-Digital', sold: 'From October 2024', sure: 'The same tower in white, with no disc slot.', why: ['No disc drive: games have to be downloaded.'] },
  { id: 's', name: 'Xbox Series S', sold: 'From November 2020', sure: 'A small flat box with a large round vent, and no disc slot.', why: ['No disc drive, and less power than Series X.', '512 GB or 1 TB of storage, so check which.'] },
];

// en.wikipedia.org/wiki/Wii_U, ifixit.com/Device/Nintendo_Wii_U
const wiiu: Model[] = [
  { id: 'basic', name: 'Wii U Basic (WUP-001)', sold: 'From November 2012', sure: 'WUP-001 on the label. Usually white.', why: ['8 GB built in, so it needs a USB drive for downloads.'] },
  { id: 'premium', name: 'Wii U Premium (WUP-101)', sold: 'From November 2012', sure: 'WUP-101 on the label. Usually black.', why: ['32 GB built in.', 'Came with stands and a sensor bar in Europe.'] },
];

// en.wikipedia.org/wiki/Nintendo_DS, /Nintendo_DS_Lite and /Nintendo_DSi
const ds: Model[] = [
  { id: 'ds', name: 'Nintendo DS (NTR-001)', sold: 'From March 2005 in Europe', sure: 'NTR-001 on the label. The thick first one, with a Game Boy Advance slot.', why: ['Plays Game Boy Advance games.'] },
  { id: 'lite', name: 'DS Lite (USG-001)', sold: 'From June 2006 in Europe', sure: 'USG-001 on the label. Slim and glossy, with a Game Boy Advance slot.', why: ['Brighter screens and longer battery life than the first DS.', 'Plays Game Boy Advance games.', 'Its own charger: a first DS one does not fit.'] },
  { id: 'dsi', name: 'DSi (TWL-001)', sold: 'From April 2009 in Europe', sure: 'TWL-001 on the label. Matte, with two cameras and no Game Boy Advance slot.', why: ['No Game Boy Advance games.', 'Has an SD card slot.'] },
  { id: 'dsixl', name: 'DSi XL (UTL-001)', sold: 'From 2010 in Europe', sure: 'UTL-001 on the label. A DSi with much bigger screens.', why: ['The largest screens in the DS family.', 'No Game Boy Advance games.'] },
];

// en.wikipedia.org/wiki/Game_Boy, /Game_Boy_Color
const gb: Model[] = [
  { id: 'dmg', name: 'Game Boy (DMG-01)', sold: 'From 1990 in Europe', sure: 'The big grey brick. Takes four AA batteries.', why: ['Greenish screen with no light.', 'Old screens can lose lines, so see it switched on.'] },
  { id: 'pocket', name: 'Game Boy Pocket (MGB-001)', sold: 'From 1996', sure: 'Smaller, with two AAA batteries and a black and white screen.', why: ['Clearer screen than the first one.', 'Smaller link socket, so the first Game Boy needs an adapter to link.'] },
  { id: 'light', name: 'Game Boy Light (MGB-101)', sold: 'From 1998, Japan only', sure: 'Like a Pocket with a screen that lights up, and two AA batteries.', why: ['An import: it was never sold in the UK.', 'A backlit screen.'] },
  { id: 'color', name: 'Game Boy Color (CGB-001)', sold: 'From late 1998', sure: 'A colour screen and two AA batteries.', why: ['Plays Game Boy games and its own colour games.', 'No screen light.'] },
];

// en.wikipedia.org/wiki/Game_Boy_Advance, /Game_Boy_Advance_SP and /Game_Boy_Micro
const gba: Model[] = [
  { id: 'agb', name: 'Game Boy Advance (AGB-001)', sold: 'From June 2001 in Europe', sure: 'Wide, with a screen in the middle, and two AA batteries.', why: ['No screen light, so it is hard to see indoors.', 'Also plays Game Boy and Game Boy Color games.'] },
  { id: 'ags001', name: 'Game Boy Advance SP, front lit (AGS-001)', sold: 'From early 2003', sure: 'Folding. AGS-001 on the label, and the light button turns the light on and off.', why: ['The dimmer of the two SPs.', 'Rechargeable, with no headphone socket.'] },
  { id: 'ags101', name: 'Game Boy Advance SP, backlit (AGS-101)', sold: 'From 2006 in Europe, in small numbers', sure: 'Folding. AGS-101 on the label, and the light button swaps between two brightness levels.', why: ['A much brighter screen, so it usually costs more.', 'Sellers sometimes call a front lit one AGS-101, so check the label and the screen.'] },
  { id: 'micro', name: 'Game Boy Micro (OXY-001)', sold: 'From late 2005', sure: 'Tiny, with a removable faceplate.', why: ['Backlit, with a headphone socket.', 'It will not play Game Boy or Game Boy Color games.'] },
];

// en.wikipedia.org/wiki/Sega_Genesis
const md: Model[] = [
  { id: 'md1', name: 'Mega Drive, first model', sold: 'From 1990 in the UK', sure: 'Has a headphone socket and volume slider on the front.', why: ['Stereo sound only comes from the headphone socket; the video socket on the back is mono.'] },
  { id: 'md2', name: 'Mega Drive II', sold: 'From 1993', sure: 'Smaller, with no headphone socket.', why: ['Stereo sound and RGB from the socket on the back.', 'Needs its own video lead: the one for the first model does not fit.'] },
];

// en.wikipedia.org/wiki/Steam_Deck, ifixit.com/Device/Steam_Deck_OLED
const deck: Model[] = [
  { id: 'lcd', name: 'Steam Deck LCD (model 1010)', sold: 'From February 2022', sure: 'Model 1010, and a grey power button. 7 inch screen.', why: ['64, 256 or 512 GB.', 'The 64 GB one uses slower built-in storage.'] },
  { id: 'oled', name: 'Steam Deck OLED (model 1030)', sold: 'From November 2023', sure: 'Model 1030, and an orange power button. 7.4 inch screen.', why: ['Brighter OLED screen and longer battery life.', '512 GB or 1 TB.'] },
];

/** One answer per model number. */
const numbers = (ask: string, where: string, list: [string, string][]): Question => ({ id: 'number', ask, where, answers: list.map(([model, label]) => ({ id: model, label, models: [model] })) });

export const CONSOLES: Console[] = [
  {
    id: 'ps1',
    name: 'PS1',
    models: ps1,
    questions: [
      {
        id: 'size',
        ask: 'Which shape is it?',
        where: 'Look at the case.',
        answers: [
          { id: 'big', label: 'Flat grey box', models: ['first', 'middle', 'last'] },
          { id: 'small', label: 'Small and rounded (PS one)', models: ['psone'] },
        ],
      },
      {
        id: 'rca',
        ask: 'Are there red, white and yellow sockets on the back?',
        where: 'Separate round sockets, beside the wide AV Multi Out.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['first'] },
          { id: 'no', label: 'No', models: ['middle', 'last', 'psone'] },
        ],
      },
      numbers('What is the model number?', 'On the sticker on the back or underneath. It starts SCPH.', [
        ['first', 'SCPH-1002'],
        ['middle', 'SCPH-55, 70 or 75'],
        ['last', 'SCPH-90'],
        ['psone', 'SCPH-102'],
      ]),
    ],
  },
  {
    id: 'ps2',
    name: 'PS2',
    models: ps2,
    questions: [
      {
        id: 'size',
        ask: 'Big or slim?',
        where: 'The big one has a disc tray. The slim is thin, with a lid on top.',
        answers: [
          { id: 'big', label: 'Big, with a tray', models: bigPs2 },
          { id: 'slim', label: 'Slim, with a lid', models: slimPs2 },
        ],
      },
      {
        id: 'ilink',
        ask: 'Is there an i.LINK port, marked S400?',
        where: 'On the front, by the USB ports.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['early'] },
          { id: 'no', label: 'No', models: ['late', ...slimPs2] },
        ],
      },
      {
        id: 'power',
        ask: 'How does the power go in?',
        where: 'Look at the back, and the lead that comes with it.',
        answers: [
          { id: 'mains', label: 'Mains lead straight in', models: [...bigPs2, 'slim9'] },
          { id: 'brick', label: 'Through a separate power brick', models: ['slim7'] },
        ],
      },
      numbers('What does the model number start with?', 'On the sticker on the back or underneath. It starts SCPH.', [
        ['early', 'SCPH-3'],
        ['late', 'SCPH-5'],
        ['slim7', 'SCPH-7'],
        ['slim9', 'SCPH-9'],
      ]),
    ],
  },
  {
    id: 'ps3',
    name: 'PS3',
    models: ps3,
    questions: [
      {
        id: 'shape',
        ask: 'How does a disc go in?',
        where: 'Look at the front and the top.',
        answers: [
          { id: 'fat', label: 'Front slot, big curved case', models: fat },
          { id: 'slim', label: 'Front slot, thinner matte case', models: slims },
          { id: 'super', label: 'Lid on top that slides', models: ['super'] },
        ],
      },
      {
        id: 'number',
        ask: 'What does the model number start with?',
        where: 'On the sticker on the back or underneath. It starts CECH.',
        answers: [
          { id: 'abe', label: 'CECHA, B or E', models: ['import'] },
          { id: 'c', label: 'CECHC', models: ['cechc'] },
          { id: 'ghj', label: 'CECHG, H or J', models: ['ghj'] },
          { id: 'klmpq', label: 'CECHK, L, M, P or Q', models: ['klmpq'] },
          { id: '20', label: 'CECH-20 or 21', models: ['slim2000'] },
          { id: '25', label: 'CECH-25', models: ['slim2500'] },
          { id: '30', label: 'CECH-30', models: ['slim3000'] },
          { id: '40', label: 'CECH-40, 42 or 43', models: ['super'] },
        ],
      },
      {
        id: 'usb',
        ask: 'How many USB ports are on the front?',
        where: 'Under the disc slot or lid.',
        answers: [
          { id: '4', label: 'Four', models: ['import', 'cechc'] },
          { id: '2', label: 'Two', models: ['ghj', 'klmpq', ...slims, 'super'] },
        ],
      },
      {
        id: 'cards',
        ask: 'Are there memory card slots?',
        where: 'On the front of the big models.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['import', 'cechc'] },
          // CECHB, an import, has no reader.
          { id: 'no', label: 'No', models: ['import', 'ghj', 'klmpq', ...slims, 'super'] },
        ],
      },
    ],
  },
  {
    id: 'ps4',
    name: 'PS4',
    models: ps4,
    questions: [
      {
        id: 'optical',
        ask: 'Is there an optical sound socket?',
        where: 'On the back, a small square socket beside HDMI.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['launch', 'revised', 'pro'] },
          { id: 'no', label: 'No', models: ['slim'] },
        ],
      },
      {
        id: 'usb',
        ask: 'Is there a USB port on the back?',
        where: 'Not counting the camera socket.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['pro'] },
          { id: 'no', label: 'No', models: ['launch', 'revised', 'slim'] },
        ],
      },
      numbers('What does the model number start with?', 'On the label on the back. It starts CUH.', [
        ['launch', 'CUH-10 or 11'],
        ['revised', 'CUH-12'],
        ['slim', 'CUH-2'],
        ['pro', 'CUH-7'],
      ]),
    ],
  },
  {
    id: 'ps5',
    name: 'PS5',
    models: ps5,
    questions: [
      {
        id: 'front',
        ask: 'What USB ports are on the front?',
        where: 'USB-C is the small oval one.',
        answers: [
          { id: 'mixed', label: 'One oval, one ordinary', models: ['first'] },
          { id: 'two', label: 'Two small oval ones', models: ['slim', 'pro'] },
        ],
      },
      numbers('What does the model number start with?', 'On the label underneath, with the console upright. It starts CFI.', [
        ['first', 'CFI-1'],
        ['slim', 'CFI-2'],
        ['pro', 'CFI-7'],
      ]),
    ],
  },
  {
    id: 'psp',
    name: 'PSP',
    models: psp,
    questions: [
      {
        id: 'shape',
        ask: 'Does it have a disc drive?',
        where: 'A UMD door on the back. The PSP Go instead slides open.',
        answers: [
          { id: 'umd', label: 'Yes, a UMD door', models: ['p1000', 'p2000', 'p3000', 'street'] },
          { id: 'go', label: 'No, the screen slides up', models: ['go'] },
        ],
      },
      {
        id: 'mic',
        ask: 'Is there a built-in microphone?',
        where: 'A tiny hole on the front, below the screen. The Go has one built in too.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['p3000', 'go'] },
          { id: 'no', label: 'No', models: ['p1000', 'p2000', 'street'] },
        ],
      },
      {
        id: 'speakers',
        ask: 'How many speakers?',
        where: 'Look for the speaker holes on the front.',
        answers: [
          { id: '2', label: 'Two', models: ['p1000', 'p2000', 'p3000', 'go'] },
          { id: '1', label: 'One', models: ['street'] },
        ],
      },
      numbers('What does the model number start with?', 'Under the battery on the 1000, 2000 and 3000.', [
        ['p1000', 'PSP-1'],
        ['p2000', 'PSP-2'],
        ['p3000', 'PSP-3'],
        ['go', 'PSP-N1'],
        ['street', 'PSP-E1'],
      ]),
    ],
  },
  {
    id: 'vita',
    name: 'PS Vita',
    models: vita,
    questions: [
      {
        id: 'charge',
        ask: 'What is the charging socket?',
        where: 'On the bottom edge.',
        answers: [
          { id: 'sony', label: "Sony's own wide one", models: ['v1000'] },
          { id: 'usb', label: 'Micro USB', models: ['v2000'] },
        ],
      },
      numbers('What does the model number start with?', 'On the label on the console or its box. It starts PCH.', [
        ['v1000', 'PCH-1'],
        ['v2000', 'PCH-2'],
      ]),
    ],
  },
  {
    id: 'xbox',
    name: 'Xbox',
    models: xbox,
    questions: [],
  },
  {
    id: 'x360',
    name: 'Xbox 360',
    models: x360,
    questions: [
      {
        id: 'shape',
        ask: 'Which shape is it?',
        where: 'Look at the case and count the USB ports, front and back together.',
        answers: [
          { id: 'big', label: 'The first one: big, curved in, 3 USB', models: original },
          { id: 's', label: '360 S: slimmer, 5 USB', models: ['trinity', 'corona'] },
          { id: 'e', label: '360 E: 4 USB, no optical socket', models: ['e'] },
        ],
      },
      {
        id: 'hdmi',
        ask: 'Is there an HDMI port?',
        where: 'On the back.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['zephyr', 'falcon', 'jasper', 'trinity', 'corona', 'e'] },
          { id: 'no', label: 'No', models: ['xenon', 'opus'] },
        ],
      },
      {
        id: 'amps',
        ask: 'How many amps (A) does it ask for at 12 V?',
        where: 'On the label on the back of the console, near the power socket. Read the console, not the power brick: a bigger brick may have been paired with it.',
        answers: [
          { id: '16', label: '16.5 A', models: ['xenon', 'zephyr', 'falcon'] },
          { id: '14', label: '14.2 A', models: ['falcon', 'opus'] },
          { id: '12', label: '12.1 A', models: ['jasper'] },
          { id: '10', label: '10.83 A', models: ['trinity'] },
          { id: '9', label: '9.6 A', models: ['corona', 'e'] },
        ],
      },
    ],
  },
  {
    id: 'xone',
    name: 'Xbox One',
    models: xone,
    questions: [
      {
        id: 'disc',
        ask: 'Is there a disc slot?',
        where: 'On the front.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['first', 's', 'x'] },
          { id: 'no', label: 'No', models: ['digital'] },
        ],
      },
      {
        id: 'power',
        ask: 'Does it use a separate power brick?',
        where: 'Look at the lead that comes with it.',
        answers: [
          { id: 'brick', label: 'Yes, a brick', models: ['first'] },
          { id: 'mains', label: 'No, a lead straight in', models: ['s', 'digital', 'x'] },
        ],
      },
      {
        id: 'colour',
        ask: 'What colour and size is it?',
        where: 'Special editions can be other colours, so skip this if unsure.',
        answers: [
          { id: 'bigblack', label: 'Big and black', models: ['first'] },
          { id: 'white', label: 'Smaller, white', models: ['s', 'digital'] },
          { id: 'black', label: 'Smaller, black', models: ['x'] },
        ],
      },
      {
        id: 'number',
        ask: 'What is the model number?',
        where: 'On the label on the back.',
        answers: [
          { id: '1540', label: '1540', models: ['first'] },
          { id: '1681', label: '1681', models: ['s', 'digital'] },
          { id: '1787', label: '1787', models: ['x'] },
        ],
      },
    ],
  },
  {
    id: 'series',
    name: 'Xbox Series X and S',
    models: series,
    questions: [
      {
        id: 'shape',
        ask: 'Which shape is it?',
        where: 'Stand it upright.',
        answers: [
          { id: 'tower', label: 'A tall square tower', models: ['x', 'xdigital'] },
          { id: 'flat', label: 'A slim box with a big round vent', models: ['s'] },
        ],
      },
      {
        id: 'disc',
        ask: 'Is there a disc slot?',
        where: 'On the front of the tower.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['x'] },
          { id: 'no', label: 'No', models: ['xdigital', 's'] },
        ],
      },
    ],
  },
  {
    id: 'gamecube',
    name: 'GameCube',
    models: gamecube,
    questions: [
      {
        id: 'video',
        ask: 'How many video sockets are on the back?',
        where: 'Not counting the power socket. The extra one is marked Digital AV Out.',
        answers: [
          { id: '2', label: 'Two', models: ['dol001'] },
          { id: '1', label: 'One', models: ['dol101'] },
        ],
      },
      numbers('What is the model number?', 'On the sticker underneath.', [
        ['dol001', 'DOL-001'],
        ['dol101', 'DOL-101'],
      ]),
    ],
  },
  {
    id: 'wii',
    name: 'Wii',
    models: wii,
    questions: [
      {
        id: 'ports',
        ask: 'Are there GameCube controller ports?',
        where: 'Under a flap on the top, when the console stands upright.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['rvl001'] },
          { id: 'no', label: 'No', models: ['rvl101', 'mini'] },
        ],
      },
      {
        id: 'disc',
        ask: 'How does a disc go in?',
        where: 'Look at the front and top.',
        answers: [
          { id: 'slot', label: 'Into a slot', models: ['rvl001', 'rvl101'] },
          { id: 'lid', label: 'Under a lid on top', models: ['mini'] },
        ],
      },
      numbers('What is the model number?', 'On the label on the console. It starts RVL.', [
        ['rvl001', 'RVL-001'],
        ['rvl101', 'RVL-101'],
        ['mini', 'RVL-201'],
      ]),
    ],
  },
  {
    id: 'wiiu',
    name: 'Wii U',
    models: wiiu,
    questions: [
      {
        id: 'colour',
        ask: 'What colour is it?',
        where: 'A few white ones are the 32 GB kind, so check the model number too.',
        answers: [
          { id: 'white', label: 'White', models: ['basic', 'premium'] },
          { id: 'black', label: 'Black', models: ['premium'] },
        ],
      },
      numbers('What is the model number?', 'On the label on the back or underneath.', [
        ['basic', 'WUP-001'],
        ['premium', 'WUP-101'],
      ]),
    ],
  },
  {
    id: 'switch',
    name: 'Switch',
    models: nswitch,
    questions: [
      {
        id: 'joycon',
        ask: 'Do the controllers slide off the sides?',
        where: 'Hold the button on the back of a controller and slide it up.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['v1', 'v2', 'oled'] },
          { id: 'no', label: 'No, it is all one piece', models: ['lite'] },
        ],
      },
      {
        id: 'stand',
        ask: 'What is the stand on the back like?',
        where: 'On the back of the console.',
        answers: [
          { id: 'thin', label: 'A narrow flap', models: ['v1', 'v2'] },
          { id: 'wide', label: 'Nearly the full width', models: ['oled'] },
          { id: 'none', label: 'No stand', models: ['lite'] },
        ],
      },
      numbers('What is the model number?', 'Printed on the back of the console. On the OLED model, open the stand.', [
        ['v1', 'HAC-001'],
        ['v2', 'HAC-001(-01)'],
        ['lite', 'HDH-001'],
        ['oled', 'HEG-001'],
      ]),
    ],
  },
  {
    id: 'gb',
    name: 'Game Boy',
    models: gb,
    questions: [
      {
        id: 'screen',
        ask: 'Is the screen in colour?',
        where: 'Switch it on if you can.',
        answers: [
          { id: 'colour', label: 'Yes, colour', models: ['color'] },
          { id: 'mono', label: 'No', models: ['dmg', 'pocket', 'light'] },
        ],
      },
      {
        id: 'batteries',
        ask: 'What batteries does it take?',
        where: 'Open the cover on the back.',
        answers: [
          { id: 'aa4', label: 'Four AA', models: ['dmg'] },
          { id: 'aaa', label: 'Two AAA', models: ['pocket'] },
          { id: 'aa2', label: 'Two AA', models: ['light', 'color'] },
        ],
      },
      numbers('What is the model number?', 'On the label on the back.', [
        ['dmg', 'DMG-01'],
        ['pocket', 'MGB-001'],
        ['light', 'MGB-101'],
        ['color', 'CGB-001'],
      ]),
    ],
  },
  {
    id: 'gba',
    name: 'Game Boy Advance',
    models: gba,
    questions: [
      {
        id: 'shape',
        ask: 'Which shape is it?',
        where: 'Look at the case.',
        answers: [
          { id: 'wide', label: 'Wide and flat', models: ['agb'] },
          { id: 'fold', label: 'It folds shut', models: ['ags001', 'ags101'] },
          { id: 'tiny', label: 'Tiny', models: ['micro'] },
        ],
      },
      numbers('What is the model number?', 'On the label on the back or underneath.', [
        ['agb', 'AGB-001'],
        ['ags001', 'AGS-001'],
        ['ags101', 'AGS-101'],
        ['micro', 'OXY-001'],
      ]),
    ],
  },
  {
    id: 'ds',
    name: 'DS family',
    models: ds,
    questions: [
      {
        id: 'camera',
        ask: 'Does it have cameras?',
        where: 'One inside, on the hinge, and one on the lid.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['dsi', 'dsixl'] },
          { id: 'no', label: 'No', models: ['ds', 'lite'] },
        ],
      },
      {
        id: 'size',
        ask: 'Are the screens very big?',
        where: 'A DSi XL has screens of about 10.5 cm (4.2 in).',
        answers: [
          { id: 'yes', label: 'Yes', models: ['dsixl'] },
          { id: 'no', label: 'No', models: ['ds', 'lite', 'dsi'] },
        ],
      },
      numbers('What is the model number?', 'On the label on the back or underneath.', [
        ['ds', 'NTR-001'],
        ['lite', 'USG-001'],
        ['dsi', 'TWL-001'],
        ['dsixl', 'UTL-001'],
      ]),
    ],
  },
  {
    id: '3ds',
    name: '3DS family',
    models: n3ds,
    questions: [
      {
        id: 'fold',
        ask: 'Does it fold shut?',
        where: 'Look for a hinge.',
        answers: [
          { id: 'yes', label: 'Yes', models: all(n3ds).filter((id) => id !== 'o2ds') },
          { id: 'no', label: 'No, it is a flat slab', models: ['o2ds'] },
        ],
      },
      {
        id: 'cstick',
        ask: 'Is there a tiny stick above the A, B, X and Y buttons?',
        where: 'The C-stick, a small grey nub. Models with it also have ZL and ZR on top.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['n3ds', 'n3dsxl', 'n2dsxl'] },
          { id: 'no', label: 'No', models: ['o3ds', 'o3dsxl', 'o2ds'] },
        ],
      },
      {
        id: 'slider',
        ask: 'Is there a 3D slider?',
        where: 'A small sliding switch beside the top screen.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['o3ds', 'o3dsxl', 'n3ds', 'n3dsxl'] },
          { id: 'no', label: 'No', models: ['o2ds', 'n2dsxl'] },
        ],
      },
      {
        id: 'screen',
        ask: 'How big is the top screen, corner to corner?',
        where: 'Measure just the lit picture.',
        answers: [
          { id: 'small', label: 'About 9 cm (3.5 in)', models: ['o3ds', 'o2ds'] },
          { id: 'middle', label: 'About 10 cm (3.9 in)', models: ['n3ds'] },
          { id: 'big', label: 'About 12 cm (4.9 in)', models: ['o3dsxl', 'n3dsxl', 'n2dsxl'] },
        ],
      },
      numbers('What is the model number?', 'On the label on the back or underneath.', [
        ['o3ds', 'CTR-001'],
        ['o3dsxl', 'SPR-001'],
        ['o2ds', 'FTR-001'],
        ['n3ds', 'KTR-001'],
        ['n3dsxl', 'RED-001'],
        ['n2dsxl', 'JAN-001'],
      ]),
    ],
  },
  {
    id: 'md',
    name: 'Mega Drive',
    models: md,
    questions: [
      {
        id: 'headphones',
        ask: 'Is there a headphone socket on the front?',
        where: 'Beside a volume slider.',
        answers: [
          { id: 'yes', label: 'Yes', models: ['md1'] },
          { id: 'no', label: 'No', models: ['md2'] },
        ],
      },
    ],
  },
  {
    id: 'deck',
    name: 'Steam Deck',
    models: deck,
    questions: [
      {
        id: 'button',
        ask: 'What colour is the power button?',
        where: 'On the top edge. A replaced case can mislead.',
        answers: [
          { id: 'orange', label: 'Orange', models: ['oled'] },
          { id: 'grey', label: 'Not orange', models: ['lcd'] },
        ],
      },
      numbers('What is the model number?', 'On the back, or in Settings, System.', [
        ['lcd', '1010'],
        ['oled', '1030'],
      ]),
    ],
  },
];
