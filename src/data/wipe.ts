/**
 * Clean Slate's facts (/wipe/): what to do to a console before it's sold or given away, in order.
 * Looked up in December 2026 on Sony's, Microsoft's, Nintendo's and Valve's own support pages. Menu names
 * change with updates, so check them there again before editing.
 */
export type Kind = 'save' | 'account' | 'out' | 'reset' | 'watch';

export interface Wipe {
  name: string;
  lines: [Kind, string][];
}

export const WIPE: Wipe[] = [
  {
    name: 'PS5',
    lines: [
      ['save', 'Sync your trophies. Back up to a USB drive in Settings, System, System Software, Back Up and Restore, or to the cloud with PS Plus.'],
      ['account', 'Turn off Console Sharing and Offline Play in Settings, Users and Accounts, Other. Do it for every account on it.'],
      ['out', 'Take out the disc, any USB drives and any SSD you added.'],
      ['reset', 'Go to Settings, System, System Software, Reset Options, Reset Your Console.'],
    ],
  },
  {
    name: 'PS4',
    lines: [
      ['save', 'Sync your trophies, then back up to a USB drive in Settings, System, Back Up and Restore.'],
      ['account', 'Go to Settings, Account Management, Activate as Your Primary PS4, and choose Deactivate. Do it for every account on it.'],
      ['out', 'Take out the disc and any USB drives.'],
      ['reset', 'Go to Settings, Initialisation, Initialise PS4, and choose Full.'],
    ],
  },
  {
    name: 'PS3',
    lines: [
      ['save', 'Sync your trophies first, because the backup leaves them out. Then use the Backup Utility in Settings, System Settings. Some saves are copy protected and may not come back.'],
      ['account', 'Go to PlayStation Network, Sign In, Account Management, System Activation, and deactivate it for both Game and Video.'],
      ['out', 'Take out the disc.'],
      ['reset', "Go to Settings, System Settings, Restore PS3 System, and choose Full Format. Don't turn it off while it works."],
    ],
  },
  {
    name: 'PS Vita',
    lines: [
      ['save', 'Back up to a computer or a PS3 with Content Manager.'],
      ['account', 'While signed in, deactivate it in Settings, PlayStation Network, System Activation, for both Game and Video.'],
      ['out', 'Take out the game and the memory card. The card keeps what is on it.'],
      ['reset', 'Go to Settings, Format, Restore This System.'],
    ],
  },
  {
    name: 'PSP',
    lines: [
      ['save', 'Copy your saves to the Memory Stick or a computer.'],
      ['account', 'If you signed in to PlayStation Network on it, deactivate it in Account Management, System Activation.'],
      ['out', 'Take out the disc and the Memory Stick. Your saves stay on the stick.'],
      ['reset', 'Go to Settings, System Settings, Restore Default Settings. A PSP Go also has Format System Storage, which wipes its memory.'],
    ],
  },
  {
    name: 'Xbox One and Series X and S',
    lines: [
      ['save', 'Go online and let your saves sync. Anything that has not uploaded is lost.'],
      ['out', 'Take out the disc and any drives you plugged in.'],
      ['account', "In Settings, General, Personalisation, My home Xbox, stop it being your home Xbox."],
      ['reset', 'Go to Settings, System, Console info, Reset console, and choose Reset and remove everything.'],
      ['account', "Once it's gone, take it off your devices on your Microsoft account."],
    ],
  },
  {
    name: 'Xbox 360',
    lines: [
      ['save', 'Copy your saves to a USB stick, and move your profile to it.'],
      ['out', 'Take out the disc and the stick.'],
      ['account', 'Turn off parental controls and remove the passcode.'],
      ['watch', 'Write down the serial number, in Console Settings, System Info. Formatting the drive asks for it.'],
      ['reset', 'In System Settings, Storage (Memory on older software), pick the hard drive, press Y and choose Format. Do the same for any other storage.'],
    ],
  },
  {
    name: 'Switch 2',
    lines: [
      ['save', 'Back up your saves with Save Data Cloud. It needs a paid membership, and not every game uses it. Moving to another Switch? Data Management can send saves across for free.'],
      ['account', 'In the eShop, pick your icon, then Settings. Under Pass-enabled Console, choose Deregister. Do it for every account on it.'],
      ['out', 'Take out the game card and the microSD Express card.'],
      ['reset', 'While online, go to System Settings, System, Formatting Options, Restore Factory Settings. Offline, it stays registered to you.'],
    ],
  },
  {
    name: 'Switch',
    lines: [
      ['save', 'Back up your saves with Save Data Cloud. It needs a paid membership, and not every game uses it. Moving to another Switch? Data Management can send saves across for free.'],
      ['account', 'In the eShop, pick your icon. Under Pass-enabled Console, choose Deregister. Do it for every account on it.'],
      ['out', 'Take out the game card and the microSD card.'],
      ['reset', 'While online, go to System Settings, System, Formatting Options, Restore Factory Settings. Offline, it stays registered to you.'],
    ],
  },
  {
    name: 'Wii U',
    lines: [
      ['watch', "Don't delete your Nintendo Network ID. That loses the eShop games you bought with it, including on a 3DS."],
      ['save', "Saves on its USB drive or SD card stop working once it's wiped, so finish with them first."],
      ['out', 'Take out the disc, the SD card and the USB drive.'],
      ['reset', 'While online, go to System Settings, Delete All Content and Settings, Delete Everything. Your Nintendo Network ID still belongs to this console, so the ID will not work on another Wii U.'],
    ],
  },
  {
    name: 'Wii',
    lines: [
      ['save', "Copy your saves to an SD card in Data Management, Save Data. Some games don't let you."],
      ['account', 'If you used the Wii Shop Channel, remove your account in its settings. That gives up your downloaded games for good.'],
      ['out', 'Take out the disc, the SD card and any GameCube memory cards.'],
      ['reset', 'Go to Wii System Settings, Format Wii System Memory. Everything saved on the console goes.'],
    ],
  },
  {
    name: '3DS and 2DS',
    lines: [
      ['save', 'Moving to another 3DS? Do a System Transfer first. It is the only way to move your Nintendo Network ID, and what you bought stays behind without it.'],
      ['account', 'No Nintendo Network ID on it? After any System Transfer, delete the eShop account in the eShop, under Settings / Other. Expect to lose what you bought.'],
      ['out', "Take out the game and the SD card. Downloaded games on the card stop working once it's wiped."],
      ['reset', 'While online, go to System Settings, Other Settings, Format System Memory, on the last page.'],
    ],
  },
  {
    name: 'DSi',
    lines: [
      ['account', 'If you used the DSi Shop, remove your account in its settings. That gives up your downloaded games for good.'],
      ['out', 'Take out the game and the SD card.'],
      ['reset', 'Go to System Settings, Format System Memory, on the last page.'],
    ],
  },
  {
    name: 'Steam Deck',
    lines: [
      ['save', "Check your games use Steam Cloud, and copy off the saves of any that don't."],
      ['out', 'Take out the microSD card.'],
      ['reset', 'Press the Steam button and go to Settings, System, Factory Reset.'],
      ['account', 'Already gave it away? In your Steam account settings, Manage Steam Guard, sign out of every device.'],
    ],
  },
];
