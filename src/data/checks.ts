/** The Buyer's Check's lists (/checker/): what to look at before buying each console used. */
export const EVERY = [
  'Ask for a photo of it switched on, taken today.',
  'It turns on and stays on for ten minutes, with no odd noises.',
  'The power supply is the right one and comes with it.',
  "The seller has signed out of their account, or it's been reset.",
  'It goes online. If it says the console is banned, that stays with the console.',
  "The region is one you're happy with. Older consoles only play games from their own region.",
];

/** The lines above that are written to the buyer, as the buyer would put them to the seller. */
export const ASK: Record<string, string> = {
  'Ask for a photo of it switched on, taken today.': 'Could you send a photo of it switched on, taken today?',
  "The seller has signed out of their account, or it's been reset.": "If there's an account on it, you've signed out or reset it.",
  'It goes online. If it says the console is banned, that stays with the console.': "If it goes online, it isn't banned.",
  "The region is one you're happy with. Older consoles only play games from their own region.": 'Which region is it?',
  'It reads a DVD game and a CD game (the ones with a blue disc). The laser can lose one and keep the other.': 'It reads both a DVD game and a CD game (blue disc).',
  'Ask which model it is. Only some early ones play PS2 games.': 'Which model is it?',
  'If you want to mod it, ask for the model number and the system version first.': 'What are the model number and system version?',
  'If you want to mod it, ask for the system version first.': 'Which system version is it on?',
  'Check whether it has a disc drive, and that it reads a disc.': 'Does it have a disc drive? If so, does it read a disc?',
  'The stand and its screw are there.': 'The stand and its screw come with it.',
  "The battery is flat. If it's swollen or the cover won't sit right, it needs replacing.": "The battery isn't swollen, and its cover sits flat.",
  'Ask which model it is. The 1000 has the OLED screen, the 2000 has an LCD one.': 'Is it the 1000 (OLED) or the 2000 (LCD)?',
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
  'It starts up with no error 160-0103. That one usually means its storage is failing.': 'It starts up without error 160-0103.',
  'Open and shut it slowly. The hinge has no cracks and holds where you leave it.': 'The hinge has no cracks and holds where you leave it.',
  'The L and R buttons work every press. They often go first.': 'The L and R buttons work on every press.',
  "It opens the eShop. A banned console can't.": 'It opens the eShop.',
  'If you want to mod it, check the serial number. Only the early ones can be done without a chip.': 'Could you tell me the start of the serial number?',
  'Ask if the screen is LCD or OLED, and how much storage it has.': 'Is the screen LCD or OLED, and how much storage does it have?',
  'The back screws are not chewed up. If they are, ask what was done inside.': "The back screws aren't chewed up. Has it been opened?",
};

// Names that read oddly in a sentence. The list names stay, as saved ticks are filed under them.
const SAID_AS: Record<string, string> = { 'DSi or 3DS': '3DS or DSi', 'Series X': 'Xbox Series X' };

/** The message for the seller: the checks still to do, one to a line. */
export const sellerMessage = (name: string, left: string[]) =>
  [`Before I buy it, can we check these (${SAID_AS[name] ?? name}):`, ...left.map((check) => `- ${ASK[check] ?? check}`)].join('\n');

export const CHECKS: { name: string; checks: string[] }[] = [
  { name: 'PS2', checks: ['It reads a DVD game and a CD game (the ones with a blue disc). The laser can lose one and keep the other.', 'Both controller ports and both memory card slots work.', 'The disc tray opens and shuts by itself, or the lid clicks shut on a slim.'] },
  { name: 'PS3', checks: ['It runs a game for a while without going off or flashing a yellow light.', 'It reads a game disc, not only games on the hard drive.', 'Ask which model it is. Only some early ones play PS2 games.', 'If you want to mod it, ask for the model number and the system version first.'] },
  { name: 'PS4', checks: ['The HDMI plug sits firmly and the picture never cuts out.', 'It takes a disc, reads it and gives it back.', 'The fan is not roaring on the menu.', 'If you want to mod it, ask for the system version first.'] },
  { name: 'PS5', checks: ['The HDMI plug sits firmly and the picture never cuts out.', 'Check whether it has a disc drive, and that it reads a disc.', 'The stand and its screw are there.', 'The sticks on the controller stay still when nobody touches them.'] },
  { name: 'PSP', checks: ["The battery is flat. If it's swollen or the cover won't sit right, it needs replacing.", 'It reads a UMD, and the UMD door shuts.', "The stick doesn't drift.", 'It reads a memory card.'] },
  { name: 'PS Vita', checks: ['Ask which model it is. The 1000 has the OLED screen, the 2000 has an LCD one.', 'A memory card comes with it. They only fit the Vita and cost a lot by themselves.', 'The front touch screen and the back touch pad both work.', 'It charges with the cable it comes with. The 1000 has its own plug, the 2000 uses micro USB.'] },
  { name: 'Xbox', checks: ['Ask if the clock capacitor has been taken out. It leaks onto the board. Only the last version, 1.6, needs it left in.', 'It reads a game disc and the tray opens every time.', "The hard drive works. It's locked to the console, so you can't just swap in another.", 'The controller plugs still have their breakaway ends.'] },
  { name: 'Xbox 360', checks: ['It runs a game for a while with no red lights.', 'The tray opens and it reads a game disc.', 'Check if a hard drive or memory unit comes with it. Some models have very little storage.', 'If you want to mod it, find out which board it has first.'] },
  { name: 'Xbox One', checks: ['The HDMI plug sits firmly in the OUT socket, not the IN one.', 'It reads a disc.', 'The first model needs its big power brick.', 'It gets to the home screen. It has to go online the first time after a reset.'] },
  { name: 'Series X', checks: ['The HDMI plug sits firmly and the picture never cuts out.', 'It reads a disc.', 'The fan on top is not rattling.', 'It gets to the home screen. It has to go online the first time after a reset.'] },
  { name: 'GameCube', checks: ["It reads more than one disc. A tired laser often manages one and not the next.", 'All four controller ports work, and both memory card slots.', "Check for the digital video socket on the back if you want HDMI later. Later models don't have it.", 'The controller sticks go back to the middle.'] },
  { name: 'Wii U', checks: ['The GamePad comes with it, pairs and charges. It is hard to replace, and has to be the same region.', 'It starts up with no error 160-0103. That one usually means its storage is failing.', 'It reads a disc.', "The GamePad's touch screen, sticks and speakers all work."] },
  { name: 'DSi or 3DS', checks: ['Open and shut it slowly. The hinge has no cracks and holds where you leave it.', 'The L and R buttons work every press. They often go first.', 'The touch screen lines up in every corner.', 'Neither screen is yellow, scratched or marked by the other one.', 'It reads a game card and an SD card.'] },
  { name: 'Switch', checks: ['The sticks stay still in the controller test in System Settings.', 'The Joy-Cons click in, charge and stay connected on both sides.', 'It charges, and shows a picture on the TV from its dock.', "It opens the eShop. A banned console can't.", 'If you want to mod it, check the serial number. Only the early ones can be done without a chip.'] },
  { name: 'Switch 2', checks: ["It opens the eShop. A banned console can't.", 'Both Joy-Con 2 hold on firmly and come off with the button.', 'The sticks stay still in the controller test in System Settings.', 'It shows a picture on the TV from its own dock.'] },
  { name: 'Steam Deck', checks: ['Ask if the screen is LCD or OLED, and how much storage it has.', 'The sticks, both trackpads and all four back buttons work in the controller test.', 'It charges, and the battery lasts through a game.', 'It reads a microSD card.', 'The back screws are not chewed up. If they are, ask what was done inside.'] },
];
