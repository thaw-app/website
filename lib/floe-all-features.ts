import type { Feature, FeatureGroup } from './feature-groups';
import { floeAlso, floeFeatures } from './floe-features';

const told = new Map<string, Feature>([
  ...floeFeatures.map(({ title, detail }) => [title, { name: title, about: detail }] as const),
  ...floeAlso.flatMap(({ names }) => names.map((entry) => [entry.name, entry] as const)),
]);

/** A feature Floe's page already describes, in the words it has there. */
function home(name: string): Feature {
  const feature = told.get(name);
  if (!feature) throw new Error(`No feature called "${name}" in lib/floe-features.ts.`);
  return feature;
}

/** The release this list is of, and the macOS it needs, as Floe's docs give it. */
export const floeFeaturesOf = 'This is Floe 0.8, for macOS 26 or later.';

/**
 * Everything Floe 0.8.0 does, for /floe/features. The features Floe's page has keep their words,
 * and the rest come from Floe's release notes from 0.1.0 to 0.8.0, checked against the names in
 * its 0.8.0 settings (components/desktop/floe-pages.ts) and its docs (content/docs/floe). What a
 * later release changed is told as it is now, and what the docs say is not ready is not here.
 * Settings sync is here at the owner's word, in the words of its settings and its docs: the docs
 * still say nothing syncs until a release is signed for iCloud, and Floe's release workflow signs
 * with Resources/Floe-iCloud.entitlements and checks that it did. "The basics, built in" is
 * left to its parts, each of which has a card.
 */
export const floeAllFeatures: FeatureGroup[] = [
  {
    id: 'search',
    title: 'Search',
    features: [
      home('One hotkey, one search'),
      home('Aliases and hotkeys'),
      {
        name: 'Alias and hotkey from a result',
        about:
          'Set Alias and Hotkey in a result’s Actions menu opens a small form for both in the launcher.',
      },
      home('Favorites'),
      home('Favorites in your order'),
      home('Results you pick come first'),
      {
        name: 'Reset Ranking',
        about:
          'Reset Ranking in a result’s Actions menu clears how often you opened it, so the search ranks it as new.',
      },
      {
        name: 'Scattered letters',
        about: 'Scattered letters match, and the letters that matched show in a stronger weight.',
      },
      home('Typos and other names'),
      home('Apps in your own folders'),
      home('Web apps'),
      {
        name: 'Hide from Search',
        about:
          'Take an app or a command out of the search. Settings lists what is hidden and brings it back.',
      },
      home('Scopes'),
      home('Window switcher'),
      home('Bookmarks'),
      home('Open browser tabs'),
      {
        name: 'Web addresses',
        about: 'A web address typed in full leads the results and opens in your browser.',
      },
      home('Search history'),
      home('Every keyword, listed'),
      {
        name: 'Fallbacks',
        about:
          'Choose what Floe offers under every search and in what order: a shell command, Search Files, Ask AI, a quicklink that searches or an extension command that takes text.',
      },
      {
        name: 'Fallbacks from the Actions menu',
        about:
          'A fallback’s Actions menu has Move Up in Fallbacks, Move Down in Fallbacks and Remove from Fallbacks, and a search quicklink or a command that takes text has Add to Fallbacks.',
      },
      home('Keys of your own'),
      home('Quick Pick'),
      {
        name: 'A section at a time',
        about: 'Command-Up and Command-Down move through the search a section at a time.',
      },
      {
        name: 'Back to where you were',
        about:
          'Escape takes you back to the view you came from, such as your file search after you opened Clipboard History over it.',
      },
      {
        name: 'Return to root search',
        about: 'Choose how long a closed launcher keeps the command you had open.',
      },
      home('Input methods'),
    ],
  },
  {
    id: 'files',
    title: 'Files',
    features: [
      home('File search'),
      home('Paths complete as you type'),
      {
        name: 'Sort a folder',
        about:
          'Command-Shift-S sorts the folder of a typed path by what you use, by name, by date modified or by date created, and Floe keeps the order you chose.',
      },
      {
        name: 'Hidden files',
        about:
          'Command-Shift-Period shows hidden files while you type a path, and hides them again.',
      },
      home('Quick Look'),
      home('Recent files of an app'),
      {
        name: 'Get Info',
        about:
          'Get Info in the Actions menu of a file, a folder or an app opens Finder’s info window for it.',
      },
      {
        name: 'Show Package Contents',
        about:
          'Show Package Contents in an app’s Actions menu opens the folder inside the app in Finder.',
      },
      home('Screenshots'),
      home('Narrow a screenshot search'),
      {
        name: 'Screenshots as a grid or a list',
        about:
          'Show your screenshots as a grid or a list, and make the thumbnails larger or smaller.',
      },
      {
        name: 'Where screenshots are saved',
        about:
          'Choose where macOS saves screenshots, and add the other folders Floe should look in.',
      },
    ],
  },
  {
    id: 'actions',
    title: 'Actions',
    features: [
      home('Actions menu'),
      {
        name: 'Search the Actions menu',
        about:
          'The Actions menu opens inside the launcher, with a search field and the keys that run each row.',
      },
      home('Choose what Return does'),
      {
        name: 'Actions in your order',
        about: 'Choose which rows the Actions menu shows, in what order and on which keys.',
      },
      {
        name: 'An app’s hotkey runs its action',
        about: 'An app’s hotkey runs its primary action, the one you set in Settings.',
      },
      {
        name: 'Scripts as actions',
        about:
          'A script can name the kinds of result it acts on, such as files or text, and it shows in their Actions menu.',
      },
      home('Receipts, with undo'),
    ],
  },
  {
    id: 'commands',
    title: 'Commands',
    features: [
      home('Shell commands'),
      {
        name: 'Other ways to run a command',
        about:
          'Command-Return opens it in your terminal, Option-Return shows everything it printed, and Shift-Return runs it in the Finder folder in front.',
      },
      {
        name: 'Suggestions while you type',
        about:
          'Floe suggests earlier commands from your shell history, programs and paths, and Tab finishes the selected one.',
      },
      {
        name: 'Commands without the prefix',
        about:
          'A command that starts with a program on your Mac and has a flag, a path or a pipe in it is offered under the other results.',
      },
      {
        name: 'A prefix of your choice',
        about: 'Change the prefix that starts a shell command from > to $ or !.',
      },
      home('Saved commands'),
      home('Manual pages'),
      home('Script commands'),
      home('A picker for scripts'),
      home('Homebrew'),
      {
        name: 'SSH hosts',
        about:
          'The hosts in your SSH configuration are in the search, and Return connects to one in your terminal.',
      },
      home('Checkpoints'),
      {
        name: 'Resume a checkpoint',
        about:
          'Search for a checkpoint’s name to open its files, folders and browser tabs again, with your note.',
      },
    ],
  },
  {
    id: 'calculator',
    title: 'Calculator',
    features: [
      home('Calculator and unit conversion'),
      {
        name: 'Sums the way people type them',
        about: '200 + 10% is 220, 100 f to c converts a temperature, and today + 3 days is a date.',
      },
      home('Sums in words'),
      home('Questions about dates'),
      {
        name: 'Functions and more units',
        about:
          'It has functions such as round, max and gcd, and takes 2rem in px or 100 months in years and months.',
      },
      home('Currency conversion'),
      home('Money on its own'),
      home('Actions on an answer'),
      home('Earlier calculations'),
      home('Time in another city'),
      {
        name: 'A time from one place to another',
        about:
          'Type 5pm ldn in sf to take a time of day from one place to another. time in 4 hours and time diff paris answer too.',
      },
    ],
  },
  {
    id: 'clipboard',
    title: 'Clipboard and text',
    features: [
      home('Clipboard history'),
      home('Filter what you copied'),
      home('Paste as Plain Text'),
      {
        name: 'Pinned copies',
        about: 'Pin a copy and it stays when you clear the rest.',
      },
      {
        name: 'Quick Look for copies',
        about:
          'Press Command-Y in Clipboard History, or Space after moving with the arrow keys, to preview copied files.',
      },
      home('Apps Floe leaves out'),
      home('Snippets'),
      home('Save as Snippet'),
      {
        name: 'Snippets by their text',
        about: 'The search finds a snippet by the words in its text, from three letters on.',
      },
      {
        name: 'Snippets skip password fields',
        about:
          'Type a snippet’s keyword in any app and Floe replaces it with the snippet, except in password fields.',
      },
      home('Quicklinks'),
      {
        name: 'A quicklink’s own app',
        about: 'A quicklink can open in an app of its own, chosen under Open with.',
      },
      {
        name: 'Duplicate',
        about: 'Duplicate in a snippet’s or a quicklink’s editor starts a new one from it.',
      },
      home('Emoji and symbols'),
      {
        name: 'Words of your own for an emoji',
        about: 'Set Alias on an emoji gives it words of your own to find it by.',
      },
      home('Text changes'),
      home('Something to paste'),
      home('Translate'),
      home('Translate Selection'),
      home('Dictionary'),
      home('QR codes'),
    ],
  },
  {
    id: 'day',
    title: 'Day to day',
    features: [
      home('Reminders'),
      {
        name: 'Reminders in a list',
        about:
          'End the sentence with a list’s name, as in remind call mom tomorrow at 5pm in Work, to put the reminder there.',
      },
      home('Calendar events'),
      home('Up Next'),
      {
        name: 'A meeting’s link',
        about:
          'A calendar event with a meeting has Copy Address in its Actions menu, which copies the meeting’s link.',
      },
      home('Timers'),
      home('Contacts'),
      home('Mail and message drafts'),
      home('Notes, and daily notes'),
      {
        name: 'Tasks and a log',
        about:
          'Type todo to add a checkbox to the day’s note, or log to add a line with the time in front.',
      },
      home('Browse notes'),
      home('Notes by the words in them'),
      {
        name: 'Floating Note',
        about:
          'Floating Note keeps one note above other apps, on every Space and beside full-screen apps, and stays when the launcher closes.',
      },
      home('Places in Maps'),
    ],
  },
  {
    id: 'system',
    title: 'System',
    features: [
      home('Window tiling'),
      home('Windows across displays'),
      home('Restore Window'),
      home('Menu bar items'),
      {
        name: 'Menu commands',
        about:
          'Search Menu Items lists the commands in the menus of the app in front, and Return runs one in that app.',
      },
      {
        name: 'Thaw',
        about:
          'With Thaw installed, its actions are in the search: the hidden sections, swap, Zen Mode, the Thaw Bar, the layout and the application menus.',
      },
      home('Punkto'),
      home('Apple Shortcuts'),
      {
        name: 'Shortcuts and Siri',
        about:
          'Open Floe, Run Command and Search Menu Bar Items are actions in Apple’s Shortcuts app, and Siri runs them too.',
      },
      home('Media controls'),
      home('Focus'),
      home('Wi-Fi and Bluetooth'),
      home('Sleep, lock and volume'),
      {
        name: 'Restart, shut down and log out',
        about:
          'Restart, shut down or log out, put the displays to sleep, empty the Trash or eject all disks.',
      },
      {
        name: 'Dark Mode and Keep Awake',
        about: 'Switch Dark Mode, keep your Mac awake, hide the other apps or quit them all.',
      },
      home('Quit a process'),
      home('What is on a port'),
      home('Sound devices'),
      home('Battery, disk, memory and IP'),
      home('Colour and text from the screen'),
    ],
  },
  {
    id: 'extensions',
    title: 'Extensions',
    features: [
      home('Runs Raycast extensions'),
      home('Extension Store'),
      {
        name: 'An extension’s page in the store',
        about:
          'Its page shows its screenshots, its categories, its commands and whether it needs setup before it runs.',
      },
      home('Raycast links'),
      home('Extensions that move windows'),
      home('Extension menu bar commands'),
      {
        name: 'An alias and a hotkey for each command',
        about:
          'An extension’s page in Settings has a line for each command, with its alias, its hotkey and its switch.',
      },
      {
        name: 'Turn off an extension or a command',
        about:
          'What is off leaves the search, and a hotkey, the menu bar or Shortcuts will not run it.',
      },
      home('What each extension reached'),
      home('Remove any extension'),
      home('Extension sign-in'),
      {
        name: 'Passwords in the Keychain',
        about: 'An extension’s passwords and tokens are kept in the Keychain.',
      },
      {
        name: 'Only the variables tools need',
        about:
          'Extensions get only the shell variables tools need, such as PATH and HOME, unless you pass on everything your shell exports.',
      },
      {
        name: 'The browser tab in front',
        about: 'Extensions read the browser tab in front, with no browser extension to install.',
      },
      {
        name: 'Floe’s clipboard history',
        about: 'Extensions that read your clipboard history read Floe’s.',
      },
      {
        name: 'Quick Pick in extensions',
        about: 'Quick Pick can run a row’s main action in an extension’s list or grid.',
      },
      {
        name: 'When a command fails',
        about:
          'When a command throws, crashes or hangs, Floe shows the log and lets you run it again.',
      },
      {
        name: 'A limit on memory',
        about:
          'An extension that holds more than 1 GB of memory is stopped, and Floe says how much it held.',
      },
      {
        name: 'For extension authors',
        about: 'An extension you are writing runs again when you save it.',
      },
    ],
  },
  {
    id: 'ai',
    title: 'Ask AI',
    features: [
      home('Ask AI'),
      {
        name: 'Ask from any search',
        about: 'Pick the Ask AI row under any search to ask what you typed.',
      },
      home('Follow-up questions'),
      {
        name: 'Three kinds of source',
        about:
          'A command line tool you are signed in to, an OpenAI-compatible API, or Apple Intelligence on your Mac.',
      },
      home('Apple Intelligence'),
      {
        name: 'A model on your Mac',
        about: 'Point Floe at a model server running on your Mac, and nothing leaves the machine.',
      },
      home('All AI on your Mac'),
      {
        name: 'Who answered',
        about: 'Each answer says who answered and whether it stayed on your Mac.',
      },
      {
        name: 'A key for each service',
        about: 'Each AI service keeps its own API key, in the Keychain.',
      },
      {
        name: 'Pictures show as links',
        about:
          'Pictures in an answer open only when you click them, so an answer can’t send your conversation to an address of its own.',
      },
      {
        name: 'AI for extensions',
        about: 'Extensions that ask AI a question get their answer from the source you chose.',
      },
    ],
  },
  {
    id: 'settings',
    title: 'Settings',
    features: [
      home('Your own apps'),
      {
        name: 'An editor in your terminal',
        about: 'The editor you choose can be one that runs in your terminal.',
      },
      {
        name: 'A clipboard manager of your own',
        about:
          'Choose a clipboard manager and Clipboard History opens it. Floe then saves no copies.',
      },
      home('The launcher’s look'),
      {
        name: 'Follow Thaw’s appearance',
        about:
          'The launcher can follow Thaw’s menu bar appearance: its tint, glass, border and shadow.',
      },
      {
        name: 'Search field beam',
        about:
          'A beam of light sweeps around the search field. Choose Colorful, Mono, Ocean or Sunset and its frame rate, or turn it off.',
      },
      {
        name: 'Search field corners',
        about: 'A slider sets the search field’s corners, from square to round.',
      },
      {
        name: 'A search field of its own',
        about:
          'The search field can be its own piece of glass, with the results in a second piece below it.',
      },
      {
        name: 'The screen it opens on',
        about:
          'Choose the screen the launcher opens on. While that one is not connected, it opens on the screen with the pointer.',
      },
      {
        name: 'Theme',
        about: 'Settings and the welcome window can match the system or be Light, Dark or Black.',
      },
      home('Text size'),
      home('VoiceOver'),
      {
        name: 'Differentiate Without Color',
        about: 'With Differentiate Without Color on, a toast shows a tick or a cross.',
      },
      {
        name: 'Dock and menu bar',
        about: 'Choose whether Floe shows in the Dock and whether it shows in the menu bar.',
      },
      {
        name: 'Launch at login',
        about: 'Floe can open when you log in.',
      },
      home('Private'),
      {
        name: 'See what Floe can reach',
        about:
          'A button on the Privacy page opens a web page with the permissions Floe asks for, the addresses it contacts and the risks that remain.',
      },
      {
        name: 'Permissions when you ask',
        about: 'A permission asks only when you press its button.',
      },
      home('Switch off what you don’t use'),
      {
        name: 'Remember searches',
        about:
          'Turn off Remember searches and Floe forgets the searches the Up arrow brings back, and stops ranking by the results you pick and keeping your calculations.',
      },
      {
        name: 'Detailed logging',
        about:
          'Detailed logging writes launch times, slow searches and failures to a folder on your Mac, and never what you type or ask.',
      },
      {
        name: 'Your settings in one file',
        about:
          'Export your settings to one file and import them on another Mac. Passwords stay out.',
      },
      {
        name: 'Sync through iCloud',
        about:
          'Switch on Sync settings with iCloud and your aliases, hotkeys, favorites, hidden results, appearance, snippets and quicklinks follow you to your other Macs. Extension passwords and API keys go through iCloud Keychain, by a switch of its own. Clipboard history, receipts and what you search are never sent.',
      },
      {
        name: 'Search the settings',
        about: 'Search the settings from the top of the Settings window’s sidebar.',
      },
      {
        name: 'Recording a shortcut',
        about:
          'Recording a shortcut shows the keys you hold as key caps, and the control shakes when a key needs a modifier.',
      },
      {
        name: 'Updates',
        about:
          'Floe checks for updates, downloads them too, or does neither, from the Stable or the Beta channel.',
      },
      {
        name: 'Staying on a test release',
        about:
          'About says when Floe stays on a test release until your update channel has a newer version, with a button to download the latest stable one.',
      },
    ],
  },
];
