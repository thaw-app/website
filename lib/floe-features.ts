import { repoUrl } from './shared';

/**
 * What Floe's page leads with, in this order, taken from Floe's README and release notes
 * (through 0.8.0). What is planned and not built is on Floe's roadmap, not here.
 */
export const floeFeatures = [
  {
    title: 'One hotkey, one search',
    detail:
      'Apps, commands, quicklinks and System Settings panes, ranked by how often and how recently you use them. Give the ones you use most an alias, a hotkey or a place at the top.',
  },
  {
    title: 'Runs Raycast extensions',
    detail:
      'Unmodified, including the ones Raycast has already installed. An Extension Store page installs and updates them.',
  },
  {
    title: 'The basics, built in',
    detail:
      'Snippets, emoji, a clipboard history, file and screenshot search, window tiling, calendar, a calculator that converts units, system commands and the menu bar’s items. Turn it on and your Apple Shortcuts run by name too.',
  },
  {
    title: 'Your own apps',
    detail:
      'Pick the terminal, editor, browser, notes app and clipboard manager you already use, and Floe hands work to them. A host from your SSH configuration opens in your terminal.',
  },
  {
    title: 'Ask AI',
    detail:
      'Type ask and a question, and the answer shows in the launcher. You choose who answers, and a switch keeps all AI on your Mac.',
  },
  {
    title: 'Private',
    detail:
      'No analytics, no telemetry, no account. A Privacy page in Settings lists every permission and everything Floe contacts.',
  },
];

/**
 * Everything else, by name, filed under what it is for: begun from the full feature list
 * Floe's README once folded away, and kept up from its release notes. Six groups, so two or
 * three to a row leaves no cell empty. Each says what it is in a sentence, in the words of
 * Floe's release notes, which opens under its name (components/hover-lines.tsx).
 */
export const floeAlso = [
  {
    group: 'Search',
    names: [
      {
        name: 'Aliases and hotkeys',
        about: 'Give an app or a command a short name or a key combination of its own.',
      },
      {
        name: 'Favorites',
        about: 'Mark the apps and commands you use most and they stay at the top.',
      },
      {
        name: 'Favorites in your order',
        about:
          'Move a favorite up or down, and that is the order they keep when the search is empty.',
      },
      {
        name: 'Results you pick come first',
        about:
          'A result you open a few times from the same letters leads them next time, such as Safari for s.',
      },
      {
        name: 'Typos and other names',
        about:
          'Apps answer to a typo or two, to their names in your Mac’s language, and to a Latin spelling such as weixin for 微信.',
      },
      {
        name: 'Apps in your own folders',
        about: 'Add folders in Settings, and the apps in them show up in the search.',
      },
      {
        name: 'Keys of your own',
        about:
          'Move the selection with keys such as Control-J and Control-K, beside the arrow keys or in their place.',
      },
      {
        name: 'Quick Pick',
        about:
          'Command-1 to Command-9 run the first nine results in the search, Clipboard History, Search Files and the menu bar search. Settings gives them keys of your own.',
      },
      {
        name: 'Input methods',
        about:
          'The search answers the letters an input method is still composing, and Floe can switch to an ASCII-capable input source each time it opens.',
      },
      {
        name: 'Scopes',
        about:
          'Start a search with files, menu, tabs, windows, bookmarks or recent to look in that one place.',
      },
      {
        name: 'Window switcher',
        about: 'Type windows and a title to switch to an open window, minimise it or close it.',
      },
      {
        name: 'Bookmarks',
        about:
          'Type bookmarks and some text to find a bookmark in Chrome, Brave, Edge, Arc, Vivaldi, Dia or Helium.',
      },
      {
        name: 'Recent files of an app',
        about: 'Press Tab on an app to see the files you used lately that open in it.',
      },
      {
        name: 'Open browser tabs',
        about: 'Tabs open in Safari, Dia or Helium show in your results once you turn this on.',
      },
      {
        name: 'Web apps',
        about: 'Web apps you installed from a browser show up in the search too.',
      },
      {
        name: 'Search history',
        about: 'Press the Up arrow to bring back your last 50 searches that opened something.',
      },
      {
        name: 'Every keyword, listed',
        about: 'Type keywords or a question mark to see every word the search answers to.',
      },
      {
        name: 'Quick Look',
        about: 'Press Command-Y on a file to see it in Quick Look.',
      },
      {
        name: 'File search',
        about:
          'Find files by name, in iCloud Drive too. Turn on Fast file search and the ones you opened lately come first.',
      },
      {
        name: 'Paths complete as you type',
        about:
          'Type a path such as ~/Desk and Floe completes it. Tab fills in the selected file or folder.',
      },
    ],
  },
  {
    group: 'Commands',
    names: [
      { name: 'Shell commands', about: 'Type > and a command to run it in the background.' },
      {
        name: 'Saved commands',
        about: 'Save a command under a name and the search finds it afterwards.',
      },
      {
        name: 'Script commands',
        about:
          'Scripts written for Raycast, placed in Floe’s Scripts folder, show up in the search.',
      },
      { name: 'Manual pages', about: 'Type man and a program’s name to open its manual.' },
      {
        name: 'Actions menu',
        about:
          'Press Command-K on an app or a file for its actions, such as Quit, Show in Finder, Open With and Move to Trash.',
      },
      {
        name: 'Choose what Return does',
        about:
          'In Settings, set what Return does on an app, a file, a folder or a link, and which rows the Actions menu shows.',
      },
      {
        name: 'A picker for scripts',
        about: 'A script can hand Floe a list and get back the line you choose.',
      },
      {
        name: 'Checkpoints',
        about:
          'Type pause and a name to save your open files, browser tabs and a note for later. Press Command-K to hide or quit those apps as well.',
      },
      {
        name: 'Receipts, with undo',
        about: 'Floe lists what it changed, and Return puts a file back from the Trash.',
      },
      {
        name: 'Homebrew',
        about: 'Type brew and a package to install or upgrade it in your terminal.',
      },
    ],
  },
  {
    group: 'Day to day',
    names: [
      {
        name: 'Reminders',
        about: 'Type remind and a sentence to add a reminder to Apple Reminders, with its date.',
      },
      {
        name: 'Calendar events',
        about: 'Type event and a sentence to add an event to Apple Calendar.',
      },
      {
        name: 'Up Next',
        about:
          'Up Next shows the meeting about to start above the empty search, once Floe has calendar access.',
      },
      {
        name: 'Timers',
        about:
          'Type timer 10 minutes to start a countdown that ends with a notification and a sound.',
      },
      {
        name: 'Contacts',
        about: 'Type contact and a name to find someone, then call, message or email them.',
      },
      {
        name: 'Mail and message drafts',
        about: 'Type mail or message to open a draft, and nothing is sent until you send it.',
      },
      {
        name: 'Notes, and daily notes',
        about: 'Type note and some text to save it to your notes app or add to today’s note.',
      },
      {
        name: 'Browse notes',
        about:
          'Read and write the notes in a folder you chose, such as an Obsidian vault, without leaving Floe.',
      },
      {
        name: 'Notes by the words in them',
        about:
          'Browse Notes finds notes by the words in them, listed after the notes named like your search.',
      },
      {
        name: 'Places in Maps',
        about:
          'Type maps and what you are looking for to find places with Apple Maps. What you type is sent to Apple.',
      },
    ],
  },
  {
    group: 'Built in',
    names: [
      {
        name: 'Calculator and unit conversion',
        about: 'Type a sum or a unit, such as 5 ft 10 in to cm, and get the answer.',
      },
      {
        name: 'Sums in words',
        about:
          'The calculator reads sums in words, such as 2 plus 2, square root of 625 and 20% off 80.',
      },
      {
        name: 'Questions about dates',
        about: 'Ask about dates, such as days until 25 dec, 35 days ago or monday in 3 weeks.',
      },
      {
        name: 'Currency conversion',
        about:
          'Floe converts money with the European Central Bank’s daily rates once you turn that on.',
      },
      {
        name: 'Money on its own',
        about:
          'An amount such as 500 yen or $20 converts to your region’s currency on its own, once exchange rates are on.',
      },
      {
        name: 'Actions on an answer',
        about:
          'Paste an answer into the app in front, copy its number without the unit, copy the whole calculation, or swap the units of a conversion.',
      },
      {
        name: 'Earlier calculations',
        about:
          'Type calc and a space to list the calculations you copied an answer from, kept for a month.',
      },
      {
        name: 'Dictionary',
        about:
          'Type define and a word to see the words that match and read an entry from the dictionaries on your Mac.',
      },
      {
        name: 'Time in another city',
        about: 'Type time in tokyo, or time 5pm in berlin, to see the time somewhere else.',
      },
      {
        name: 'Something to paste',
        about: 'Type uuid, password 24 or lorem 3, and Return copies what Floe made.',
      },
      {
        name: 'Text changes',
        about:
          'Type base64, urlencode, uppercase or sha256 and some text to change it. With no text, it changes what you last copied.',
      },
      {
        name: 'Snippets',
        about:
          'Keep pieces of text you type often, and Floe expands them for you. {cursor} says where the cursor goes.',
      },
      {
        name: 'Save as Snippet',
        about:
          'Command-S in Clipboard History keeps a copied text as a snippet named after its first line.',
      },
      {
        name: 'Quicklinks',
        about:
          'Links you keep in Floe show up in the search, and can fill in the selected text or the clipboard. Bring yours over from Raycast.',
      },
      {
        name: 'Emoji and symbols',
        about:
          'Find an emoji or a symbol by the words people use, so lol finds 😂, in the skin tone you choose.',
      },
      {
        name: 'Clipboard history',
        about:
          'Floe keeps what you copy: text with its formatting, links, images and files, and finds an image by the text in it. Return pastes one, and anything a password manager marks private is left out.',
      },
      {
        name: 'Filter what you copied',
        about:
          'Clipboard History has a filter for Text, Links, Images and Files beside its search.',
      },
      {
        name: 'Paste as Plain Text',
        about: 'Shift-Return in Clipboard History pastes a copied text without its formatting.',
      },
      {
        name: 'Apps Floe leaves out',
        about:
          'What you copy while an app you excluded is in front is not saved. Exclude one in Settings, or with Stop Saving Copies on a copy found in the search.',
      },
      {
        name: 'Screenshots',
        about:
          'Find a screenshot by its name or the text in it and paste it, or paste your newest one without opening Floe.',
      },
      {
        name: 'Narrow a screenshot search',
        about:
          'Start with name:, text: or date: to look only in names, only in the text read, or only at a day, a week or a month.',
      },
      {
        name: 'Translate',
        about:
          'Type translate and a sentence to see it in another language, translated by Apple on your Mac.',
      },
      {
        name: 'Translate Selection',
        about:
          'Translate Selection translates the text selected in the app in front, and takes a hotkey.',
      },
      {
        name: 'QR codes',
        about: 'Type qr and a link to make a QR code to copy, look at or save.',
      },
    ],
  },
  {
    group: 'System',
    names: [
      {
        name: 'Window tiling',
        about:
          'Move the window in front to the left, right, top or bottom half of its screen, maximize it or center it. Floe needs Accessibility access for it.',
      },
      {
        name: 'Windows across displays',
        about:
          'Move Window to Next Display and Move Window to Previous Display send the window in front to another display, where a tiled window keeps its tile.',
      },
      {
        name: 'Restore Window',
        about:
          'Restore Window puts the window in front back where it was, at the size it had, before Floe tiled or moved it.',
      },
      {
        name: 'Menu bar items',
        about: 'Search the menu bar’s items and open their menus from the keyboard.',
      },
      {
        name: 'Punkto',
        about: 'Type punkto to show the menu bar apps Punkto hides, or hide them again.',
      },
      {
        name: 'Apple Shortcuts',
        about:
          'Run the shortcuts you made in Apple’s Shortcuts app by name, once you turn this on.',
      },
      {
        name: 'Media controls',
        about: 'Play, pause or skip tracks in Spotify or Music, and see what is playing.',
      },
      {
        name: 'Focus',
        about: 'Turn Focus on or off, or on for a set time, with a Shortcut you name in Settings.',
      },
      { name: 'Wi-Fi and Bluetooth', about: 'Turn Wi-Fi or Bluetooth on and off from the search.' },
      {
        name: 'Sleep, lock and volume',
        about: 'Put your Mac to sleep, lock it, or turn the volume up, down or off.',
      },
      {
        name: 'Quit a process',
        about: 'Type kill and a name to see the running programs that match and ask one to quit.',
      },
      {
        name: 'What is on a port',
        about: 'Type port and a number to see which program is listening on that network port.',
      },
      {
        name: 'Sound devices',
        about:
          'Type output or input to choose which speakers or microphone your Mac uses, and see your AirPods’ battery.',
      },
      {
        name: 'Battery, disk, memory and IP',
        about:
          'Type battery, disk, memory or ip to see your Mac’s battery level, free disk space, memory use or IP address.',
      },
      {
        name: 'Colour and text from the screen',
        about:
          'Pick a colour from anywhere on screen, or drag over part of it to copy its text. Copying text needs Screen Recording.',
      },
      {
        name: 'The launcher’s look',
        about:
          'Pick a glass style, tint and shadow, or a compact layout that shows only the search field until you type.',
      },
      {
        name: 'Text size',
        about:
          'From Small to Extra Large, in the launcher and every window. The launcher grows with larger text.',
      },
      {
        name: 'VoiceOver',
        about:
          'VoiceOver reads the row the arrows are on in the launcher, its searches, extensions and Settings, and says toasts, errors and questions as they appear.',
      },
    ],
  },
  {
    group: 'Extensions and AI',
    names: [
      {
        name: 'Extension Store',
        about:
          'Browse, install and update extensions from a page inside Floe, as a list or as icons, and update them all at once. Type store to find it.',
      },
      {
        name: 'Raycast links',
        about:
          'A Raycast link from a web page or another app runs its command in Floe, once you agree, when Raycast isn’t installed.',
      },
      {
        name: 'Extensions that move windows',
        about:
          'Extensions such as Window Layouts can list the windows on your screen and move them, to lay them out or restore a saved layout.',
      },
      {
        name: 'Extension menu bar commands',
        about: 'You add an extension’s menu bar command yourself, and none starts on its own.',
      },
      {
        name: 'What each extension reached',
        about:
          'See the sites each extension contacted, the folders it touched and the programs it started.',
      },
      {
        name: 'Remove any extension',
        about:
          'Remove an extension whether Floe or Raycast installed it. Raycast loses it too, and it goes to the Trash so you can put it back.',
      },
      {
        name: 'Extension sign-in',
        about:
          'Extensions sign in to GitHub and GitLab through their command line tools, and to others through the browser.',
      },
      {
        name: 'Follow-up questions',
        about:
          'Ask again after an answer and Floe keeps the earlier questions in mind until you close it.',
      },
      {
        name: 'Apple Intelligence',
        about: 'Let Apple Intelligence on your Mac answer what you ask.',
      },
      { name: 'All AI on your Mac', about: 'One switch keeps every AI answer on your Mac.' },
      {
        name: 'Switch off what you don’t use',
        about:
          'Turn off AI, or a built-in command such as File Search or Clipboard History, and it leaves the search.',
      },
    ],
  },
];

/** What Floe works with: its sibling, and the extensions it runs. */
export const floeWorksWith = [
  // Thaw 3 is the first that hands its actions to a launcher (Thaw's notes for 3.0.0, and
  // Floe's for 0.1.0). Floe also runs on macOS 26, where Thaw is still Thaw 2.
  { name: 'Thaw', how: 'Thaw 3’s actions, in the search', href: '/', mark: 'thaw' },
  {
    name: 'Raycast extensions',
    how: 'Unmodified',
    href: 'https://github.com/raycast/extensions',
    mark: 'raycast',
  },
];

/**
 * What can answer Ask AI, as Floe's release notes list them: a command line tool you are
 * already signed in to, Apple Intelligence, or an OpenAI-compatible API, some of which run
 * on the Mac itself.
 */
export const floeAskAi = [
  {
    name: 'Claude',
    href: 'https://claude.com/product/claude-code',
    mark: 'claude',
  },
  {
    name: 'OpenAI',
    href: 'https://openai.com/codex',
    mark: 'openai',
  },
  { name: 'opencode', href: 'https://opencode.ai', mark: 'opencode' },
  { name: 'pi', href: 'https://pi.dev', mark: 'pi' },
  {
    name: 'Apple Intelligence',
    href: 'https://www.apple.com/apple-intelligence/',
    mark: 'apple-intelligence',
  },
  { name: 'Ollama', href: 'https://ollama.com', mark: 'ollama' },
  { name: 'LM Studio', href: 'https://lmstudio.ai', mark: 'lmstudio' },
  { name: 'OpenRouter', href: 'https://openrouter.ai', mark: 'openrouter' },
  { name: 'Z.ai', href: 'https://z.ai', mark: 'zai' },
];

export const floeDownload = `${repoUrl('floe')}/releases/latest`;

// Homebrew's own cask (Casks/f/floe.rb), which follows Floe's stable releases.
export const floeInstallCommand = 'brew install floe';

// What a person weighs before installing a launcher that runs other people's extensions.
export const floeInstallFacts = [
  {
    label: 'Needs',
    value: 'macOS 26 or later',
    detail: 'Floe is signed and notarised, and updates itself.',
  },
  {
    label: 'Needs',
    value: 'Accessibility',
    detail:
      'The one permission Floe requires. Calendar, Reminders, Contacts and Screen Recording are optional.',
  },
  {
    label: 'Know first',
    value: 'Floe is early',
    detail: 'Extensions are not sandboxed, so install only the ones you trust.',
  },
];
