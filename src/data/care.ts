/**
 * Shelf Care's facts (/care/): how to store a console for months or years.
 * Looked up in December 2026. Each line is in the maker's own manual or support pages, a repair guide or two
 * good sources; where owners only report it, the line says so. What goes for any console is on the page itself
 * (src/pages/care.astro), so a card only has what's different about that one.
 * The battery test figures on the page are Battery University's (BU-702). Nothing here takes the console apart: it's how to store it, not repair it.
 * No good source was found for how lasers, hard drives or stick drift fare in storage, so nothing here says.
 */
export type Kind = 'before' | 'battery' | 'saves' | 'watch' | 'after';

export interface Care {
  name: string;
  /** The key details, over the card. */
  facts: [name: string, value: string][];
  /** Each kind's short line, then the rest, which opens from it. Whatever someone could lose saves, money or
   *  private details by missing goes in `shown`, as a list. */
  lines: [kind: Kind, shown: string | string[], ...more: string[]][];
}

// Sony, Nintendo and Microsoft give no figure. Apple says about 50% and battery guides 40 to 60%.
const HALF = '40 to 60% charged';
const TOP_UP = 'Every 6 months';
const PAD_CHARGE = 'Fully, once a year';

export const CARE: Care[] = [
  {
    name: 'Wii U',
    facts: [['Store the GamePad at', HALF], ['Top it up', TOP_UP], ['Watch for', 'Error 160-0103']],
    lines: [
      ['battery', 'Leave the GamePad about half charged, and take the batteries out of any Wii Remotes.', 'Nintendo says to charge the GamePad somewhere between 10 and 35°C, so not in a cold loft.', 'Unplug its charger once it has had enough. Left on charge, it sits full the whole time.'],
      ['saves', 'Copy them to an empty USB drive. The Wii U wipes the drive to set it up.', 'Copy them in System Settings, Data Management.', 'A drive set up for a Wii U only works on that Wii U, so label it.'],
      ['before', 'Download what you bought. The shop has shut, but old purchases still download.', 'The eShop closed to new sales in March 2023.'],
      ['watch', 'Some fail after years unplugged, with error 160-0103.', 'Owners report it, and it points to the built-in memory, which is hard to fix.', 'Turning it on now and then might help, but nobody has proved it.'],
      ['after', 'Charge the GamePad first, then try a few games.', 'If the GamePad seems dead, leave it on charge for a few hours before you give up on it.'],
    ],
  },
  {
    name: 'Wii',
    facts: [['Remote batteries', 'Take them out'], ['Back up saves to', 'An SD card'], ['Wii mini', 'Has no SD card slot']],
    lines: [
      ['saves', "Copy them to an SD card. Some games don't let you.", 'Go to Wii Options, Data Management, Save Data.', "A Virtual Console game's pause point never copies."],
      ['before', 'Take out the disc, and any GameCube memory cards.', "Keep it off the floor and away from damp, as Nintendo's manual says."],
      ['after', 'Check inside the Remotes for leaks before new batteries go in.', 'Set the date and time again if it asks.'],
    ],
  },
  {
    name: 'GameCube',
    facts: [['Batteries to take out', 'Only in a WaveBird pad'], ['Saves', 'On the memory card'], ['If the clock resets', 'Games still play']],
    lines: [
      ['saves', "They're on the memory card. Keep it with the console.", 'The card keeps them without power.'],
      ['before', 'Take out the disc and unplug the pads.', 'A pad left plugged in can press on its socket.'],
      ['after', 'Set the date again if it has forgotten it.', 'An old battery inside keeps the time, and games play fine without it.'],
    ],
  },
  {
    name: 'Nintendo 64',
    facts: [['Saves', 'Some run on a battery'], ['If it dies', 'The saves go'], ['Back them up with', 'A cartridge reader']],
    lines: [
      ['saves', ['Some saves run on a battery that dies in the end. Copy any you care about.', "Nintendo's Controller Pak has a battery in it too."], 'Ocarina of Time, F-Zero X and 1080 Snowboarding keep saves with a small battery in the cartridge.', 'Super Mario 64 saves without a battery, so it is safe.', "A cartridge reader plugs into a computer and copies the saves off. You don't have to open anything."],
      ['before', 'Take the game out.', 'Keep cartridges in cases or sleeves so dust stays off the contacts.'],
      ['after', 'Check your saves are still there.', 'If a game will not start, clean its contacts first (see Clean it first, below).'],
    ],
  },
  {
    name: 'SNES',
    facts: [['Saves', 'Most run on a battery'], ['If it dies', 'The saves go'], ['Back them up with', 'A cartridge reader']],
    lines: [
      ['saves', 'Most saves run on a battery that dies in the end. Copy any you care about.', 'Super Metroid and A Link to the Past both do it, with a small battery in the cartridge.', 'Games that use passwords have nothing to lose.', "A cartridge reader plugs into a computer and copies the saves off. You don't have to open anything."],
      ['before', 'Take the game out, and keep the console in the dark.', 'Keep cartridges in cases or sleeves so dust stays off the contacts.', 'Light can turn old plastic yellow.'],
      ['after', 'Check your saves are still there.', 'If a game will not start, clean its contacts first (see Clean it first, below).'],
    ],
  },
  {
    name: 'NES',
    facts: [['Saves', 'A few games have them'], ['If the battery dies', 'The saves go'], ['Back them up with', 'A cartridge reader']],
    lines: [
      ['saves', 'A few games keep saves with a battery that dies in the end.', "The Legend of Zelda, Zelda II, Kirby's Adventure and StarTropics all do it, with a small battery in the cartridge.", 'Most other games have no saves, or use passwords.', "A cartridge reader plugs into a computer and copies the saves off. You don't have to open anything."],
      ['before', 'Take the game out.', 'Keep cartridges in sleeves so dust stays off the contacts.'],
      ['after', "If a game blinks or won't start, clean its contacts first (see Clean it first, below)."],
    ],
  },
  {
    name: 'Switch',
    facts: [['Store it at', HALF], ['Top it up', TOP_UP], ['Saves', 'On the console, not the card']],
    lines: [
      ['battery', ['Charge the Joy-Con with it, and leave it all about half full.', 'Nintendo says to charge it at least every six months, because a battery left flat too long may never charge again.'], 'A Pro Controller needs topping up too.', "Don't leave it in a dock that's switched on. It would sit full the whole time."],
      ['saves', ["They're on the console, so a copy of the microSD card won't save them.", 'Save Data Cloud needs a paid membership, and some games do not use it. If you let it lapse, you have 180 days to rejoin and get your backups.'], 'Without paying, you can send saves to another Switch in System Settings, Data Management. That moves them, so they leave this one.'],
      ['before', 'Turn it off fully. Sleep mode keeps using the battery.', 'Hold the power button, then choose Power Options, Turn Off.', 'Put game cards back in their cases.'],
      ['after', "If it's cold or misted up, leave it off until it's dry.", "Don't push a cotton bud into the card slot. Nintendo says not to."],
    ],
  },
  {
    name: 'Switch 2',
    facts: [['Store it at', HALF], ['Top it up', TOP_UP], ['Saves', 'On the console, not the card']],
    lines: [
      ['battery', ['Charge the Joy-Con 2 with it, and leave it all about half full.', 'Nintendo says to charge it at least every six months, because a battery left flat too long may never charge again.'], 'If it has to stay plugged in, turn on Stop Charging Around 90% in System Settings, System.', "Don't leave it in a dock that's switched on. It would sit full the whole time."],
      ['saves', "They're on the console, so a copy of the microSD Express card won't save them.", 'Save Data Cloud needs a paid membership, and some games do not use it.'],
      ['before', "Turn it off fully, and leave the film on the screen. It's meant to be there.", 'Sleep mode keeps using the battery.'],
      ['after', "If it's cold or misted up, leave it off until it's dry, then charge it."],
    ],
  },
  {
    name: '3DS and 2DS',
    facts: [['Store it at', HALF], ['Top it up', TOP_UP], ['Shop', 'Closed, downloads still work']],
    lines: [
      ['battery', 'Leave it about half charged. If the back bulges, stop using it.', 'Play it down until the battery picture shows about half, then turn it off.'],
      ['saves', 'Saves for games on a card stay on the card.', 'Downloaded games can be backed up to the SD card, up to 30 saves. DSiWare and Game Boy Advance games cannot.'],
      ['before', 'Download what you bought. The shop has shut, but old purchases still download.', 'The eShop closed to new sales in March 2023.', 'Close the lid if it has one, and leave the SD card in. The downloads on it only work with this console.'],
      ['after', "If it's been somewhere cold, let it warm up first.", 'Nintendo says to shut it, seal it in a plastic bag with the air pushed out, and wait about an hour.'],
    ],
  },
  {
    name: 'DS and DSi',
    facts: [['Store it at', 'About half charged'], ['Top it up', TOP_UP], ['Saves', 'Stay on the game']],
    lines: [
      ['battery', 'Leave it about half charged. If the battery cover bulges, stop using it.', 'It has no percentage, so charge it until the light goes out, then play for a few hours. It does not have to be exact.'],
      ['saves', "They stay on the game's own card.", 'So they are safe with the console off.', 'DSi downloads and their saves are on the console.'],
      ['before', 'Close the lid, and take the game out.', 'On a DS or DS Lite, check for a Game Boy Advance game in the bottom too.'],
      ['after', 'Charge it with its own charger.', 'A DS Lite, a DSi and a first DS do not share one.'],
    ],
  },
  {
    name: 'Game Boy Advance',
    facts: [['First model', 'Take the AAs out'], ['SP and Micro', 'About half charged'], ['Top them up', TOP_UP]],
    lines: [
      ['battery', 'Take the AAs out of the first model. Leave an SP or Micro about half charged.', "Nintendo's manual says not to leave an SP flat for a long time."],
      ['saves', 'Some saves run on a battery that dies in the end. Copy any you care about.', "Pokémon Ruby, Sapphire and Emerald are safe. Their battery only runs the clock, so if the game says it's run dry, your save is still there.", 'A cartridge reader can copy your saves to a computer.'],
      ['before', 'Cover the screen.', 'Shut an SP. The first model and the Micro want a soft case.'],
      ['after', 'Look for white crust where the AAs go before new ones go in.'],
    ],
  },
  {
    name: 'Game Boy',
    facts: [['Batteries', 'Take them out'], ['Saves', 'Some run on a battery'], ['Back them up with', 'A cartridge reader']],
    lines: [
      ['saves', 'Some saves run on a battery that dies in the end. Copy any you care about.', 'Pokémon Red, Blue, Yellow, Gold, Silver and Crystal all do it, with a small battery in the cartridge.', "A cartridge reader plugs into a computer and copies the saves off. You don't have to open anything."],
      ['before', 'Take the game out and put it in a case.'],
      ['after', 'Look for white crust where the batteries go before new ones go in.', 'Load your saves and check they are there.'],
    ],
  },
  {
    name: 'PS1',
    facts: [['Batteries', 'None to worry about'], ['Saves', 'On the memory card']],
    lines: [
      ['saves', "They're on the memory card. Keep it with the console.", 'The card has no battery, so it keeps them on its own.'],
      ['before', 'Take out the disc and put it in its case.', 'A PS one has its own separate power adapter. Pack it with the console, because others may not fit.'],
    ],
  },
  {
    name: 'PS2',
    facts: [['Batteries', 'None to take out'], ['Saves', 'On the memory card'], ['If the clock resets', 'Games still play']],
    lines: [
      ['saves', 'They live on the memory card, which keeps them without a battery.'],
      ['before', 'Take out the disc and put it in its case.', 'Pack the power brick with an early slim. It needs its own.'],
      ['after', 'If it has forgotten the date and time, set them again. An old battery inside keeps them, and games play fine without it.'],
    ],
  },
  {
    name: 'PS3',
    facts: [['Charge the pads', PAD_CHARGE], ['Saves', 'Back up to USB'], ['Shop closes', 'July 2027']],
    lines: [
      ['before', 'Take out the disc, and download what you own first.', 'The PlayStation Store on PS3 closes in the UK in July 2027. Sony says old purchases will still download for the foreseeable future, but not for how long.'],
      ['battery', 'Charge the pads fully once a year, even if you never use them.', "That's what Sony says, somewhere between 10 and 30°C."],
      ['saves', ["Back up to a USB drive. Some copy protected saves won't come back from it.", 'PS Plus online storage can hold the copy protected ones.'], 'Go to Settings, System Settings, Backup Utility.'],
      ['after', 'If the date is wrong, set it and go online before you play.', 'Owners report some downloaded games refusing to start until then.'],
    ],
  },
  {
    name: 'PS4',
    facts: [['Charge the pads', PAD_CHARGE], ['Saves', 'Back up to USB'], ['Update to', '9.00 or later']],
    lines: [
      ['before', 'Take out the disc, and update it.', 'Before system software 9.00, a dead clock battery could stop games from starting.', 'To play downloaded games offline later, go to Settings, Account Management, Activate as Your Primary PS4.'],
      ['battery', 'Charge the pads fully once a year, even if you never use them.', "That's what Sony says.", 'Unplug them from the console, so nothing sits on the USB sockets.'],
      ['saves', 'Back up to a USB drive, and sync your trophies.', "Go to Settings, System, Back Up and Restore. The drive's format has to be FAT32 or exFAT, which most are already, with twice as much room as the backup takes.", 'Trophies are not in the backup. Sync them first: Trophies, Options button, Sync Trophies.', 'Cloud saves need PS Plus.'],
    ],
  },
  {
    name: 'PS5',
    facts: [['Charge the pads', PAD_CHARGE], ['Saves', 'Back up to USB'], ['Before you unplug it', 'Go online once']],
    lines: [
      ['before', 'Go online, update it, and start each downloaded game once.', 'Check Console Sharing and Offline Play is on in Settings, Users and Accounts, Other. You need it to play downloads offline.', 'Bought a clip-on disc drive? Connect it once while you are online. It will not work until it has.'],
      ['battery', 'Sony says to charge the pads fully at least once a year, even if you never use them.'],
      ['saves', 'Back up to a USB drive, and sync your trophies.', "Go to Settings, System, System Software, Back Up and Restore. The drive's format has to be FAT32 or exFAT, which most are already.", "You can't copy one PS5 save by itself. It is the whole backup, or PS Plus.", "Trophies aren't in the backup, so sync them first. Nor are games on an added SSD or USB drive."],
    ],
  },
  {
    name: 'PSP',
    facts: [['Battery', 'Take it out (not a PSP Go)'], ['Store it at', 'About half charged'], ['Saves', 'On the Memory Stick']],
    lines: [
      ['battery', 'Take it out and keep it somewhere cool and dry. If it bulges, stop using it.', "That's from Sony's manual. The clock may reset.", 'The battery in a PSP Go does not come out.'],
      ['saves', 'Copy them from the Memory Stick to a computer. A PSP Go keeps them on its own memory.', 'Plug the PSP in with USB and copy the SAVEDATA folder, inside PSP.'],
      ['before', 'Take out the disc (the UMD) and put it in its case.'],
      ['after', 'Set the date and time.'],
    ],
  },
  {
    name: 'PS Vita',
    facts: [['Store it at', HALF], ['Top it up', TOP_UP], ['Shop closes', 'July 2027']],
    lines: [
      ['before', 'Turn it off fully, and download what you own first.', 'The PlayStation Store on Vita closes in July 2027. Sony says old purchases will still download for the foreseeable future, but not for how long.', 'To turn it off, hold the power button, then choose Power Off.'],
      ['battery', "It's built in, so it needs topping up like a phone.", 'Sony gives no time for it, and six months is a sensible guess.'],
      ['saves', 'Back up to a computer or a PS3.', 'Use Content Manager, or the cloud with PS Plus.', "The memory card is Sony's own kind and does not fit other things, so keep it in the Vita."],
    ],
  },
  {
    name: 'Xbox',
    facts: [['Watch for', 'A leaking clock part'], ['Saves', 'On the hard drive'], ['Clock resets?', 'That is normal']],
    lines: [
      ['before', 'Take out the disc, unplug the pads, and keep it dry.'],
      ['saves', "They're on the hard drive inside.", 'A memory unit can hold copies of most.', 'The hard drive is locked to its own console, so you cannot just move it to another.'],
      ['watch', ['Most have a part inside that leaks with age, called the clock capacitor.', "If you want to keep it for good, ask a repair shop to take that part out. Version 1.6 won't start without it, so they should check which you have."], "It's in versions 1.0 to 1.5, and the leak damages the circuit board. Nothing you do on the shelf stops it."],
      ['after', 'Set the time if it asks.', 'It forgets it soon after you unplug it.'],
    ],
  },
  {
    name: 'Xbox 360',
    facts: [['Pad batteries', 'Take any AAs out'], ['Shop', 'Closed July 2024'], ['Cloud saves', 'Free']],
    lines: [
      ['before', 'Take out the disc, and download what you own first.', 'The shop closed in July 2024, but you can still download old purchases.'],
      ['battery', 'A rechargeable pack goes flat on the shelf, so charge it before you play again.'],
      ['saves', 'Copy them to an empty USB stick, because setting it up wipes it. Or use cloud saves.', 'For a stick, go to Settings, System, Storage.', 'Cloud saves have been free since 2020.'],
      ['watch', 'The disc tray can stick on an old one.', 'A rubber belt inside wears out. It is a common, cheap repair.'],
    ],
  },
  {
    name: 'Xbox One and Series X and S',
    facts: [['Pad batteries', 'Take the AAs out'], ['Cloud saves', 'Free, if you go online'], ['Play offline', 'Set it as home Xbox']],
    lines: [
      ['before', 'Update it, and set it as your home Xbox so downloads work offline.', "That's in Settings, General, Personalisation. You can only change it five times a year.", 'Update it and your games while you are online.', 'Take out the disc.'],
      ['saves', 'Quit your game and leave it on, online, for a few minutes, so your saves upload.'],
      ['after', 'Expect to go online and update before you play.', 'If its clock battery has died, it may not play offline until it has reached the internet once.'],
    ],
  },
  {
    name: 'Mega Drive',
    facts: [['Saves', 'Some run on a battery'], ['If it dies', 'The saves go'], ['Back them up with', 'A cartridge reader']],
    lines: [
      ['saves', ['Some saves run on a battery that dies in the end. Copy any you care about.', 'A Mega-CD keeps its own saves with a battery too, and so does its backup cartridge.'], 'Others save without one, or use passwords.', "A cartridge reader plugs into a computer and copies the saves off. You don't have to open anything."],
      ['watch', 'A Mega-CD has parts inside that can leak with age.', 'If you want to keep one for good, have a repair shop look at it.'],
      ['before', 'Take the game out, and any 32X or Mega-CD disc.', 'Pack each power supply with what it powers, because they look alike.'],
      ['after', "If a game won't start, clean its contacts first (see Clean it first, below)."],
    ],
  },
  {
    name: 'Game Gear',
    facts: [['Batteries', 'Take all six AAs out'], ['Watch for', 'Dim screen, quiet sound'], ['Saves', 'On the game, if any']],
    lines: [
      ['watch', 'Old ones leak inside. A dim screen or quiet sound is the sign.', 'After 20 years or more, the leak damages the board. Storage does not cause it, and cannot stop it.', 'It may also turn itself off straight away. A repair shop can replace the parts.'],
      ['before', 'Take the game out and put it in a case.'],
      ['after', 'Look for white crust where the batteries go before new ones go in.'],
    ],
  },
  {
    name: 'Dreamcast',
    facts: [['VMU batteries', 'Take them out'], ['Saves', 'Safe without them'], ['Clock lasts', 'About 20 days unplugged']],
    lines: [
      ['saves', "They're safe on the VMU, the memory card with a little screen. Take its two coin batteries out so they don't leak.", 'It keeps saves without them. You only lose its clock.'],
      ['before', 'Take out the disc and put it in its case.'],
      ['after', 'Set the date and time. Never fit an ordinary CR2032 inside, because the console charges it.', 'Leave it on for two hours to charge the clock again.', 'If it still asks every time, the old battery inside has died, but games play fine.'],
    ],
  },
  {
    name: 'Saturn',
    facts: [['Battery', 'CR2032, round the back'], ['Change it', 'Every year, says Sega'], ['If it dies', 'You lose your saves']],
    lines: [
      ['saves', 'Copy them to a backup cartridge. A battery keeps them, and it dies.', 'Do it from the memory screen on the console.'],
      ['battery', 'Copy your saves first, because taking the battery out wipes them. Then change it, once a year.', "It is behind a small door on the back, and you don't need any tools."],
      ['before', 'Take out the disc.', 'Leave the backup cartridge out of the slot and keep it with the console.'],
      ['after', 'Put a new battery in, then set the clock and language.'],
    ],
  },
  {
    name: 'Steam Deck',
    facts: [['Store it at', 'About half charged'], ['Then turn on', 'Battery storage mode'], ['To wake it', 'Plug in the charger']],
    lines: [
      ['before', 'Charge it to about half, then turn on battery storage mode.', 'Turn it off. Hold volume up and press power, then go to Setup Utility, Power, Battery storage mode, Yes.', 'Before that, update your games and start each one once while you are online, so they work offline later.'],
      ['battery', "In battery storage mode, the power button does nothing until you plug it in. It isn't broken."],
      ['saves', 'Copy off the saves of any game without Steam Cloud.', 'Look for the cloud on its page in your library.'],
      ['after', 'Plug it in, let it charge, then update it.'],
    ],
  },
];
