/**
 * Clean Slate's facts (/wipe/): what to do to a console before it's sold or given away, in order.
 * Looked up in December 2026 on Sony's, Microsoft's, Nintendo's and Valve's own support pages, or in two good
 * guides. Menu names change with updates, so check them there again before editing. What goes for any console
 * is on the page itself (src/pages/wipe.astro), so a card only has what's different about that one.
 */
export type Kind = 'lose' | 'save' | 'account' | 'out' | 'reset' | 'sold';

export interface Wipe {
  name: string;
  /** The key details, over the card. */
  facts: [name: string, value: string][];
  /** Each kind's short line, then the rest, which opens from it. Whatever someone could lose saves, money or
   *  private details by missing goes in `shown`, as a list. */
  lines: [kind: Kind, shown: string | string[], ...more: string[]][];
}

const SONY_AFAR = [
  'Sign out every console you own, on the PlayStation website, then change your password. You can only do it once in six months.',
  'Sign in there and go to Device Management, PlayStation Consoles, Deactivate All Devices.',
] as const;
const NINTENDO_AFAR = ['Deregister it at ec.nintendo.com/my. You can only do that once a year.', 'If you have used up this year, ask Nintendo.'] as const;

export const WIPE: Wipe[] = [
  {
    name: 'PS5',
    facts: [['Remote sign-out', 'Once in 6 months'], ['Games you bought', 'Stay yours'], ['USB backup', 'All saves or none']],
    lines: [
      ['lose', "Any trophies you haven't synced. The USB backup leaves them out."],
      ['save', "Sync your trophies, then back up to a USB drive or PS Plus. Getting another PS5? Keep both until you've moved everything.", 'To another PS5: on the new one, go to Settings, System, System Software, Data Transfer.', 'To a USB drive: go to Settings, System, System Software, Back Up and Restore. A drive already set up to hold PS5 games will not do.', 'Games on an added SSD or USB drive are left out of the backup.'],
      ['account', 'Turn off Console Sharing and Offline Play, for every account on it.', "It's in Settings, Users and Accounts, Other."],
      ['out', ['The disc, any USB drives, and any SSD you added inside.', 'Move anything you want off the SSD before you take it out.'], 'A clip-on disc drive has to be paired online, so tell the buyer they will need the internet.'],
      ['reset', ['Choose Reset Your Console. Not Restore Default Settings, which keeps your data.', "Can't reach the menu, or lost the passcode? With it off, hold power until the second beep, plug a pad in with its cable, and choose Reset PS5."], 'Go to Settings, System, System Software, Reset Options.'],
      ['sold', ...SONY_AFAR],
    ],
  },
  {
    name: 'PS4',
    facts: [['Remote sign-out', 'Once in 6 months'], ['Time to wipe', 'Can take hours'], ['Moving to a PS5?', 'Do that first']],
    lines: [
      ['lose', "Any trophies you haven't synced. The USB backup leaves them out."],
      ['save', "Sync your trophies, then back up to a USB drive or PS Plus. Getting a PS5? Keep this until you've moved everything.", 'To a PS5: use Data Transfer while you set it up. Later on, it only moves the saves of whoever is signed in.', 'To a USB drive: go to Settings, System, Back Up and Restore.', 'To keep a few saves instead, copy them to USB in Settings, Application Saved Data Management.'],
      ['account', 'Stop it being your primary PS4, for every account on it.', 'Go to Settings, Account Management, Activate as Your Primary PS4, and choose Deactivate.'],
      ['out', ['The disc, and any USB drives.', 'A bigger drive you fitted goes with it, unless you put the old one back. If you do that, initialise the old one too.']],
      ['reset', ['Choose Initialise PS4, then Full. It can take hours, so start the night before and leave it plugged in.', "Can't reach the menu, or lost the passcode? With it off, hold power until the second beep, plug a pad in with its cable, and choose Initialise PS4.", "Don't choose Reinstall System Software. That takes the software off too, and it won't start until someone puts it back from a USB drive."], 'Go to Settings, Initialisation. Full is the one Sony says to use.'],
      ['sold', ...SONY_AFAR],
    ],
  },
  {
    name: 'PS3',
    facts: [['Remote sign-out', 'Once in 6 months'], ['Shop closes', 'July 2027'], ['Consoles per account', '2 PS3s at a time']],
    lines: [
      ['lose', 'Copy protected saves may not come back on another PS3. What you bought only plays on a PS3.', 'The PlayStation Store on PS3 closes in the UK in July 2027, so think twice if this is your only one.'],
      ['save', ['Sync your trophies, then back up to a USB drive. The backup leaves trophies out.', 'Copy protected saves can go to PS Plus online storage instead.'], 'Use the Backup Utility in Settings, System Settings.'],
      ['account', 'Deactivate it for Game, then again for Video.', 'Go to PlayStation Network, Sign In, Account Management, System Activation.'],
      ['out', 'The disc, and any USB drives.', 'If the disc drive is broken with one stuck inside, get it out before you sell.'],
      ['reset', "Choose Restore PS3 System, then Full Format. It can take several hours, and you mustn't turn it off.", "It's in Settings, System Settings."],
      ['sold', ...SONY_AFAR],
    ],
  },
  {
    name: 'PS Vita',
    facts: [['Remote sign-out', 'Once in 6 months'], ['Shop closes', 'July 2027'], ['Memory card', 'Not wiped with it']],
    lines: [
      ['lose', 'What you bought only plays on a Vita, so think twice if this is your only one.', 'The PlayStation Store on Vita closes in July 2027.'],
      ['save', 'Back up to a computer or a PS3 with Content Manager.'],
      ['account', 'Deactivate it for Game, then again for Video.', 'While signed in, go to Settings, PlayStation Network, System Activation.'],
      ['out', ["The game and the memory card. Wiping the console doesn't clear the card.", 'Take the SIM card out too, if yours is a 3G one.'], 'It keeps your games and saves. They cost a lot to replace, so say in the listing whether one is included.'],
      ['reset', 'Go to Settings, Format, Restore This System.'],
      ['sold', ...SONY_AFAR],
    ],
  },
  {
    name: 'PSP',
    facts: [['Shop', 'Closed in July 2021'], ['Saves', 'On the Memory Stick'], ['PSP Go', 'Has its own memory']],
    lines: [
      ['lose', 'What you bought only downloads onto a console you still have, so copy what you want off first.'],
      ['save', "Your saves are on the Memory Stick, so keep it. On a PSP Go they're inside, so copy them off.", 'To copy them, plug the PSP into a computer with USB and take the SAVEDATA folder, inside PSP.'],
      ['account', 'Deactivate it, if you ever signed in to PlayStation Network on it.', 'Look in Account Management for System Activation.'],
      ['out', ['The UMD in the back, and the Memory Stick. Wiping the console does not touch the stick.', 'Your saved Wi-Fi goes with it. Delete it in Settings, Network Settings.']],
      ['reset', 'Choose Restore Default Settings. On a PSP Go, use Format System Storage as well.', "It's in Settings, System Settings.", 'A PSP Go keeps its games and saves in that storage.'],
      ['sold', 'Change your PlayStation password.'],
    ],
  },
  {
    name: 'Xbox One and Series X and S',
    facts: [['Remote sign-out', 'On the website'], ['Cloud saves', 'Free, by themselves'], ['Home Xbox', '5 changes a year']],
    lines: [
      ['lose', "Only saves that haven't uploaded. Go online, quit every game, and give it a few minutes."],
      ['save', 'Your saves are in the cloud already. Screenshots and clips go too, so upload the ones you want.', 'Sign in on the next Xbox and your saves come down with each game.'],
      ['account', 'Stop it being your home Xbox.', 'Go to Settings, General, Personalisation, My home Xbox.'],
      ['out', 'The disc, any drives you plugged in, and the storage card in the back of a Series X or S.', 'The storage card is easy to miss, and dear to replace.'],
      ['reset', ['Choose Reset and remove everything. The one that keeps games and apps is not for selling it.', "Can't reach the menu? With it off, hold Pair and Eject, press the Xbox button, and keep holding for 10 to 15 seconds. With no disc drive, hold just Pair. Then choose Reset this Xbox."], 'Go to Settings, System, Console info, Reset console.'],
      ['sold', "Remove it at account.microsoft.com/devices, then change your password. You can't wipe it from there."],
    ],
  },
  {
    name: 'Xbox 360',
    facts: [['Shop', 'Closed July 2024'], ['Games you bought', 'Still download'], ['USB saves', "Won't load on a newer Xbox"]],
    lines: [
      ['lose', 'Your games stay on your account. Saves go, unless you copy them.', 'Games still download to another 360, and many play on an Xbox One or Series console too.'],
      ['save', 'Going to a newer Xbox? Use cloud saves. Saves on a USB stick will not load there.', 'Copy them to cloud storage in Settings, System, Storage.', 'Going to another 360? Copy your saves to a USB stick, and move your profile to it.'],
      ['account', 'Turn off parental controls and remove the passcode.', 'Forgotten it? Reset it from your devices on your Microsoft account.'],
      ['out', 'The disc, your USB stick and any memory units.', 'Old memory units slot in at the front.', 'The hard drive clips off, so check it is there, or say it is not.'],
      ['reset', ['Write down the serial number, then format every storage device it lists.', 'In System Settings, Storage, pick the hard drive, press Y and choose Format. Do the same for the others.'], 'The number is in Console Settings, System Info. Formatting may ask for it.'],
      ['sold', 'Change your Microsoft password.'],
    ],
  },
  {
    name: 'Switch 2',
    facts: [['Remote sign-out', 'Once a year'], ['Wipe it', 'While online'], ['Saves', 'On the console, not the card']],
    lines: [
      ['lose', "Saves for games that don't use Save Data Cloud, unless you send them to another console first."],
      ['save', 'Use Save Data Cloud, or send them to another Switch 2. Sending takes them off this one.', 'The cloud needs a paid membership, and not every game uses it.', 'To send them, go to System Settings, Data Management, with both consoles there and the same Nintendo Account on each.'],
      ['account', 'Deregister it in the eShop, for every account on it.', "In the eShop, pick your icon, then Settings. It's under Pass-enabled Console.", 'Your Nintendo Account, and what you bought, stay yours.'],
      ['out', 'The game card and the microSD Express card.', "The games on the microSD won't work for the buyer, or for you, once it's wiped. Clear it and use it again."],
      ['reset', "Choose Restore Factory Settings while it's online. Offline, it stays registered to you.", 'Go to System Settings, System, Formatting Options.', "Lost the parental PIN? Get it wrong on purpose, press + for help, and it gives you a number to use on Nintendo's website.", 'Recovery Mode has a Restore Settings option that keeps your data. That one is not for selling.'],
      ['sold', ...NINTENDO_AFAR, 'Nintendo has banned some consoles from going online over copied games. If yours is, tell the buyer.'],
    ],
  },
  {
    name: 'Switch',
    facts: [['Remote sign-out', 'Once a year'], ['Wipe it', 'While online'], ['Moving to a Switch 2?', 'Do that first']],
    lines: [
      ['lose', ["Saves that aren't in the cloud or on another console.", 'A few games, like Animal Crossing: New Horizons, have their own way to move, so look yours up first.']],
      ['save', ['Send your saves to your next Switch, or to the cloud.', "No Switch 2 yet: take your account off first (step 2). Then go to System Settings, System, System Transfer to Nintendo Switch 2, and say you don't have one yet. It sends every user's data to Nintendo and wipes this one, so you can skip step 4.", 'Nintendo keeps it for up to a year, and you can only fetch it while you set up the Switch 2.'], 'To another Switch: System Settings, Data Management. It is free.', 'To the cloud: Save Data Cloud needs a paid membership, and not every game uses it.'],
      ['account', 'Deregister it in the eShop, for every account on it, children too.', "In the eShop, pick your icon. It's under Pass-enabled Console."],
      ['out', 'The game card and the microSD card.', "Games on the microSD won't work once the console is wiped, so clear it and use it again."],
      ['reset', "Choose Restore Factory Settings while it's online. Offline, it stays registered to you.", 'Go to System Settings, System, Formatting Options. It takes about five minutes.', "Lost the parental PIN? Get it wrong on purpose, press + for help, and it gives you a number to use on Nintendo's website.", 'Maintenance Mode has a reset that keeps your saves. That one is not for selling.'],
      ['sold', ...NINTENDO_AFAR],
    ],
  },
  {
    name: 'Wii U',
    facts: [['Remote sign-out', 'No'], ['Games you bought', 'Tied to your ID'], ['Shop', 'Closed March 2023']],
    lines: [
      ['lose', ["What you bought is tied to your Nintendo Network ID. Don't delete the ID, or you lose it all, on a 3DS too.", 'That ID is the name you sign in with, and your games only download onto a console with it on.'], 'The eShop closed to new sales in March 2023.'],
      ['save', ["Got another Wii U? Do a System Transfer. It wipes this one, and any saves on the other.", "With no second Wii U, your saves stop working once it's wiped, even on the USB drive, so finish any game you want to finish first."], "It is how your ID and your games move over. You need both there. It deletes the saves on the other one even if they're on its USB drive."],
      ['out', 'The disc, the SD card and the USB drive. Pack the GamePad and its charger.', 'A Wii U formats a USB drive in its own way, so a computer will ask to format it before you can use it again.', 'A Wii U is not much use without the GamePad, and a new one is hard to find.'],
      ['reset', "Choose Delete Everything while it's online. Your ID won't work on another Wii U unless you did the System Transfer.", 'Go to System Settings, Delete All Content and Settings.', 'Your Nintendo Network ID still belongs to this console after you wipe it.'],
      ['sold', "There's no way to do it online, so ask the buyer to wipe it. Change your Nintendo Network ID password as well."],
    ],
  },
  {
    name: 'Wii',
    facts: [['Remote sign-out', 'No'], ['Shop', 'Closed January 2019'], ['Moving to a Wii U?', 'Do that first']],
    lines: [
      ['lose', "Games from the Wii Shop. Remove your shop account, or wipe the Wii, and they're gone for good."],
      ['save', "Got a Wii U? Move everything with Nintendo's transfer tool. If not, copy your saves to an SD card.", 'The tool moves your saves and downloads, and takes them off the Wii. It needs an SD card and both consoles online. Nintendo says it will close one day.', "To copy them, go to Data Management, Save Data. Some games don't let you."],
      ['account', 'Used the Wii Shop Channel? Remove your account in its settings, just before you wipe it.', 'Be sure first, because your shop games go with it.'],
      ['out', ['The disc, the SD card and any GameCube memory cards.', 'Your Miis go with it, unless you move them onto a Wii Remote first.'], 'Those are under the flap on the top. Most Wiis have two slots.'],
      ['reset', 'Choose Format Wii System Memory. Everything saved on the console goes.', "It's in Wii System Settings."],
      ['sold', 'There is nothing to turn off online, so ask the buyer to format it.'],
    ],
  },
  {
    name: '3DS and 2DS',
    facts: [['Remote sign-out', 'No'], ['Games you bought', 'Tied to your ID'], ['Shop', 'Closed March 2023']],
    lines: [
      ['lose', ["What you bought. Wipe it without a System Transfer and you can't put your Nintendo Network ID on another 3DS.", 'That ID is the name you sign in with, and your games only download onto a console with it on.'], 'The eShop closed to new sales in March 2023.'],
      ['save', ["Got another 3DS or 2DS? Do a System Transfer first. It's the only way to move your ID and what you bought.", "The other one can't have a Nintendo Network ID on it already, and you can't go from a New 3DS back to an older one."], 'You need both there and online. It moves everything, and you cannot pick bits.', 'Saves for games on a card stay on the card.'],
      ['account', 'No Nintendo Network ID on it? Delete the eShop account, after any System Transfer. Expect to lose what you bought.', "It's in the eShop, under Settings / Other."],
      ['out', 'The game and the SD card. Copy your photos off the console and the card first.', 'The downloads on the SD card stop working once the console is wiped.', 'On a New 3DS the microSD card is under the back cover, so you need a small screwdriver.'],
      ['reset', "Choose Format System Memory while it's online.", "Go to System Settings, Other Settings. It's on the last page.", 'It may ask for the parental PIN.'],
      ['sold', "There's no way to do it online, so ask the buyer to format it. Change your Nintendo Network ID password as well."],
    ],
  },
  {
    name: 'DSi',
    facts: [['Remote sign-out', 'No'], ['Shop', 'Closed March 2017'], ['Saves on a card', 'Go with the game']],
    lines: [
      ['lose', ["Games from the DSi Shop. Remove your shop account, or wipe it, and they're gone for good.", "Nintendo did let you move them to a 3DS, so check whether that still works first. Saves from those games can't move."], 'The shop is shut, so you cannot buy them again.'],
      ['account', 'If you used the DSi Shop, remove your account in its settings.'],
      ['out', 'The game, the SD card, and your photos.', 'Copy any photos on the console to an SD card.'],
      ['reset', 'Choose Format System Memory.', "Go to System Settings. It's on the last page."],
      ['sold', 'There is nothing to turn off online, so ask the buyer to format it.'],
    ],
  },
  {
    name: 'Steam Deck',
    facts: [['Remote sign-out', 'On Steam'], ['Games you bought', 'Stay yours'], ['microSD card', 'Not wiped with it']],
    lines: [
      ['lose', "Saves for games that don't use Steam Cloud, and anything you did in Desktop Mode."],
      ['save', 'Copy off the saves of any game without Steam Cloud, and anything from emulators.', 'Look for the cloud on each game in your library. For any without one, copy its saves off in Desktop Mode.', 'Emulators, their saves and any files you added are not in Steam Cloud either.'],
      ['out', "The microSD card. A reset leaves it alone, so take it out."],
      ['reset', 'Choose Factory Reset.', 'Press the Steam button and go to Settings, System.'],
      ['sold', 'Sign out of every device on Steam, then change your password.', "It's in your Steam account settings, under Manage Steam Guard."],
    ],
  },
  {
    name: 'Older consoles',
    facts: [['Accounts', 'None to take off'], ['Left on it', 'Saves and names']],
    lines: [
      ['save', 'PS1, PS2, GameCube: your saves are on the memory card, not the console. Keep the card.', 'Or delete the saves on it before it goes.'],
      ['out', 'The game, and any memory card. Look in the back of the pads too.', 'Dreamcast: the VMU, the memory card with a little screen in the pad. That is where the saves are.', 'Nintendo 64: the Controller Pak in the back of the pad.', 'DS and DS Lite: check for a Game Boy Advance game in the bottom.'],
      ['reset', ['Delete your saves and your name. An original Xbox, a Saturn and most cartridges keep them.', 'Original Xbox: saves and any music you copied are on the hard drive inside. Delete them in Memory on the main menu. They can still be got back with the right software.'], 'Cartridges (Game Boy, SNES, Mega Drive and the rest): saves stay in the game, often with your name on. Start a new game over the top if you mind.', 'DS and DS Lite: change your name and birthday in the settings.', 'Saturn: saves are on the console itself. Delete them in its memory screen, or take the battery out from behind the door on the back.'],
    ],
  },
];
