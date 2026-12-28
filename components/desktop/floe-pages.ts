import {
  Box,
  Command,
  CornerDownLeft,
  CornerDownRight,
  Droplet,
  Hand,
  HardDrive,
  Keyboard,
  LayoutGrid,
  Link as LinkIcon,
  type LucideIcon,
  MessageCircleQuestionMark,
  Network,
  Paintbrush,
  PanelTop,
  Puzzle,
  RefreshCw,
  Rows2,
  Settings,
  ShoppingBag,
  SquareDashed,
  SquareTerminal,
  TextQuote,
} from 'lucide-react';
import type { FloeData, FloeSettings, Hotkey, Quicklink } from './model';

// Each icon is Lucide's nearest to the SF Symbol the app uses for the page or the tab
// (gearshape, paintbrush, keyboard, hand.raised, command, return, square.grid.2x2, link,
// arrow.turn.down.right, text.quote, questionmark.bubble, arrow.triangle.2.circlepath, bag,
// cube). SF Symbols are Apple's and cannot be served from a website.

export type Value = boolean | string | number;

/**
 * One line of a settings group. `when` hides it until another setting calls for it, and `off`
 * dims it, with its control out of reach, while another setting rules it out.
 */
export type Row = {
  when?: (settings: FloeSettings) => boolean;
  off?: (settings: FloeSettings, data: FloeData) => boolean;
} & (
  | { kind: 'toggle'; id: string; label: string; detail?: string }
  | {
      kind: 'picker';
      id: string;
      label: string;
      detail?: string;
      options: string[];
      /** Under a divider: choices that open a panel of the Mac's, which this desktop has not. */
      more?: string[];
    }
  // A choice of a few, drawn as pills in one capsule.
  | { kind: 'segmented'; id: string; label: string; detail?: string; options: string[] }
  | { kind: 'hotkey'; id: string; label: string; detail?: string }
  | {
      kind: 'buttons';
      label: string;
      detail?: string;
      /** A line in the fixed-width face between the name and its detail, as a path is shown. */
      path?: string;
      /** A small badge beside the name. */
      tag?: string;
      buttons: string[];
      /** The shortcuts its Restore Defaults puts back as Floe gives them. */
      restores?: string[];
    }
  | {
      kind: 'value';
      label: string;
      detail?: string;
      text?: string;
      /** A green badge in the control's place. */
      badge?: string;
      /** The line under it, where that depends on other settings. */
      told?: (settings: FloeSettings) => string;
    }
  | {
      kind: 'field';
      id: string;
      label: string;
      detail?: string;
      placeholder: string;
      /** Typed out of sight, and left out of an export, as the app keeps it in the Keychain. */
      secret?: boolean;
    }
  | {
      kind: 'slider';
      id: string;
      label: string;
      detail?: string;
      min: number;
      max: number;
      step: number;
      /** What stands before the track, where the app names its near end. */
      from?: string;
      /** What stands after it: the far end's name, or the value as the app writes it. */
      says: (value: number) => string;
    }
  | { kind: 'note'; text: string }
  // One of Floe's own commands: its name, an alias, a hotkey, and whether it is enabled.
  | { kind: 'command'; id: string; label: string }
  // Rows folded away under a name until it is opened.
  | { kind: 'fold'; label: string; rows: Row[] }
);

export interface Section {
  title?: string;
  footer?: string;
  /** The tab it is on, on a page that has tabs. */
  tab?: string;
  rows: Row[];
}

export interface Page {
  id: string;
  name: string;
  icon: LucideIcon;
  /** The heading over it in the sidebar, where it is the first of a group. */
  heading?: string;
  tabs?: { name: string; icon: LucideIcon }[];
  sections?: Section[];
}

/** The key under which a command's "Enabled" is kept; every one starts on. */
export const enabledKey = (id: string) => `enabled:${id}`;

const command = (label: string): Row => ({
  kind: 'command',
  id: label.toLowerCase().replaceAll(/[^a-z]+/g, '-'),
  label,
});

/** The places Quick Pick has keys for: the first nine results. */
export const quickPicks = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const pickId = (place: number) => `pick-${place}`;
/** The commands that move the selection. Floe gives them no keys beside the arrows. */
export const directions = ['next', 'previous'];

// SystemCommand.allCases, in its order.
const systemCommands = [
  'Lock Screen',
  'Sleep',
  'Sleep Displays',
  'Restart',
  'Shut Down',
  'Log Out',
  'Empty Trash',
  'Toggle Dark Mode',
  'Toggle Wi-Fi',
  'Toggle Mute',
  'Volume Up',
  'Volume Down',
  'Toggle Bluetooth',
  'Eject All Disks',
  'Toggle Keep Awake',
  'Hide Other Apps',
  'Quit All Apps',
  'Quit Floe',
  'Play/Pause',
  'Next Track',
  'Previous Track',
  'Now Playing',
  'Pick Color from Screen',
  'Copy Text from Screen',
  'Paste Latest Screenshot',
  'Tile Window Left',
  'Tile Window Right',
  'Tile Window Top',
  'Tile Window Bottom',
  'Move Window to Next Display',
  'Move Window to Previous Display',
  'Maximize Window',
  'Center Window',
  'Restore Window',
  'Translate Selection',
];

// The menu bar search kept the id it had before the others were listed with it.
const menuBarSearch: Row = { kind: 'command', id: 'menu-bar', label: 'Search Menu Bar Items' };

const skinTone: Row = {
  kind: 'picker',
  id: 'skin',
  label: 'Emoji skin tone',
  detail: 'Used for emoji in search results that come in skin tones.',
  options: [
    '👋 Default',
    '👋🏻 Light',
    '👋🏼 Medium-Light',
    '👋🏽 Medium',
    '👋🏾 Medium-Dark',
    '👋🏿 Dark',
  ],
};

const extensions: Section = {
  title: 'Extensions',
  tab: 'Extensions',
  rows: [
    {
      kind: 'toggle',
      id: 'raycast',
      label: 'Include extensions installed in Raycast',
      detail: 'Reads ~/.config/raycast/extensions. Their Raycast settings don’t carry over.',
    },
    { kind: 'buttons', label: 'Extensions folder', buttons: ['Show in Finder'] },
    { kind: 'value', label: 'Runtime', text: 'Bun, bundled with the app' },
  ],
};

const shellOff = (settings: FloeSettings) => settings.shell !== true;
const aiOff = (settings: FloeSettings) => settings.aiEnabled !== true;
const syncOff = (settings: FloeSettings) => settings.icloud !== true;

/** The choices of the AI page's first picker (AISource), which the rows under it follow. */
export const aiSources = {
  tools: 'A command line tool you are signed in to',
  api: 'An OpenAI-compatible API',
  apple: 'Apple Intelligence, on this Mac',
};
const asks = (source: string) => (settings: FloeSettings) => settings.aiSource === source;

// Where each service's API is (AIService.baseURL); the last is typed in by hand.
const aiHosts: Record<string, string> = {
  OpenAI: 'api.openai.com',
  OpenRouter: 'openrouter.ai',
  'Z.ai': 'api.z.ai',
  'Ollama, on this Mac': 'localhost',
  'LM Studio, on this Mac': 'localhost',
};

/** Privacy's line about AI (PrivacyNetwork.aiLine). No command line tool is installed here. */
function aiLine(settings: FloeSettings) {
  if (settings.aiSource === aiSources.apple) {
    return 'Questions are answered by Apple Intelligence on this Mac. Nothing is sent anywhere.';
  }
  if (settings.aiSource === aiSources.tools) {
    return settings.localAI === true
      ? 'A command line tool is chosen, which sends questions to its service. While the switch below is on, Floe does not ask it.'
      : 'The command line tool set on the AI page is not installed, so no question is sent.';
  }
  let host = aiHosts[String(settings.aiService)];
  if (!host) {
    try {
      host = new URL(String(settings.aiAddress)).hostname;
    } catch {
      return 'Questions go to the address set on the AI page, once it is filled in.';
    }
  }
  if (host === 'localhost') {
    return `Questions go to the server on this Mac at ${host}. Nothing leaves the machine.`;
  }
  return settings.localAI === true
    ? `${host} is chosen, which is not on this Mac. While the switch below is on, Floe refuses to ask it, so no question is sent.`
    : `Questions go to ${host}, with your key, and nowhere else.`;
}

/** Privacy's line about iCloud (SettingsSyncText.privacyLine). */
function iCloudLine(settings: FloeSettings) {
  const neverSent =
    settings.keychain === true
      ? 'Extension passwords and API keys are kept in iCloud Keychain. Clipboard history, receipts and what you search are never sent.'
      : 'Passwords, keys, clipboard history, receipts and what you search are never sent.';
  if (settings.icloud !== true)
    return `Settings sync is off, so nothing is kept in iCloud. ${neverSent}`;
  const kept =
    settings.syncExtensions === true
      ? 'Aliases, hotkeys, favorites, hidden results, appearance, snippets, quicklinks and extension settings are kept in your iCloud account.'
      : 'Aliases, hotkeys, favorites, hidden results, appearance, snippets and quicklinks are kept in your iCloud account.';
  return `${kept} ${neverSent}`;
}

const percent = (value: number) => `${Math.round(value)}%`;

// Every name, line of help and choice below is the one in Floe 0.8.0's own settings (its
// SettingsView and the panes beside it), in the order the app shows them: the pages down the
// sidebar (SettingsSidebarRows), and on a page its tabs, groups and rows. The pages for
// installed extensions are not here, as a new Floe has none.
export const pages: Page[] = [
  {
    id: 'general',
    name: 'General',
    icon: Settings,
    sections: [
      {
        title: 'Floe',
        rows: [
          { kind: 'hotkey', id: 'open', label: 'Open Floe' },
          { kind: 'toggle', id: 'login', label: 'Launch at Login' },
          { kind: 'toggle', id: 'dock', label: 'Show in Dock' },
          { kind: 'toggle', id: 'menuBar', label: 'Show in Menu Bar' },
          { kind: 'toggle', id: 'updates', label: 'Automatically check for updates' },
          {
            kind: 'picker',
            id: 'root',
            label: 'Return to root search',
            detail: 'How long a closed launcher keeps the command you had open.',
            options: ['Immediately', 'After 30 seconds', 'After 90 seconds', 'After 5 minutes'],
          },
          {
            kind: 'segmented',
            id: 'theme',
            label: 'Theme',
            detail: 'Applies to Settings and the welcome window. Black suits OLED displays.',
            options: ['Match System', 'Light', 'Dark', 'Black'],
          },
          {
            kind: 'segmented',
            id: 'textSize',
            label: 'Text size',
            detail:
              'Applies to the launcher and every window. The launcher grows with larger text.',
            options: ['Small', 'Default', 'Large', 'Extra Large'],
          },
        ],
      },
      {
        title: 'Welcome',
        rows: [
          {
            kind: 'buttons',
            label: 'Welcome window',
            detail: 'The introduction from the first launch.',
            buttons: ['Show Welcome'],
          },
        ],
      },
    ],
  },
  {
    id: 'appearance',
    name: 'Appearance',
    icon: Paintbrush,
    tabs: [
      { name: 'Layout', icon: Rows2 },
      { name: 'Glass and Tint', icon: Droplet },
      { name: 'Border and Shadow', icon: SquareDashed },
    ],
    sections: [
      {
        title: 'Thaw',
        rows: [{ kind: 'toggle', id: 'followThaw', label: 'Follow Thaw’s appearance' }],
      },
      {
        title: 'Layout',
        tab: 'Layout',
        rows: [
          {
            kind: 'segmented',
            id: 'layout',
            label: 'Launcher layout',
            detail:
              'Extended always shows the list. Compact shows only the search bar until you type.',
            options: ['Extended', 'Compact'],
          },
          {
            kind: 'picker',
            id: 'screen',
            label: 'Opens on',
            detail:
              'While the chosen screen is not connected, the launcher opens on the screen with the pointer.',
            options: ['The screen with the pointer'],
          },
          {
            kind: 'slider',
            id: 'corners',
            label: 'Search field corners',
            min: 0,
            max: 1,
            step: 0.05,
            from: 'Square',
            says: () => 'Round',
          },
          {
            kind: 'picker',
            id: 'beam',
            label: 'Search field beam',
            detail: 'Light that sweeps around the inside of the search field’s border.',
            options: ['Off', 'Colorful', 'Mono', 'Ocean', 'Sunset'],
          },
          {
            kind: 'slider',
            id: 'beamRate',
            label: 'Beam frame rate',
            detail: 'Fewer frames are lighter on the graphics card; more are smoother.',
            min: 15,
            max: 120,
            step: 15,
            says: (value) => `${value} fps`,
            when: (settings) => settings.beam !== 'Off',
          },
          {
            kind: 'toggle',
            id: 'separate',
            label: 'Separate the search field from the results',
            detail:
              'The search field is its own piece of glass, and the results are a second piece below it.',
          },
        ],
      },
      {
        title: 'Glass',
        tab: 'Glass and Tint',
        rows: [
          {
            kind: 'picker',
            id: 'glass',
            label: 'Effect',
            options: ['Match System', 'Regular', 'Clear', 'Liquid Glass', 'Dynamic Glass'],
          },
        ],
      },
      {
        title: 'Tint',
        tab: 'Glass and Tint',
        rows: [
          { kind: 'toggle', id: 'dynamicTint', label: 'Separate light and dark tints' },
          {
            kind: 'segmented',
            id: 'tint',
            label: 'Tint',
            options: ['None', 'Solid', 'Gradient'],
            when: (settings) => settings.dynamicTint !== true,
          },
          {
            kind: 'slider',
            id: 'tintOpacity',
            label: 'Opacity',
            min: 5,
            max: 100,
            step: 1,
            says: percent,
            when: (settings) => settings.dynamicTint !== true && settings.tint !== 'None',
          },
          {
            kind: 'segmented',
            id: 'tint',
            label: 'Light appearance',
            options: ['None', 'Solid', 'Gradient'],
            when: (settings) => settings.dynamicTint === true,
          },
          {
            kind: 'slider',
            id: 'tintOpacity',
            label: 'Opacity',
            min: 5,
            max: 100,
            step: 1,
            says: percent,
            when: (settings) => settings.dynamicTint === true && settings.tint !== 'None',
          },
          {
            kind: 'segmented',
            id: 'tintDark',
            label: 'Dark appearance',
            options: ['None', 'Solid', 'Gradient'],
            when: (settings) => settings.dynamicTint === true,
          },
          {
            kind: 'slider',
            id: 'tintDarkOpacity',
            label: 'Opacity',
            min: 5,
            max: 100,
            step: 1,
            says: percent,
            when: (settings) => settings.dynamicTint === true && settings.tintDark !== 'None',
          },
        ],
      },
      {
        title: 'Border',
        tab: 'Border and Shadow',
        rows: [
          { kind: 'toggle', id: 'border', label: 'Draw a border' },
          {
            kind: 'slider',
            id: 'borderWidth',
            label: 'Width',
            min: 0.5,
            max: 4,
            step: 0.1,
            says: (value) => `${Math.round(value * 10) / 10} pt`,
            when: (settings) => settings.border === true,
          },
        ],
      },
      {
        title: 'Shadow',
        tab: 'Border and Shadow',
        rows: [{ kind: 'toggle', id: 'shadow', label: 'Drop shadow' }],
      },
    ],
  },
  {
    id: 'keyboard',
    name: 'Keyboard',
    icon: Keyboard,
    sections: [
      {
        title: 'Navigation',
        rows: [
          { kind: 'note', text: 'Keys that move the selection up or down.' },
          { kind: 'hotkey', id: 'next', label: 'Select Next' },
          { kind: 'hotkey', id: 'previous', label: 'Select Previous' },
          {
            kind: 'toggle',
            id: 'arrows',
            label: 'Also use arrow keys',
            detail: 'To switch them off, give both directions keys of their own.',
            off: (_settings, data) => !data.hotkeys.next || !data.hotkeys.previous,
          },
          { kind: 'buttons', label: '', buttons: ['Restore Defaults'], restores: directions },
        ],
      },
      {
        title: 'Quick Pick',
        rows: [
          {
            kind: 'note',
            text: 'Keys that run one of the first nine results in the search, Clipboard History, Search Files and the menu bar search.',
          },
          ...quickPicks.map(
            (place): Row => ({ kind: 'hotkey', id: pickId(place), label: `Run Result ${place}` }),
          ),
          {
            kind: 'segmented',
            id: 'quickPick',
            label: 'Show keys beside results',
            detail: 'While Held shows them while their modifier keys are down.',
            options: ['Always', 'While Held', 'Never'],
          },
          {
            kind: 'toggle',
            id: 'pickExtensions',
            label: 'Also use in extensions',
            detail:
              'Run a row’s main action in an extension’s list or grid. An extension’s own shortcuts come first. Extensions are made for Raycast, which doesn’t do this, so some may not behave as expected.',
          },
          {
            kind: 'buttons',
            label: '',
            buttons: ['Restore Defaults'],
            restores: quickPicks.map(pickId),
          },
        ],
      },
      {
        title: 'Input Source',
        rows: [
          {
            kind: 'toggle',
            id: 'ascii',
            label: 'Switch to ASCII when opening Floe',
            detail:
              'Select an ASCII-capable keyboard input source each time the launcher opens, instead of keeping the active input method.',
          },
        ],
      },
    ],
  },
  {
    id: 'privacy',
    name: 'Privacy',
    icon: Hand,
    tabs: [
      { name: 'Access', icon: Hand },
      { name: 'Network', icon: Network },
      { name: 'Kept on This Mac', icon: HardDrive },
    ],
    sections: [
      {
        title: 'Permissions',
        tab: 'Access',
        rows: [
          {
            kind: 'buttons',
            label: 'Accessibility',
            detail:
              'Find the items in your menu bar and read their names. Open an item’s menu when you pick it in the search. Search the menus of the app in front, and switch windows. Move and resize the window in front when you tile it.',
            buttons: ['Grant Access'],
          },
          {
            kind: 'buttons',
            label: 'Screen Recording',
            tag: 'Optional',
            detail:
              'Copy Text from Screen reads the text or the QR code in the part of the screen you drag over.',
            buttons: ['Grant Access'],
          },
          {
            kind: 'buttons',
            label: 'Folders',
            tag: 'Optional',
            detail:
              'Fast file search finds the files in Desktop, Documents and Downloads by name. macOS asks for each folder.',
            buttons: ['Grant Access'],
          },
          {
            kind: 'buttons',
            label: 'Notifications',
            tag: 'Optional',
            detail: 'A timer posts a notification with a sound when it ends.',
            buttons: ['Grant Access'],
          },
          {
            kind: 'buttons',
            label: 'Calendar',
            tag: 'Optional',
            detail:
              'Show your upcoming events and meeting links in the search. Add an event when you type event and a sentence.',
            buttons: ['Grant Access'],
          },
          {
            kind: 'buttons',
            label: 'Reminders',
            tag: 'Optional',
            detail: 'Add a reminder when you type remind and a sentence.',
            buttons: ['Grant Access'],
          },
          {
            kind: 'buttons',
            label: 'Contacts',
            tag: 'Optional',
            detail: 'Find people in your Contacts when you type contact and a name.',
            buttons: ['Grant Access'],
          },
        ],
      },
      {
        title: 'Search Sources',
        tab: 'Access',
        rows: [
          {
            kind: 'toggle',
            id: 'files',
            label: 'Files',
            detail:
              'Adds up to three files found by name, searched on this Mac. Type “files” and a name to see every match.',
          },
          {
            kind: 'toggle',
            id: 'tabs',
            label: 'Browser Tabs',
            detail:
              'Asks each running browser (Safari, Dia, Helium, Google Chrome, Brave Browser, Microsoft Edge, Vivaldi) for its open tabs and matches their titles and addresses. macOS asks for permission the first time, once per browser. The list stays on this Mac. Type “tabs” and a word to see every match.',
          },
          {
            kind: 'toggle',
            id: 'shortcuts',
            label: 'Apple Shortcuts',
            detail:
              'Finds the shortcuts you made in the Shortcuts app by name and runs the one you pick. Floe asks the Shortcuts command line tool for the names each time the launcher opens. The list stays on this Mac and is not saved. Type “shortcuts” and a space to see them all.',
          },
          {
            kind: 'toggle',
            id: 'fastFiles',
            label: 'Fast file search',
            detail:
              'Floe keeps the names of your files, in memory and in a file on this Mac, so file search answers as you type. Switching this off deletes the file. macOS will ask about Desktop, Documents, Downloads and iCloud Drive.',
          },
          {
            kind: 'value',
            label: 'SSH Hosts',
            detail:
              'Floe reads the host names in your SSH configuration to find them in the search, and connects by handing the name to your terminal.',
          },
        ],
      },
      {
        title: 'Shell Commands',
        tab: 'Access',
        rows: [
          {
            kind: 'value',
            label: 'Commands',
            detail:
              'A search that starts with the prefix runs as a command in your shell, with everything your account may do. Nothing asks first.',
          },
          {
            kind: 'value',
            label: 'Shell history',
            detail:
              'While a command is typed, the end of your shell’s history file is read to suggest earlier commands. Nothing from it is copied or kept.',
          },
          {
            kind: 'value',
            label: 'Processes',
            detail:
              '“kill” and a name, or “port” and a number, lists your running processes. The list is read when you ask and is not kept.',
          },
          {
            kind: 'value',
            label: 'Finder',
            detail:
              'Running a command in Finder’s folder asks Finder which folder is in front, which macOS lets you allow or refuse.',
          },
        ],
      },
      {
        title: 'Extensions',
        tab: 'Access',
        rows: [
          {
            kind: 'toggle',
            id: 'recordExtensions',
            label: 'Record what extensions reach',
            detail:
              'Floe records the hosts, folders and programs each extension reaches. Its page in Settings shows them, and off forgets them.',
          },
          {
            kind: 'value',
            label: 'Shell environment',
            detail:
              'An extension, and every program it starts, gets only the variables tools need from your shell, such as PATH and HOME, so a token your shell exports stays out. You can pass an extension everything on its page.',
          },
          {
            kind: 'value',
            label: 'GitHub and GitLab sign-in',
            detail:
              'An extension that signs in to GitHub or GitLab can use the GitHub or GitLab CLI’s sign-in on this Mac. Floe asks once per extension.',
          },
        ],
      },
      {
        title: 'Reminders and Events',
        tab: 'Access',
        rows: [
          {
            kind: 'value',
            label: 'Reminders',
            detail:
              '“remind” and a sentence adds a reminder. Floe reads the names of your lists and none of your reminders.',
          },
          {
            kind: 'value',
            label: 'Calendar events',
            detail:
              '“event” and a sentence adds an event to your default calendar. macOS asks first, and the event’s receipt deletes it again.',
          },
        ],
      },
      {
        title: 'Contacts',
        tab: 'Access',
        rows: [
          {
            kind: 'value',
            label: 'People',
            detail:
              '“contact” and a name finds people in your Contacts. macOS asks first, and only once you type that word and a name. Nothing is saved.',
          },
        ],
      },
      {
        title: 'Network Access',
        tab: 'Network',
        rows: [
          {
            kind: 'value',
            label: 'Updates',
            // The host of the app's own feed (SUFeedURL in its Info.plist).
            detail:
              'Checking asks updates.thaw.run whether a newer version exists. Floe asked before it started. The switch is in General.',
          },
          {
            kind: 'value',
            label: 'Extension Store',
            detail:
              'The Extension Store lists and downloads extensions from GitHub, with the screenshots of the one you open, and their packages from the npm registry.',
          },
          {
            kind: 'value',
            label: 'Extension sign-in',
            detail:
              'An extension that signs in through the browser uses Raycast’s sign-in service for now: the browser returns through raycast.com, and some extensions get their token from Raycast’s servers. This is temporary: Floe’s own sign-in service is planned to replace it.',
          },
          { kind: 'value', label: 'AI', told: aiLine },
          {
            kind: 'value',
            label: 'Follow-up questions',
            detail:
              'A follow-up in Ask AI sends that conversation’s earlier questions and answers again. Floe saves none of it.',
          },
          {
            kind: 'toggle',
            id: 'rates',
            label: 'Download exchange rates',
            detail:
              'The calculator converts money with the European Central Bank’s daily rates, downloaded about twice a day. Off removes them.',
          },
          {
            kind: 'toggle',
            id: 'localAI',
            label: 'Only use AI that runs on this Mac',
            detail:
              'A source that sends questions elsewhere is refused, for Ask AI and for extensions. Nothing else is asked in its place.',
          },
          { kind: 'value', label: 'iCloud', told: iCloudLine },
          {
            kind: 'value',
            label: 'Maps',
            detail:
              'A search that starts with “maps” sends the text after it to Apple Maps, to find the place. Floe asks for no location, and nothing is sent for any other search.',
          },
          {
            kind: 'value',
            label: 'Release notes',
            detail:
              'Opening What’s New from About reads Floe’s changelog from GitHub and keeps the last copy.',
          },
          {
            kind: 'value',
            label: 'Extensions',
            detail:
              'Each extension makes its own requests, and the images it shows are loaded from wherever it points.',
          },
        ],
      },
      {
        title: 'Search History',
        tab: 'Kept on This Mac',
        rows: [
          {
            kind: 'toggle',
            id: 'history',
            label: 'Remember searches',
            detail:
              'The Up arrow in an empty search brings back the last 50 searches that opened something. Off forgets them.',
          },
          { kind: 'buttons', label: 'Remembered searches', buttons: ['Forget Them'] },
        ],
      },
      {
        title: 'Receipts',
        tab: 'Kept on This Mac',
        rows: [
          {
            kind: 'toggle',
            id: 'receipts',
            label: 'Keep receipts',
            detail:
              'The last 200 things Floe changed: commands run, files trashed, processes quit. Type “receipts” to see them. Off forgets them.',
          },
          { kind: 'buttons', label: 'Receipts kept', buttons: ['Forget Them'] },
        ],
      },
      {
        title: 'Diagnostics',
        tab: 'Kept on This Mac',
        rows: [
          {
            kind: 'toggle',
            id: 'logging',
            label: 'Detailed logging',
            detail:
              'Writes launch times, slow searches and failures to ~/Library/Logs/Floe. Never what you type or ask.',
          },
          {
            kind: 'buttons',
            label: 'Log files',
            detail: 'None yet',
            buttons: ['Show Log Files in Finder'],
          },
        ],
      },
    ],
  },
  {
    id: 'commands',
    name: 'Commands',
    icon: Command,
    heading: 'Search',
    tabs: [
      { name: 'Built-in', icon: Command },
      { name: 'Extensions', icon: Puzzle },
      { name: 'Scripts', icon: SquareTerminal },
      { name: 'Menu Bar', icon: PanelTop },
    ],
    sections: [
      {
        title: 'Built-in Commands',
        tab: 'Built-in',
        rows: [
          menuBarSearch,
          command('Search Menu Items'),
          command('Search Emoji & Symbols'),
          command('Clipboard History'),
          command('Search Files'),
          command('Search Screenshots'),
          command('Browse Notes'),
          command('Floating Note'),
          { kind: 'fold', label: 'System Commands', rows: systemCommands.map(command) },
          skinTone,
          {
            kind: 'field',
            id: 'focusShortcut',
            label: 'Shortcut for Focus',
            detail:
              'A Shortcut of yours that sets Focus. It receives the number of minutes, or the word off or toggle.',
            placeholder: 'None',
          },
          {
            kind: 'field',
            id: 'dictionaryKeyword',
            label: 'Dictionary keyword',
            detail: 'Type this word, then the word you want to look up.',
            placeholder: 'define',
          },
          {
            kind: 'picker',
            id: 'menuBarApp',
            label: 'Thaw or Punkto',
            detail:
              'The search lists the actions of this app. Punkto does nothing while Thaw is running.',
            options: ['Thaw', 'Punkto'],
          },
          // Thaw is on this desktop and Punkto is not, so Thaw's actions are the ones listed
          // whichever is chosen (MenuBarApp.resolved).
          {
            kind: 'value',
            label: 'Thaw',
            detail:
              'Thaw’s actions are in the search: type “thaw” to see them. The ones that change a Thaw setting need Automation turned on in Thaw.',
            badge: 'Connected',
          },
        ],
      },
      {
        title: 'Screenshots',
        tab: 'Built-in',
        rows: [
          {
            kind: 'buttons',
            label: 'Save screenshots to',
            // Where macOS saves them until it is told otherwise.
            path: '~/Desktop',
            detail:
              'Where macOS saves the screenshots you take. The Screenshot app’s Options menu sets the same folder.',
            buttons: ['Choose…'],
          },
          {
            kind: 'toggle',
            id: 'screenshotText',
            label: 'Search the text in screenshots',
            detail:
              'Floe reads the text in your screenshots and keeps it on this Mac, so a search can find it. Turning this off deletes what was read.',
          },
          {
            kind: 'buttons',
            label: 'Other screenshot folders',
            detail:
              'Search Screenshots finds the screenshots macOS takes anywhere in your home folder, except in Library and hidden folders. Add those, and the folders other apps such as CleanShot or Shottr save to.',
            buttons: ['Add Folder…'],
          },
        ],
      },
      {
        title: 'Shell Commands',
        tab: 'Built-in',
        rows: [
          {
            kind: 'toggle',
            id: 'shell',
            label: 'Run shell commands from the search',
            detail:
              'Type the prefix and a command. Return runs it out of sight and shows its first line of output; Command-Return opens it in your terminal.',
          },
          {
            kind: 'segmented',
            id: 'shellPrefix',
            label: 'Prefix',
            options: ['>', '$', '!'],
            off: shellOff,
          },
          {
            kind: 'toggle',
            id: 'shellSuggest',
            label: 'Suggest while typing a command',
            detail:
              'Earlier commands, programs and paths appear under the command, and Tab finishes the selected one. Your shell history is read, not kept.',
            off: shellOff,
          },
          {
            kind: 'toggle',
            id: 'shellRecognize',
            label: 'Recognize commands without the prefix',
            detail:
              'A search that starts with a program on this Mac and has a flag, a path or a pipe in it gets a Run row under the other results.',
            off: shellOff,
          },
        ],
      },
      extensions,
      {
        title: 'Script Commands',
        tab: 'Scripts',
        rows: [
          { kind: 'buttons', label: 'Scripts folder', buttons: ['Show in Finder'] },
          { kind: 'buttons', label: 'New', buttons: ['New Script'] },
          {
            kind: 'note',
            text: 'No script commands yet. Scripts are executable files with @raycast metadata.',
          },
        ],
      },
      {
        title: 'Menu Bar Commands',
        tab: 'Menu Bar',
        rows: [{ kind: 'note', text: 'No enabled extension has a menu bar command.' }],
      },
    ],
  },
  { id: 'actions', name: 'Actions', icon: CornerDownLeft },
  {
    id: 'applications',
    name: 'Applications',
    icon: LayoutGrid,
    sections: [
      {
        title: 'Preferred Apps',
        rows: [
          {
            kind: 'picker',
            id: 'terminalApp',
            label: 'Terminal',
            detail:
              'Opens a folder from the Actions menu or from Finder, and the SSH hosts you pick in the search.',
            options: ['Terminal'],
            more: ['Choose…'],
          },
          {
            kind: 'picker',
            id: 'editorApp',
            label: 'Editor',
            detail: 'Opens a file or a folder from the Actions menu or from Finder.',
            options: ['Default for Text Files (TextEdit)'],
            more: ['Choose…'],
          },
          {
            kind: 'picker',
            id: 'browserApp',
            label: 'Browser',
            detail: 'Opens web addresses, quicklinks and the other web links you open from Floe.',
            options: ['Default Browser (Safari)'],
            more: ['Choose…'],
          },
          {
            kind: 'picker',
            id: 'notesApp',
            label: 'Notes',
            detail: 'Type “note” and then your text in the search to send it there.',
            options: ['Apple Notes', 'Antinote', 'Another App', 'A Folder of Notes'],
          },
          {
            kind: 'picker',
            id: 'clipboardApp',
            label: 'Clipboard',
            detail:
              'Opens from Clipboard History in the search. With Off or another app, Floe saves no new copies and keeps the ones it has.',
            options: ['Floe', 'Off'],
            more: ['Link', 'Choose…'],
          },
          { kind: 'buttons', label: 'Clipboard history', buttons: ['Clear History'] },
          {
            kind: 'buttons',
            label: 'Excluded apps',
            detail:
              'What you copy while one of these apps is in front is not saved. Copies from password managers are never saved.',
            buttons: ['Add App…'],
          },
        ],
      },
      {
        title: 'Application Folders',
        footer:
          'Floe always indexes the standard Applications folders and their immediate subfolders. Add other folders here to include their apps in search.',
        rows: [{ kind: 'buttons', label: '', buttons: ['Add Folder…'] }],
      },
    ],
  },
  { id: 'quicklinks', name: 'Quicklinks', icon: LinkIcon },
  { id: 'fallbacks', name: 'Fallbacks', icon: CornerDownRight },
  {
    id: 'snippets',
    name: 'Snippets',
    icon: TextQuote,
    sections: [
      {
        title: 'Expansion',
        footer:
          'Type a snippet’s keyword in any app and Floe replaces it with the snippet. Needs Accessibility. Password fields are skipped.',
        rows: [{ kind: 'toggle', id: 'expansion', label: 'Expand keywords as you type' }],
      },
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    icon: MessageCircleQuestionMark,
    heading: 'Connections',
    sections: [
      {
        title: 'AI',
        rows: [
          {
            kind: 'picker',
            id: 'aiSource',
            label: 'Answer AI requests with',
            detail: 'Extensions that ask AI a question get their answer from here.',
            options: Object.values(aiSources),
            off: aiOff,
          },
          // Only the tools found on the Mac are offered, and this desktop has none of them.
          {
            kind: 'picker',
            id: 'aiTool',
            label: 'Tool',
            detail:
              'Automatic uses the first one installed: claude, codex, opencode, then pi. Accounts and keys stay in the tool.',
            options: ['Automatic'],
            when: asks(aiSources.tools),
            off: aiOff,
          },
          {
            kind: 'note',
            text: 'AI can’t answer yet. Install claude, codex, opencode or pi and sign in.',
            when: asks(aiSources.tools),
          },
          {
            kind: 'picker',
            id: 'aiService',
            label: 'Service',
            options: [
              'OpenAI',
              'OpenRouter',
              'Z.ai',
              'Ollama, on this Mac',
              'LM Studio, on this Mac',
              'Another address',
            ],
            when: asks(aiSources.api),
            off: aiOff,
          },
          {
            kind: 'field',
            id: 'aiAddress',
            label: 'Address',
            placeholder: 'https://api.openai.com/v1',
            when: (settings) =>
              settings.aiSource === aiSources.api && settings.aiService === 'Another address',
            off: aiOff,
          },
          {
            kind: 'field',
            id: 'aiModel',
            label: 'Model',
            placeholder: 'The model’s name, as the API lists it',
            when: asks(aiSources.api),
            off: aiOff,
          },
          {
            kind: 'field',
            id: 'aiKey',
            label: 'API key',
            placeholder: 'Kept in the Keychain',
            secret: true,
            when: asks(aiSources.api),
            off: aiOff,
          },
          {
            kind: 'value',
            label: 'Model',
            text: 'Runs on this Mac. Nothing is sent anywhere.',
            when: asks(aiSources.apple),
            off: aiOff,
          },
        ],
      },
    ],
  },
  {
    id: 'sync',
    name: 'Sync',
    icon: RefreshCw,
    sections: [
      {
        title: 'iCloud',
        rows: [
          {
            kind: 'toggle',
            id: 'icloud',
            label: 'Sync settings with iCloud',
            detail:
              'Aliases, hotkeys, favorites, appearance, snippets and quicklinks are the same on your Macs. Passwords stay out.',
          },
          {
            kind: 'toggle',
            id: 'syncExtensions',
            label: 'Include extension settings',
            detail:
              'Preferences of your extensions sync too, except passwords, files, folders and chosen apps.',
            off: syncOff,
          },
          { kind: 'value', label: 'Status', text: 'Sync is off.', when: syncOff },
          // A web page has no iCloud account to sync with.
          {
            kind: 'value',
            label: 'Status',
            text: 'Unavailable: this Mac is not signed in to iCloud.',
            when: (settings) => !syncOff(settings),
          },
          {
            kind: 'buttons',
            label: 'iCloud copy',
            detail:
              'Deletes the copy in iCloud and switches sync off on every Mac. Each Mac keeps its own settings.',
            buttons: ['Remove Settings from iCloud…'],
          },
          {
            kind: 'toggle',
            id: 'keychain',
            label: 'Sync passwords with iCloud Keychain',
            detail:
              'Extension passwords and API keys are kept in iCloud Keychain, which has its own switch in System Settings.',
            off: (settings) => settings.keychain !== true && syncOff(settings),
          },
          {
            kind: 'value',
            label: 'Passwords',
            text: 'Passwords stay on this Mac.',
            when: (settings) => settings.keychain !== true,
          },
          {
            kind: 'value',
            label: 'Passwords',
            text: 'Passwords are kept in iCloud Keychain.',
            when: (settings) => settings.keychain === true,
          },
          {
            kind: 'buttons',
            label: 'iCloud Keychain copy',
            detail:
              'Switching the sync off leaves the passwords in iCloud Keychain. This deletes them there, on every device.',
            buttons: ['Remove Passwords from iCloud Keychain…'],
          },
        ],
      },
      {
        title: 'Your Settings',
        rows: [
          {
            kind: 'buttons',
            label: 'Settings file',
            detail:
              'Aliases, hotkeys, favorites, appearance and extension preferences. Passwords stay out.',
            buttons: ['Export…', 'Import…'],
          },
        ],
      },
    ],
  },
  { id: 'store', name: 'Extension Store', icon: ShoppingBag },
  { id: 'about', name: 'About', icon: Box },
];

/**
 * What About says of the build: the version and build number Floe 0.8.0 is given in its
 * project.yml (CFBundleShortVersionString and CFBundleVersion), and the commit its tag is
 * on, which the build stamps into the app as GitCommitSHA.
 */
export const build = { version: '0.8.0', number: '17', commit: '848ee5b' };

/** The choices of About's "Automatic updates", in the app's order, and what each is in full. */
export const automaticUpdates = [
  { name: 'Off', full: 'Off' },
  { name: 'Check', full: 'Check only' },
  { name: 'Download', full: 'Check and download' },
];

/**
 * The kinds of result the Actions page sets (SubjectKind): what Return does to one unless
 * another action is chosen, and the rows of its Actions menu in Floe's order
 * (ActionOption.rows). The two "Open in" rows are named for the Terminal and the Editor
 * chosen under Applications, and the link's Return for the Browser.
 */
export const actionKinds = [
  {
    name: 'Apps',
    primary: 'Open',
    actions: [
      'Hide',
      'Quit',
      'Restart',
      'Force Quit…',
      'Open With',
      'Open in Terminal',
      'Open in TextEdit',
      'Show in Finder',
      'Show Package Contents',
      'Quick Look',
      'Get Info',
      'Copy Path',
      'Copy Name',
      'Copy File',
      'Copy Bundle Identifier',
      'Move to Trash…',
      'Set Alias and Hotkey…',
      'Add to or Remove from Favorites',
      'Move Up in Favorites',
      'Move Down in Favorites',
      'Hide from Search',
      'Reset Ranking',
    ],
  },
  ...['Files', 'Folders'].map((name) => ({
    name,
    primary: 'Open',
    actions: [
      'Open With',
      'Open in Terminal',
      'Open in TextEdit',
      'Show in Finder',
      'Quick Look',
      'Get Info',
      'Copy Path',
      'Copy Name',
      'Copy File',
      'Move to Trash…',
    ],
  })),
  { name: 'Links', primary: 'Open in Safari', actions: ['Open With', 'Copy Address'] },
  {
    name: 'Text',
    primary: 'Paste',
    actions: [
      'Paste as Plain Text',
      'Copy',
      'Save as Snippet',
      'Set Alias…',
      'Add to or Remove from Favorites',
      'Move Up in Favorites',
      'Move Down in Favorites',
      'Hide from Search',
      'Reset Ranking',
    ],
  },
];

/** An action that opens a list of its own, so it has no keys and cannot be what Return does. */
export const isSubmenu = (action: string) => action === 'Open With';

/** Where an action's keys, and whether its menu shows it, are kept for one kind of result. */
export const actionKey = (kind: string, action: string) => `action:${kind}:${action}`;

const keys = (modifiers: string, code: string, label: string): Hotkey => ({
  control: modifiers.includes('⌃'),
  option: modifiers.includes('⌥'),
  shift: modifiers.includes('⇧'),
  command: modifiers.includes('⌘'),
  code,
  label,
});

// The keys Floe gives some actions (ActionKeys), on each kind of result that has the action.
const actionKeys: Record<string, Hotkey> = {
  'Show in Finder': keys('⌘', 'Enter', '⏎'),
  'Quick Look': keys('⌘', 'KeyY', 'Y'),
  'Copy Path': keys('⇧⌘', 'KeyC', 'C'),
  'Add to or Remove from Favorites': keys('⇧⌘', 'KeyF', 'F'),
  'Move Up in Favorites': keys('⌥⌘', 'ArrowUp', '↑'),
  'Move Down in Favorites': keys('⌥⌘', 'ArrowDown', '↓'),
};

/** The web searches Floe starts with (QuicklinkStore.defaults), Google alone as a fallback. */
const defaultQuicklinks: Quicklink[] = [
  ['Google', 'g', 'https://www.google.com/search?q={query}', 'magnifyingglass'],
  ['DuckDuckGo', 'ddg', 'https://duckduckgo.com/?q={query}', 'magnifyingglass.circle'],
  [
    'GitHub',
    'gh',
    'https://github.com/search?q={query}',
    'chevron.left.forwardslash.chevron.right',
  ],
  ['YouTube', 'yt', 'https://www.youtube.com/results?search_query={query}', 'play.rectangle'],
  ['Wikipedia', 'wiki', 'https://en.wikipedia.org/wiki/Special:Search?search={query}', 'book'],
  ['Apple Maps', 'maps', 'maps://?q={query}', 'map'],
  ['Translate', 'tr', 'https://translate.google.com/?text={query}', 'translate'],
].map(([name, keyword, url, symbol], id) => ({
  id,
  name,
  keyword,
  url,
  symbol,
  isFallback: id === 0,
}));

/** A row offered under the results of every search (Fallback), as the Fallbacks page lists it. */
export interface FallbackChoice {
  id: string;
  /** Its row in the search, with … for what will be typed. */
  title: string;
  /** The line under it: a quicklink's keyword, or the kind of row it is. */
  kind: string;
  quicklink?: Quicklink;
}

const quicklinkFallback = (link: Quicklink) => `quicklink:${link.id}`;

/** Every fallback that can be chosen: Floe's three, then each quicklink that takes the search text. */
export function fallbackChoices(quicklinks: Quicklink[]): FallbackChoice[] {
  return [
    { id: 'shell', title: 'Run …', kind: 'Shell' },
    { id: 'search-files', title: 'Search Files for “…”', kind: 'Files' },
    { id: 'ask-ai', title: 'Ask AI “…”', kind: 'AI' },
    ...quicklinks
      .filter((link) => link.url.includes('{query}'))
      .map((link) => ({
        id: quicklinkFallback(link),
        title: `Search ${link.name} for “…”`,
        kind: link.keyword,
        quicklink: link,
      })),
  ];
}

/**
 * The fallbacks in their order, by id. Until one is moved, added or removed they are the
 * ones Floe always had: the shell's guess, the quicklinks marked as fallbacks, Search Files
 * and Ask AI (Fallback.order).
 */
export function fallbackOrder(chosen: string[] | null, quicklinks: Quicklink[]) {
  return (
    chosen ?? [
      'shell',
      ...quicklinks
        .filter((link) => link.isFallback && link.url.includes('{query}'))
        .map(quicklinkFallback),
      'search-files',
      'ask-ai',
    ]
  );
}

/** What Floe holds beside its settings when it is first opened. */
export const defaultFloeData: FloeData = {
  quicklinks: defaultQuicklinks,
  fallbacks: null,
  snippets: [],
  hotkeys: {
    // Control-Option-Space opens Floe until another shortcut is recorded (defaultToggleHotkey).
    open: keys('⌃⌥', 'Space', 'Space'),
    // Command and a digit run the first nine results (PanelKeyChoices.defaults).
    ...Object.fromEntries(
      quickPicks.map((place) => [pickId(place), keys('⌘', `Digit${place}`, String(place))]),
    ),
    ...Object.fromEntries(
      actionKinds.flatMap((kind) =>
        kind.actions
          .filter((action) => actionKeys[action])
          .map((action) => [actionKey(kind.name, action), actionKeys[action]]),
      ),
    ),
  },
  aliases: {},
  actionOrder: {},
  searches: [],
  lastChecked: null,
};

export const apps = ['Calculator', 'Calendar', 'Finder', 'Floe', 'Mail', 'Notes', 'Safari', 'Thaw'];
