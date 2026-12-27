/**
 * What's Wrong? (/wrong/): what a console's light, beep or error code means, and what to try first.
 * Each entry was checked against the maker's support pages or two repair sources (iFixit, ConsoleMods,
 * Wikipedia and the like). Never suggest opening a power supply, or heating a board to "fix" it.
 */
export interface Fault {
  id: string;
  /** What the console does, or the code it shows: the words on its button. */
  sign: string;
  /** What can be typed to find it. */
  codes: string[];
  means: string;
  try: string[];
  fix: string;
}

type Row = [id: string, sign: string, means: string, tries: string[], fix: string, ...codes: string[]];

const list = (id: string, name: string, rows: Row[]) => ({
  id,
  name,
  faults: rows.map(([id, sign, means, tries, fix, ...codes]): Fault => ({ id, sign, means, try: tries, fix, codes })),
});

const OFF = 'Turn it off, unplug it for a few minutes, then start it again.';
const AIR = 'Turn it off and let it cool, then give it space and clear dust from the vents.';
const UPDATE = 'Install the latest system update.';
const OFTEN_OK = 'Easy to try at home; if you are buying, ask to see it working first.';
const BOARD = 'This is a fault on the main board that needs skilled repair; if you are buying, price it as broken.';
const DRIVE = 'Cleaning is easy at home, but a worn drive or laser needs opening up; if you are buying, test it with a disc.';
const SEND = 'If it comes back it needs a repair shop or the maker; if you are buying, price it as broken.';

const XBOX_OFFLINE = 'On the "Something went wrong" screen choose Troubleshoot, then try an offline update from a USB stick.';
const XBOX_RESET = 'Last, reset it but keep games and apps. Accounts and saves that are not in the cloud can be lost.';
const X_RESTART = 'Hold the Xbox button for 10 seconds to turn it off, unplug it for a minute, then start it.';
const XBOX_UPDATE = [X_RESTART, XBOX_OFFLINE, XBOX_RESET];
const RING = ' Towels, heat guns and ovens can seem to work, but the fault comes back: it is inside the chip.';
const SECONDARY = 'Check the code again: keep holding the small pairing button and press eject four times. Four lights means 0.';

const PS_SAFE = 'Start Safe Mode: with it off, hold the power button until the second beep.';
const PS_REBUILD = 'In Safe Mode choose Rebuild Database. It does not delete games or saves.';
const PS_WIPE = 'Last, back up your saves, then initialise or reset it. That erases everything on it.';

const WII_PSU = 'Unplug the power adapter from the wall and the console for 2 minutes, then plug it back.';
const DISC = 'Try another disc, and wipe the faulty one from the middle outwards.';

export const CONSOLES = [
  // support.xbox.com/en-US/help/xbox-360/console/check-power-supply, ifixit.com/Wiki/Xbox_360_Troubleshooting,
  // free60.org/System-Software/Error_Codes, en.wikipedia.org/wiki/Xbox_360_technical_problems. The four digit codes are
  // community diagnostics (x36o.wordpress.com, xboxerrors.blogspot.com), not Microsoft's.
  list('x360', 'Xbox 360', [
    ['one-red', 'One red light and an E code', 'A hardware error. The code on the TV says more, so look for it below.', [OFF, 'Unplug USB devices and accessories, then take off the hard drive and try again.'], 'Depends on the code: some are a loose drive or accessory, others are the main board.'],
    ['two-red', 'Two red lights', 'It is too hot.', [AIR, 'Keep it out of closed cabinets and away from heaters.'], 'Usually easy at home; if it still overheats when cool and clear, the fan or cooling needs opening up.'],
    ['three-red', 'Three red lights', 'The "red ring": a general hardware fault in the console or its power supply, most often the graphics chip.', ['Look at the light on the power supply: red, flashing orange or no light points to the supply.', 'Unplug the accessories and hard drive, then try again.', 'Read the four digit code: keep holding the small pairing button, press eject four times and count the flashing lights (four means 0).'], `Usually not worth it unless the code points to the power supply; if you are buying, price it as dead.${RING}`],
    ['four-red', 'Four red lights', 'It usually cannot find the video cable.', ['Push the AV cable in firmly at both ends.', 'Try another AV cable.'], 'Usually just the cable; if a good one changes nothing, treat it as a board fault.'],
    ['blink-red', 'Slim or E: power light flashing red', 'It is too hot. These models have one light instead of the ring.', [AIR, 'Do not use it again until it has cooled down.'], OFTEN_OK],
    ['solid-red', 'Slim or E: power light solid red', 'A hardware error: with an E code on screen look that up, without one it is as serious as three red lights.', [OFF, 'Unplug accessories and the hard drive, then try again.'], 'Often a board fault; if you are buying, price it as broken unless it shows a minor code.'],
    ['brick', 'Power supply light red, flashing orange or off', 'The power supply may have failed, or has shut itself down to cool.', ['Unplug it and leave it to cool for 30 minutes.', 'Plug it straight into a wall socket, not an extension with surge protection.'], 'Easy: swap the whole supply for the right one, and never open it.'],
    ['e68', 'E68', 'Repair guides disagree: something may be drawing too much power, or the hard drive failed to start.', ['Remove the hard drive and every USB device, then start it.', 'Add them back one at a time.'], 'Easy if a part you can unplug is to blame; if not, it is a board or drive fault.', 'E68'],
    ['e71', 'E71', 'Usually a system (dashboard) update that did not go through.', [OFF, 'Hold the small pairing button while you turn it on, which clears a failed update.'], 'Sometimes fixed that way; if not, it needs repair, so price it as broken.', 'E71'],
    ['e73', 'E73', 'A hardware error, usually the network chip or the chip next to it on the board (the southbridge).', [OFF, 'Unplug the network cable and all accessories, then try again.'], BOARD, 'E73'],
    ['e74', 'E74', 'Usually the graphics chip or its connection to the board, close kin of the red ring. It can also be the AV cable.', ['Try another AV or HDMI cable.', OFF], `Usually not worth it.${RING}`, 'E74', '1022'],
    ['e79', 'E79', 'It could not load the system, usually because of the hard drive.', ['Remove the hard drive and start it.', 'If it then starts, the drive is at fault. Replacing or formatting it loses the saves on it.'], 'Often easy, as the drive unclips; ask a seller whether it starts without it.', 'E79'],
    ['0001', 'Three red lights, code 0001 or 0002', 'People report these as power faults. 0001 is very often the power supply; for 0002 they disagree, and it may be the board.', [SECONDARY, 'Try a known good power supply of the right kind.'], 'Easy if a new supply cures it; if not, it needs board repair.', '0001', '0002'],
    ['0003', 'Three red lights, code 0003', 'People report a power fault, in the supply or on the main board.', [SECONDARY, 'Try a known good power supply of the right kind.'], BOARD, '0003'],
    ['0022', 'Three red lights, code 0022', 'People report that the processor or graphics chip is not starting up properly.', [SECONDARY, OFF], `${BOARD}${RING}`, '0022'],
    ['0102', 'Three red lights, code 0102 or 0110', 'People report the graphics chip, the memory or their solder joints: 0110 points to the memory.', [SECONDARY, OFF], `Usually not worth it.${RING}`, '0102', '0110'],
  ]),
  // support.xbox.com/en-US/help/errors/ and /help/hardware-network/console/. What E100, E105 and E106 point to
  // is from community notes (github.com/TorusHyperV/XboxOne-E-err-Codes), not from Microsoft.
  list('xone', 'Xbox One and Series', [
    ['e1xx', 'E100, E101 or E102', 'A system update did not finish. People report that E100 can also mean the disc drive is missing, unplugged or failed.', XBOX_UPDATE, 'Often fixed at home; if a reset and offline update fail, it needs repair.', 'E100', 'E101', 'E102'],
    ['e105', 'E105 or E106', 'It could not start properly. People report it is often the hard drive or the files on it (or the built in memory), not just an update.', XBOX_UPDATE, 'Sometimes fixed at home; if it comes back, price it as broken.', 'E105', 'E106'],
    ['e2xx', 'E200, E203, E204 or E206 to E208', 'It failed to start or to update. There is no reliable published meaning for most of these.', XBOX_UPDATE, 'Try the free steps first; if you are buying, treat a repeating code as broken.', 'E200', 'E203', 'E204', 'E206', 'E207', 'E208'],
    ['no-power', 'Will not turn on', 'No power is reaching it, or the power supply has tripped or failed.', ['Unplug it from the wall and the console for at least 10 seconds, then reconnect.', 'Try another wall socket and, if you can, another lead.'], 'Original Xbox One supplies are a separate box you can swap; on other models it needs a repair.'],
    ['turns-off', 'Turns itself off', 'Usually overheating, sometimes the power supply.', [AIR, 'Plug it straight into a wall socket.', UPDATE], 'Often just dust or space; if it still cuts out, it needs repair.'],
  ]),
  // ifixit.com/Wiki/PlayStation_2_Troubleshooting, gamedeveloper.com (PS2 disc read error class action)
  list('ps2', 'PS2', [
    ['disc', '"Disc read error"', 'It cannot read the disc: the disc, a dirty lens or a tired laser.', [DISC, 'Try both a DVD game and a CD game if you have them.'], DRIVE],
  ]),
  // ifixit.com/Wiki/PlayStation_3_Troubleshooting, Sony's PS3 safety guide (the red and green lights)
  list('ps3', 'PS3', [
    ['ylod', 'Yellow light, then flashing red', 'The "yellow light of death": a hardware fault, usually on the main board, sometimes the power supply. Often three beeps come with it.', ['Unplug it and leave it for a while, then try once more.', 'If it starts, back up your saves straight away.'], 'Usually not worth it, and reheating the board tends not to last; if you are buying, price it as dead.'],
    ['red-green', 'Flashing red and green in turn', 'It is too hot.', [AIR, 'Do not use it in a closed cabinet.'], OFTEN_OK],
    ['red', 'Flashing red light', 'Often overheating, but it can also be a hardware fault.', [AIR, 'Unplug it for a few minutes, then try again.'], 'Cooling is worth trying; if it flashes again straight from cold, price it as broken.'],
  ]),
  // playstation.com/en-gb/support/error-codes/ps4/ and /support/hardware/ps5-ps4-power-indicator-lights/
  list('ps4', 'PS4', [
    ['blue', 'Blue light pulses, then off', 'It is failing to start: software, the hard drive or the power supply.', ['Hold power for 7 seconds, unplug it for 3 minutes, then try again.', PS_SAFE, PS_REBUILD], 'A hard drive is a fairly easy swap; a supply or board fault needs a repair shop.'],
    ['frozen', 'Blue light stays, or white light keeps blinking', 'The console has frozen while starting.', ['Unplug it, wait 3 minutes and turn it on again.', PS_SAFE, 'Reinstall the system software from Safe Mode. This erases everything on it.'], 'Often fixed by software; if not, it needs repair.'],
    ['no-picture', 'White light, but no picture', 'The console is on. The fault is in the cable, the TV setting or the console\'s HDMI side.', ['Try another HDMI cable, TV input and TV.', 'With it off, hold power until the second beep and choose Change Resolution.'], 'A cable is cheap; a broken HDMI port needs soldering.'],
    ['red', 'Red light pulsing', 'It is too hot.', [AIR, 'Start it again only once it is cool.'], 'Usually dust; if it still overheats, it needs a clean inside.'],
    ['34878', 'CE-34878-0: the game crashes', 'An error in the game or app.', ['Update the console and the game, then restart.', 'If a PlayStation Camera is plugged in, unplug it and restart.', PS_WIPE], 'Usually software; if many games crash, or it happens straight away, it needs repair.', 'CE-34878-0'],
    ['30005', 'CE-30005-8: drive error', 'It had trouble reading the hard drive or the disc drive.', ['Eject the disc and check it for dirt or scratches.', PS_REBUILD], 'A hard drive is a fairly easy swap, a disc drive is not; ask a seller to play a disc.', 'CE-30005-8'],
    ['36329', 'CE-36329-3: system software error', 'Something went wrong in the system software.', [UPDATE, 'If you cannot reach Settings, update from Safe Mode.', PS_WIPE], 'Usually software; if it returns after a reset, it needs repair.', 'CE-36329-3'],
    ['update', 'SU code: update failed', 'The system software update did not install.', ['Try again with a steady connection.', 'Update from Safe Mode, over the internet or from a USB stick.'], 'Usually easy; a repeated failure can mean a bad hard drive.', 'SU-30746-0', 'SU-42481-9', 'SU-30625-6'],
    ['su-file', 'SU-41350-3 or SU-30645-8: update not recognised', 'It does not recognise the system software update file.', ['Use a wired internet connection if you can, delete the update file from Notifications and try again.', 'Start Safe Mode and update the system software from there.', 'Last, update from a USB stick in Safe Mode, with the file and folders PlayStation gives.'], OFTEN_OK, 'SU-41350-3', 'SU-30645-8'],
    ['34335', 'CE-34335-8: no hard drive', 'It cannot find a hard drive.', ['Unplug it and check the hard drive is fitted and pushed home.'], 'Easy if the drive is just loose or missing; a new one needs the system software installed again.', 'CE-34335-8'],
    ['disc', 'CE-35918-6 or CE-32921-7: cannot read disc', 'It cannot read the disc.', [DISC, 'Try a DVD or Blu-ray film to see if the drive reads anything.'], DRIVE, 'CE-35918-6', 'CE-32921-7'],
    ['corrupt', 'CE-32930-7: damaged download', 'Downloaded data on the hard drive is probably damaged.', ['Delete the download and get it again.', PS_REBUILD], 'Usually easy; if it keeps happening, suspect the hard drive.', 'CE-32930-7'],
  ]),
  // playstation.com/en-gb/support/error-codes/ps5/
  list('ps5', 'PS5', [
    ['frozen', 'Blue light stays, or white light keeps blinking', 'The console has frozen while starting.', ['Unplug it, wait 3 minutes and turn it on again.', PS_SAFE, 'Reinstall the system software from Safe Mode. This erases everything on it.'], SEND],
    ['no-picture', 'White light, but no picture', 'The console is on. The fault is in the cable, the TV setting or the console.', ['Try another HDMI cable, TV input and TV.', 'With it off, hold power until the second beep and choose Change Video Output.'], 'A cable is cheap; a broken HDMI port needs soldering.'],
    ['turns-off', 'Turns off straight after turning on', 'A power or hardware fault.', ['Plug it straight into a wall socket, with another lead if you can.'], SEND],
    ['108255', 'CE-108255-1: the game crashes', 'An error in the game or app.', ['Update the game and the console.', 'Delete the game and install it again.'], 'Usually software; if every game does it, price it as suspect.', 'CE-108255-1'],
    ['107750', 'CE-107750-0: error while playing', 'The game hit an error.', ['Unplug it for 5 minutes, then update the game and console.', 'Delete the game and install it again.', PS_REBUILD], 'Usually software; a full reset erases the console and is the last step.', 'CE-107750-0'],
    ['100095', 'CE-100095-5: the game will not start', 'There was a problem starting the game or app.', ['Delete it, then install it again and leave the console on until it finishes.'], OFTEN_OK, 'CE-100095-5'],
    ['108262', 'CE-108262-9 or CE-106485-4: cannot read data', 'It had trouble reading the system software or a game\'s data.', [UPDATE, 'Delete the game and install it again.', PS_REBUILD], 'Often software; if it keeps coming back, the storage may be failing.', 'CE-108262-9', 'CE-106485-4'],
    ['disc', 'CE-100005-6 or CE-110538-8: cannot read disc', 'It could not read the disc.', ['Wipe the disc from the middle outwards and check for scratches.', 'Delete the game, then install it again from the disc.', 'Try another disc.'], DRIVE, 'CE-100005-6', 'CE-110538-8'],
    ['space', 'CE-100028-1: not enough space', 'The storage is full. Nothing is broken.', ['Delete games you can download again, from Settings, Storage.'], 'Easy at home.', 'CE-100028-1'],
    ['usb', 'CE-100006-7 or CE-109737-7: USB drive not recognised', 'It cannot use the USB or external drive.', ['Try another USB port and cable.', 'Try the drive on a computer. Formatting it erases what is on it.'], 'Usually the drive or cable rather than the console.', 'CE-100006-7', 'CE-109737-7'],
  ]),
  // Nintendo support (en-americas-support.nintendo.com)
  list('wii', 'Wii', [
    ['no-power', 'No light, or a red light flashing, and will not start', 'The power adapter may have tripped or failed, or the console has.', [WII_PSU, 'Unplug accessories and try another wall socket.'], 'Try a replacement adapter; if that does nothing, the console needs replacing.'],
    ['disc', 'Cannot read the disc', 'The disc, or the drive. A disc from another region will not play.', [DISC, 'Turn it off for 30 seconds and try again.'], DRIVE],
    ['blank', 'Blank screen on the TV', 'Usually the TV input or cable, or a picture setting the TV cannot show.', ['Check the TV input and that the light on the Wii is on.', 'Take out accessories and use the standard AV cable.'], OFTEN_OK],
    ['freeze', 'Freezes or locks up', 'The game, something plugged in, or a fault in the console.', ['Unplug USB devices and restart.', 'Clean the disc and try another game.'], 'If it freezes in every game, price it as faulty.'],
  ]),
  // Nintendo support and wiiubrew.org/wiki/Error_Codes
  list('wiiu', 'Wii U', [
    ['no-power', 'No light and will not start', 'No power: the adapter or the console.', [WII_PSU, 'Try another socket, and another adapter if you have one.'], 'A new adapter is easy; if it still does nothing, price it as dead.'],
    ['red-flash', 'Red light flashing when you press power', 'Nintendo says a console doing this needs replacing.', [WII_PSU], 'Usually not worth it; if you are buying, price it as dead.'],
    ['blank', 'Blank TV screen', 'Often the TV input or cable, but the console may be frozen.', ['Turn on the TV first, pick the right input, then the Wii U.', 'Try another video cable.'], 'Cheap if it is the cable; a frozen console needs more than that.'],
    ['disc', '150-1031 or 150-2031: cannot read disc', 'It could not read the disc.', [DISC, 'Delete the game\'s update data and try again.'], DRIVE, '150-1031', '150-2031'],
    ['0103', '160-0103 or 160-1709', 'A fault in the built-in memory or a system that is out of date. The memory is often damaged.', ['Turn it off, unplug any USB drive and try again.', UPDATE], 'If it happens without a USB drive, the console is usually not worth repairing.', '160-0103', '160-1709'],
    ['1710', '160-1710', 'Damaged data in the built-in memory.', ['Restart it a few times and see whether it returns.'], 'If it returns, the console has a fault that is usually not worth repairing.', '160-1710'],
    ['1400', '160-1400: disc drive', 'An error involving the disc drive.', [UPDATE, 'Take out the disc and restart.'], 'If it stays, the drive needs repair; if you are buying, test it with a disc.', '160-1400'],
    ['2203', '160-2203: problem with system memory', 'The data for the game or app you were running may be damaged.', ['Delete that game\'s data, including updates, and install it again. Deleting save data loses progress.'], 'Often fixed at home, if you can still get the game again. If it stays, it can be the console, and Nintendo no longer repairs the Wii U.', '160-2203'],
    ['gamepad', '165-3000: GamePad loses connection', 'The GamePad lost its link to the console.', ['Charge the GamePad and bring it closer to the console.', 'Turn off any other Wii U nearby.'], OFTEN_OK, '165-3000'],
  ]),
  // Nintendo support (answers 452, 655, 747, 652); the pop is from iFixit's answers and forum reports
  list('3ds', '3DS and 2DS', [
    ['black', 'Blue light, but black screens', 'It is stuck or has a screen or board fault. On a 2DS, the sleep switch may be on.', ['On a 2DS, push the sleep switch fully left.', 'Hold power until it turns off (more than 10 seconds), then turn it on.', 'Charge it for a while, take out the game card and try again.'], 'If it stays black it needs repair, and Nintendo now services only the New 2DS XL.'],
    ['pop', 'Blue light flashes, a pop, then off', 'People report a short: often a torn screen cable at the hinge, or a blown fuse on the board.', ['Charge it fully, then press power once.'], 'It needs repair, and Nintendo no longer services most 3DS models; if you are buying, price it as broken.'],
    ['error', '"An error has occurred" on screen', 'The system or a game crashed.', ['Hold power until it turns off, then turn it on.', UPDATE], 'Once is nothing; if it keeps coming back, the SD card or console may be at fault.'],
    ['sd', 'SD card could not be read', 'The SD card is loose, damaged or not being read.', ['Turn it off, then take the card out and put it back.', 'Try another card. Copy your files off first: formatting erases them.'], 'Usually just the card.'],
    ['card', 'Game card not recognised', 'The game card, its region or the card slot.', ['Turn it off and reseat the card.', 'Try another game.'], 'One bad game is the card; every game failing means the slot, which needs repair.'],
  ]),
  // Nintendo support, ifixit.com/Troubleshooting/Nintendo_Switch. The colour screens are what repairers report.
  list('switch', 'Switch', [
    ['solid', 'Orange, blue or other plain colour screen', 'People report these when the console has crashed or frozen. One that keeps coming back can be a hardware fault.', ['Hold power for at least 12 seconds, then turn it on.', UPDATE], 'Once is usually nothing; if the colour screen stays or returns, price it as broken.'],
    ['black', 'Black screen, or will not turn on', 'Often a flat or stuck battery, the charger, the screen or a board fault.', ['Unplug the official charger at both ends for 30 seconds, then charge for at least 30 minutes.', 'Hold power for 30 seconds, then turn it on again.', 'Put it in the dock: a picture on the TV points to the screen.'], 'A battery or screen can be replaced with care; no picture either way can mean board repair.'],
    ['2101-1', '2101-0001', 'A system error. If it stays, it is usually hardware.', ['Restart it, holding power for 12 seconds if it is stuck.', UPDATE, 'Take out the microSD card.'], SEND, '2101-0001'],
    ['2162', '2162-0002', 'The system hit an error and stopped.', ['Restart it, holding power for 12 seconds if it is stuck.', UPDATE], 'Once is nothing; if it keeps coming back, price it as suspect.', '2162-0002'],
    ['2168', '2168-0002', 'A game or app closed because of an error.', ['Restart it and update the console and game.', 'Check the game for damaged data in its options.'], 'Usually software.', '2168-0002'],
    ['2002', '2002-0001', 'Often a problem with the microSD card.', ['Turn it off, take out the microSD card and start again.', UPDATE], 'Usually a new card; if it shows without one, it may need service.', '2002-0001'],
    ['2016', '2016-0641', 'A game would not start, usually because of damaged data.', [UPDATE, 'Check for corrupted data, then delete and download the game again.'], 'Usually fixed at home; with several good cards failing, it may need service.', '2016-0641'],
    ['2016-247', '2016-0247', 'A download to the microSD card failed.', ['Turn it off, take out the card and put it back.', UPDATE, 'Try another card, or download without one. Formatting a card erases it.'], 'Usually the card; if several cards fail, it needs repair.', '2016-0247'],
    ['2107', '2107-0445', 'An error on starting up or in a game.', ['Restart it and update the console.', 'Try without the microSD card.'], SEND, '2107-0445'],
    ['2011', '2011-0301', 'A system error that a restart or update usually clears.', ['Hold power for 12 seconds, then turn it on.', UPDATE, 'In maintenance mode, you can initialise without deleting save data. Software on the microSD card must be downloaded again.'], 'Usually software.', '2011-0301'],
    ['2005', '2005-0003', 'Software would not download.', ['Leave the microSD card in, update the console and restart.', 'Start the download again.'], 'Not a broken console: often the connection or the service.', '2005-0003'],
    ['2110', '2110-1100: cannot connect to the internet', 'It cannot find a network it knows.', ['Restart the console and the router.', 'Move closer to the router and set up the connection again.'], 'Usually the network; if other consoles connect and this never does, it may be the Wi-Fi hardware.', '2110-1100'],
  ]),
  // ifixit.com/Wiki/Nintendo_GameCube_Troubleshooting and the console's own on screen message
  list('gc', 'GameCube', [
    ['no-picture', 'No picture', 'Usually the cables or the TV input.', ['Check the power adapter is pushed fully in.', 'Check the video cable and the TV input.'], OFTEN_OK],
    ['disc', '"The disc could not be read"', 'A dirty or damaged disc, or a weak laser.', ['Wipe the disc from the middle outwards and try another.'], DRIVE],
  ]),
  // ifixit.com/Wiki/Nintendo_64_Troubleshooting, en.wikipedia.org/wiki/Nintendo_64_accessories
  list('n64', 'Nintendo 64', [
    ['black', 'Power light on, black screen', 'Often a dirty game contact, or the Jumper Pak or Expansion Pak under the front lid is loose or missing.', ['With it off, push the Jumper Pak or Expansion Pak firmly in. It will not start without one.', 'Clean the game\'s contacts and try another game.', 'Check the video cable and the TV input.'], 'Usually easy at home; a seller saying "no picture" may only be missing the pak.'],
  ]),
];

export const FAULTS = CONSOLES.flatMap((c) => c.faults.map((fault) => ({ console: c, fault })));

/** A code without its spaces and dashes, in any case. O typed for 0 counts. */
export const fold = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0');

export const UNKNOWN = 'Not on this list. Check the code, or pick your console and what it does. The maker\'s support site has many more codes.';

/** What a typed code finds: the whole code, or else what starts that way. A long number needs no CE or SU. */
export function look(typed: string) {
  const key = fold(typed).replace(/^ERR0R(C0DE)?/, '');
  if (key.length < 3) return { text: '', found: null };
  const by = (test: (code: string) => boolean) => FAULTS.filter(({ fault }) => fault.codes.some((c) => test(fold(c))));
  let found = by((c) => c === key || (key.length >= 6 && c.replace(/^[A-Z]+/, '') === key));
  if (found.length) return { text: `Found: ${found.map(({ console, fault }) => `${console.name}, ${fault.sign}`).join('; ')}.`, found };
  found = by((c) => c.startsWith(key));
  return found.length
    ? { text: `${found.length} ${found.length === 1 ? 'entry starts' : 'entries start'} like that. Keep typing, or choose below.`, found }
    : { text: UNKNOWN, found };
}
