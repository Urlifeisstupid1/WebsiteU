/** The Buyer's Check's lists (/checker/): what to look at before buying each console used. */
export const EVERY = [
  'Ask for a photo of it switched on, taken today.',
  'It turns on and stays on for ten minutes, with no odd noises.',
  'The power supply is the right one and comes with it.',
  "The seller has signed out of their account, or it's been reset.",
  'It goes online. If it says the console is banned, that stays with the console.',
  "The region is one you're happy with. Many older consoles only play games from their own region.",
];

/** Consoles with no accounts to sign out of or be banned from. */
const NO_ACCOUNTS = ['PS1', 'PS2', 'Xbox', 'NES', 'SNES', 'Nintendo 64', 'GameCube', 'Wii', 'Game Boy', 'Game Boy Advance', 'DS', 'Mega Drive', 'Saturn', 'Dreamcast'];
/** Consoles that play any region's games. */
const ANY_REGION = ['Game Boy', 'Game Boy Advance', 'DS', 'PSP', 'PS Vita', 'Steam Deck'];
/** What powers these is on their own list. */
const OWN_POWER = ['Game Boy', 'Game Boy Advance', 'DS'];

export const everyFor = (name: string) =>
  EVERY.filter(
    (line) =>
      !(NO_ACCOUNTS.includes(name) && /account|banned/.test(line)) && !(ANY_REGION.includes(name) && /region/.test(line)) && !(OWN_POWER.includes(name) && /power supply/.test(line)),
  );

/** The lines above that are written to the buyer, as the buyer would put them to the seller. */
export const ASK: Record<string, string> = {
  'Ask for a photo of it switched on, taken today.': 'Could you send a photo of it switched on, taken today?',
  "The seller has signed out of their account, or it's been reset.": "If there's an account on it, you've signed out or reset it.",
  'It goes online. If it says the console is banned, that stays with the console.': "If it goes online, it isn't banned.",
  "The region is one you're happy with. Many older consoles only play games from their own region.": 'Which region is it?',
  'It reads a DVD game and a CD game (the ones with a blue disc). The laser can lose one and keep the other.': 'It reads both a DVD game and a CD game (blue disc).',
  'Ask which model it is. Only some early ones play PS2 games.': 'Which model is it?',
  'If you want to mod it, ask for the model number and the system version first.': 'What are the model number and system version?',
  'If you want to mod it, ask for the system version first.': 'Which system version is it on?',
  'Check whether it has a disc drive, and that it reads a disc.': 'Does it have a disc drive? If so, does it read a disc?',
  'If it is the first model, the stand and its screw are there. The Slim and Pro come without an upright stand.': "Is it the first model? If so, do the stand and its screw come with it?",
  "The battery is flat. If it's swollen or the cover won't sit right, it needs replacing.": "The battery isn't swollen, and its cover sits flat.",
  'Ask which model it is. The 1000 has the OLED screen, the 2000 has an LCD one.': 'Is it the 1000 (OLED) or the 2000 (LCD)?',
  'It reads a UMD, and the UMD door shuts. The PSP Go has no UMD drive.': 'It reads a UMD, and the UMD door shuts (unless it is a PSP Go).',
  'A memory card comes with it. They only fit the Vita and cost a lot by themselves.': 'A memory card comes with it.',
  'It charges with the cable it comes with. The 1000 has its own plug, the 2000 uses micro USB.': 'It charges, and the cable comes with it.',
  'Ask if the clock capacitor has been taken out. It leaks onto the board. Only the last version, 1.6, needs it left in.': 'Has the clock capacitor been removed? (A 1.6 keeps it.)',
  "The hard drive works. It's locked to the console, so you can't just swap in another.": 'The hard drive works.',
  'Check if a hard drive or memory unit comes with it. Some models have very little storage.': 'Does a hard drive or memory unit come with it?',
  'If you want to mod it, find out which board it has first.': 'Do you know which motherboard it has?',
  'The HDMI plug sits firmly in the OUT socket, not the IN one.': 'The HDMI OUT socket (not the IN one) holds the plug firmly.',
  'The first model needs its big power brick.': "If it's the first model, its big power brick comes with it.",
  'It gets to the home screen. It has to go online the first time after a reset.': 'It gets to the home screen.',
  "It reads more than one disc. A tired laser often manages one and not the next.": 'It reads more than one disc.',
  "Check for the digital video socket on the back if you want HDMI later. Later models don't have it.": 'Does it have the digital video socket on the back?',
  'The GamePad comes with it, pairs and charges. It is hard to replace, and has to be the same region.': 'The GamePad comes with it, pairs and charges.',
  'It starts up with no error 160-0103. That one can mean its storage is failing, or only that it needs an update.': 'It starts up without error 160-0103.',
  'Open and shut it slowly. The hinge has no cracks and holds where you leave it.': 'The hinge has no cracks and holds where you leave it.',
  'The L and R buttons work every press. They often go first.': 'The L and R buttons work on every press.',
  'The Joy-Cons click in, charge and stay connected on both sides. On a Lite they are built in.': "The Joy-Cons click in, charge and stay connected on both sides (unless it's a Lite).",
  'It charges, and shows a picture on the TV from its dock. A Lite has no dock and never plays on a TV.': "It charges, and shows a picture on the TV from its dock (unless it's a Lite).",
  "It opens the eShop. A banned console can't.": 'It opens the eShop.',
  'If you want to mod it, check the serial number. Only the early ones can be done without a chip.': 'Could you tell me the start of the serial number?',
  'Ask if the screen is LCD or OLED, and how much storage it has.': 'Is the screen LCD or OLED, and how much storage does it have?',
  'The back screws are not chewed up. If they are, ask what was done inside.': "The back screws aren't chewed up. Has it been opened?",
  'It loads a game and plays for a while without skipping or freezing.': 'It loads a game and plays without skipping or freezing.',
  'A memory card saves and loads in both slots.': 'A memory card works in both slots.',
  'Both controller ports work, with a pad you know is good.': 'Both controller ports work.',
  'If it is the small PS one, its own power adapter comes with it.': 'If it is a PS one, its power adapter comes with it.',
  'It has no disc drive, so check the games you want can be downloaded.': 'Is it the one with no disc drive?',
  'Ask how much storage it has: 512 GB or 1 TB.': 'Is it the 512 GB or the 1 TB one?',
  'A game starts without a flashing red light or a blinking screen.': 'A game starts without a flashing light or blinking screen.',
  'The cartridge tray pushes down, stays down and springs back up.': 'The cartridge tray stays down and springs back up.',
  'The power supply and video lead are the right ones for a UK console.': 'The power supply and video lead come with it.',
  'A game starts first time and the picture is clean.': 'A game starts first time with a clean picture.',
  'It keeps a save after being turned off. The battery for that is in the game.': 'If games come with it, do they still save?',
  'The Jumper Pak or Expansion Pak is fitted under the front lid. It will not start without one.': 'Is the Jumper Pak or Expansion Pak in it?',
  'A game starts first time and the picture and sound are clean.': 'A game starts first time, with clean picture and sound.',
  'It reads a disc. Nintendo no longer repairs the Wii.': 'It reads a disc.',
  'A Wii Remote pairs, and the sensor bar comes with it.': 'A Wii Remote and the sensor bar come with it.',
  'If you want GameCube games, it has controller ports under the flap.': 'Does it have GameCube controller ports?',
  'Its power adapter and video lead come with it.': 'The power adapter and video lead come with it.',
  'With a game running, the screen has no missing lines or bars.': 'With a game running, the screen has no missing lines.',
  'The battery contacts have no white or green crust, and the cover is there.': 'The battery contacts are clean and the cover is there.',
  'Sound comes from the speaker and the headphone socket.': 'Sound works from the speaker and headphones.',
  'L, R and every other button work each time.': 'All the buttons work, including L and R.',
  'On an SP, the label and screen match: only an AGS-101 has the brighter backlit screen.': 'If it is an SP, does the label say AGS-001 or AGS-101?',
  'On an SP, it charges with its charger, and the battery is not swollen.': 'If it is an SP, it charges and the battery is not swollen.',
  'A game starts, and sound works.': 'A game starts with sound.',
  'Both screens light up with no lines, and the touch screen lines up.': 'Both screens are free of lines and the touch screen works.',
  'It reads a DS game, and a Game Boy Advance game in the bottom slot.': 'It reads DS games and Game Boy Advance games.',
  'The hinge has no cracks and holds where you leave it.': 'The hinge has no cracks.',
  'A game starts and the picture and sound are clean.': 'A game starts with clean picture and sound.',
  'The power adapter and video lead come with it. The first and second models need different power adapters and video leads.': 'The power adapter and video lead come with it.',
  'It reads a game disc and plays for a while.': 'It reads a game disc and plays.',
  'It remembers the date after being unplugged. If not, the battery needs replacing and saves in it are lost.': 'Does it remember the date after being unplugged?',
  'The lid shuts properly and the video lead comes with it.': 'The lid shuts and the video lead comes with it.',
  'It reads a game disc and keeps playing without resetting.': 'It reads a game and does not reset while playing.',
  'A memory card (VMU) saves, if one comes with it.': 'Does a memory card (VMU) come with it, and does it save?',
  'The fan runs and nothing overheats.': 'The fan runs.',
};

// Names that read oddly in a sentence. The list names stay, as saved ticks are filed under them.
const SAID_AS: Record<string, string> = { 'DSi or 3DS': '3DS or DSi', 'Series X': 'Xbox Series X', 'Series S': 'Xbox Series S', DS: 'DS or DS Lite' };

/** The message for the seller: the checks still to do, one to a line. */
export const sellerMessage = (name: string, left: string[]) =>
  [`Before I buy it, can we check these (${SAID_AS[name] ?? name}):`, ...left.map((check) => `- ${ASK[check] ?? check}`)].join('\n');

export const CHECKS: { name: string; checks: string[] }[] = [
  // iFixit PlayStation troubleshooting, en.wikipedia.org/wiki/PlayStation_models
  { name: 'PS1', checks: ['It loads a game and plays for a while without skipping or freezing.', 'A memory card saves and loads in both slots.', 'Both controller ports work, with a pad you know is good.', 'If it is the small PS one, its own power adapter comes with it.'] },
  { name: 'PS2', checks: ['It reads a DVD game and a CD game (the ones with a blue disc). The laser can lose one and keep the other.', 'Both controller ports and both memory card slots work.', 'The disc tray opens and shuts by itself, or the lid clicks shut on a slim.'] },
  { name: 'PS3', checks: ['It runs a game for a while without going off or flashing a yellow light.', 'It reads a game disc, not only games on the hard drive.', 'Ask which model it is. Only some early ones play PS2 games.', 'If you want to mod it, ask for the model number and the system version first.'] },
  { name: 'PS4', checks: ['The HDMI plug sits firmly and the picture never cuts out.', 'It takes a disc, reads it and gives it back.', 'The fan is not roaring on the menu.', 'If you want to mod it, ask for the system version first.'] },
  { name: 'PS5', checks: ['The HDMI plug sits firmly and the picture never cuts out.', 'Check whether it has a disc drive, and that it reads a disc.', 'If it is the first model, the stand and its screw are there. The Slim and Pro come without an upright stand.', 'The sticks on the controller stay still when nobody touches them.'] },
  { name: 'PSP', checks: ["The battery is flat. If it's swollen or the cover won't sit right, it needs replacing.", 'It reads a UMD, and the UMD door shuts. The PSP Go has no UMD drive.', "The stick doesn't drift.", 'It reads a memory card.'] },
  { name: 'PS Vita', checks: ['Ask which model it is. The 1000 has the OLED screen, the 2000 has an LCD one.', 'A memory card comes with it. They only fit the Vita and cost a lot by themselves.', 'The front touch screen and the back touch pad both work.', 'It charges with the cable it comes with. The 1000 has its own plug, the 2000 uses micro USB.'] },
  { name: 'Xbox', checks: ['Ask if the clock capacitor has been taken out. It leaks onto the board. Only the last version, 1.6, needs it left in.', 'It reads a game disc and the tray opens every time.', "The hard drive works. It's locked to the console, so you can't just swap in another.", 'The controller plugs still have their breakaway ends.'] },
  { name: 'Xbox 360', checks: ['It runs a game for a while with no red lights.', 'The tray opens and it reads a game disc.', 'Check if a hard drive or memory unit comes with it. Some models have very little storage.', 'If you want to mod it, find out which board it has first.'] },
  { name: 'Xbox One', checks: ['The HDMI plug sits firmly in the OUT socket, not the IN one.', 'It reads a disc.', 'The first model needs its big power brick.', 'It gets to the home screen. It has to go online the first time after a reset.'] },
  { name: 'Series X', checks: ['The HDMI plug sits firmly and the picture never cuts out.', 'Check whether it has a disc drive, and that it reads a disc.', 'The fan on top is not rattling.', 'It gets to the home screen. It has to go online the first time after a reset.'] },
  // en.wikipedia.org/wiki/Xbox_Series_X_and_Series_S
  { name: 'Series S', checks: ['It has no disc drive, so check the games you want can be downloaded.', 'Ask how much storage it has: 512 GB or 1 TB.', 'The HDMI plug sits firmly and the picture never cuts out.', 'It gets to the home screen. It has to go online the first time after a reset.'] },
  // iFixit NES troubleshooting
  { name: 'NES', checks: ['A game starts without a flashing red light or a blinking screen.', 'The cartridge tray pushes down, stays down and springs back up.', 'Both controller ports work, with a pad you know is good.', 'The power supply and video lead are the right ones for a UK console.'] },
  // iFixit Super Nintendo troubleshooting
  { name: 'SNES', checks: ['A game starts first time and the picture is clean.', 'Both controller ports work, with a pad you know is good.', 'It keeps a save after being turned off. The battery for that is in the game.', 'The power supply and video lead come with it.'] },
  // en.wikipedia.org/wiki/Nintendo_64_accessories, iFixit N64 troubleshooting
  { name: 'Nintendo 64', checks: ['The Jumper Pak or Expansion Pak is fitted under the front lid. It will not start without one.', 'The controller stick goes back to the middle and is not floppy.', 'All four controller ports work.', 'A game starts first time and the picture and sound are clean.'] },
  { name: 'GameCube', checks: ["It reads more than one disc. A tired laser often manages one and not the next.", 'All four controller ports work, and both memory card slots.', "Check for the digital video socket on the back if you want HDMI later. Later models don't have it.", 'The controller sticks go back to the middle.'] },
  // Nintendo support for the Wii, Which Model Is It?
  { name: 'Wii', checks: ['It reads a disc. Nintendo no longer repairs the Wii.', 'A Wii Remote pairs, and the sensor bar comes with it.', 'If you want GameCube games, it has controller ports under the flap.', 'Its power adapter and video lead come with it.'] },
  { name: 'Wii U', checks: ['The GamePad comes with it, pairs and charges. It is hard to replace, and has to be the same region.', 'It starts up with no error 160-0103. That one can mean its storage is failing, or only that it needs an update.', 'It reads a disc.', "The GamePad's touch screen, sticks and speakers all work."] },
  // iFixit Game Boy and Game Boy Color troubleshooting
  { name: 'Game Boy', checks: ['With a game running, the screen has no missing lines or bars.', 'The battery contacts have no white or green crust, and the cover is there.', 'Sound comes from the speaker and the headphone socket.', 'Every button works each time.'] },
  // iFixit Game Boy Advance troubleshooting, en.wikipedia.org/wiki/Game_Boy_Advance_SP
  { name: 'Game Boy Advance', checks: ['L, R and every other button work each time.', 'On an SP, the label and screen match: only an AGS-101 has the brighter backlit screen.', 'On an SP, it charges with its charger, and the battery is not swollen.', 'A game starts, and sound works.'] },
  // iFixit DS and DS Lite troubleshooting
  { name: 'DS', checks: ['The hinge has no cracks and holds where you leave it.', 'Both screens light up with no lines, and the touch screen lines up.', 'It reads a DS game, and a Game Boy Advance game in the bottom slot.', 'It charges, the charger comes with it and the battery is not swollen.'] },
  { name: 'DSi or 3DS', checks: ['Open and shut it slowly. The hinge has no cracks and holds where you leave it.', 'The L and R buttons work every press. They often go first.', 'The touch screen lines up in every corner.', 'Neither screen is yellow, scratched or marked by the other one.', 'It reads a game card and an SD card.'] },
  { name: 'Switch', checks: ['The sticks stay still in the controller test in System Settings.', 'The Joy-Cons click in, charge and stay connected on both sides. On a Lite they are built in.', 'It charges, and shows a picture on the TV from its dock. A Lite has no dock and never plays on a TV.', "It opens the eShop. A banned console can't.", 'If you want to mod it, check the serial number. Only the early ones can be done without a chip.'] },
  { name: 'Switch 2', checks: ["It opens the eShop. A banned console can't.", 'Both Joy-Con 2 hold on firmly and come off with the button.', 'The sticks stay still in the controller test in System Settings.', 'It shows a picture on the TV from its own dock.'] },
  // iFixit Genesis troubleshooting, en.wikipedia.org/wiki/Sega_Genesis
  { name: 'Mega Drive', checks: ['A game starts and the picture and sound are clean.', 'Both controller ports work, with a pad you know is good.', 'The power adapter and video lead come with it. The first and second models need different power adapters and video leads.'] },
  // iFixit Saturn troubleshooting; the console battery is in cards.ts too
  { name: 'Saturn', checks: ['It reads a game disc and plays for a while.', 'It remembers the date after being unplugged. If not, the battery needs replacing and saves in it are lost.', 'Both controller ports work, with a pad you know is good.', 'The lid shuts properly and the video lead comes with it.'] },
  // iFixit Dreamcast troubleshooting
  { name: 'Dreamcast', checks: ['It reads a game disc and keeps playing without resetting.', 'All four controller ports work.', 'A memory card (VMU) saves, if one comes with it.', 'The fan runs and nothing overheats.'] },
  { name: 'Steam Deck', checks: ['Ask if the screen is LCD or OLED, and how much storage it has.', 'The sticks, both trackpads and all four back buttons work in the controller test.', 'It charges, and the battery lasts through a game.', 'It reads a microSD card.', 'The back screws are not chewed up. If they are, ask what was done inside.'] },
];
