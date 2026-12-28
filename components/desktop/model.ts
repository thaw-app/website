/** The state the mock desktop's pieces share. */

// 'notch' is Thaw's shape that parts around the camera housing.
type ShapeKind = 'none' | 'full' | 'split' | 'notch';
type TintKind = 'none' | 'solid' | 'gradient';

/** A cut-down version of what Thaw's Menu Bar Appearance settings store. */
export interface Appearance {
  shape: ShapeKind;
  ends: 'round' | 'square';
  tint: TintKind;
  /** Index into tints. */
  color: number;
  border: boolean;
  shadow: boolean;
}

// The real window's Appearance pane was captured with Split chosen.
export const defaultAppearance: Appearance = {
  shape: 'split',
  ends: 'round',
  tint: 'none',
  color: 0,
  border: false,
  shadow: false,
};

/**
 * How Thaw draws its own windows: General's Theme and Text size, each as its place in its
 * row of choices (scheme.ts).
 */
export interface WindowLook {
  theme: number;
  textSize: number;
}

// As the app starts: following the system, at the default size.
export const defaultLook: WindowLook = { theme: 0, textSize: 1 };

/** Tint colours on offer. `to` is the far end when the tint is a gradient. */
export const tints = [
  // Too light for the bar's white items to read, over either wallpaper.
  { name: 'Orange', from: '#ee8a2b', to: '#d6457f', darkItems: true },
  { name: 'Blue', from: '#1560e8', to: '#22b8cf' },
  { name: 'Green', from: '#2f9e6b', to: '#1560e8', darkItems: true },
  { name: 'Pink', from: '#d6457f', to: '#7a3fb0' },
  { name: 'Graphite', from: '#3a3f4b', to: '#0f1220' },
];

/** What a launcher command can do to the desktop around it. */
export type DesktopAction =
  'toggle-menu-bar' | 'open-settings' | 'open-floe-settings' | 'open-floe-about';

/**
 * Floe's settings, by id. The launcher reads `layout`, `corners`, `beam`, `beamRate`,
 * `border`, `borderWidth`, `shadow`, `arrows` and `quickPick`, the Dock reads `dock`, and `history`
 * decides whether the launcher keeps the searches that opened something. The settings window
 * is drawn in `theme`, and it and the launcher at `textSize`; the others move but change
 * nothing here. A command's "Enabled" and an action's place in its menu are kept
 * here too, under keys of their own, and are on until switched off.
 */
export type FloeSettings = Record<string, boolean | string | number>;

const floeThemes = ['Match System', 'Light', 'Dark', 'Black'];
const floeTextSizes = ['Small', 'Default', 'Large', 'Extra Large'];

/** Floe's Theme and Text size as places in their rows, which is how scheme.ts reads them. */
export function floeLook(settings: FloeSettings): WindowLook {
  return {
    theme: Math.max(0, floeThemes.indexOf(String(settings.theme))),
    textSize: Math.max(0, floeTextSizes.indexOf(String(settings.textSize))),
  };
}

// As Floe 0.8.0 ships: see the defaults in its Settings.swift. One differs for this
// desktop's sake. Floe starts out of the Dock, but the Dock icon is how the launcher is
// first found here, so Show in Dock starts on. Four more are as this demo has had them
// since it was first written, where Floe has them off: the launcher's border and shadow,
// which stand in for the edge its real glass has, the Files search source, and the glass
// following the system.
export const defaultFloeSettings: FloeSettings = {
  login: false,
  dock: true,
  menuBar: true,
  updates: true,
  downloads: false,
  root: 'After 90 seconds',
  theme: 'Match System',
  textSize: 'Default',
  followThaw: false,
  layout: 'Extended',
  screen: 'The screen with the pointer',
  corners: 0.5,
  beam: 'Colorful',
  beamRate: 60,
  separate: false,
  glass: 'Match System',
  dynamicTint: false,
  tint: 'None',
  tintOpacity: 35,
  tintDark: 'None',
  tintDarkOpacity: 35,
  border: true,
  borderWidth: 1,
  shadow: true,
  arrows: true,
  quickPick: 'Always',
  pickExtensions: false,
  ascii: false,
  files: true,
  tabs: false,
  shortcuts: false,
  fastFiles: false,
  recordExtensions: true,
  rates: false,
  localAI: false,
  history: true,
  receipts: true,
  logging: false,
  skin: '👋 Default',
  focusShortcut: '',
  dictionaryKeyword: '',
  menuBarApp: 'Thaw',
  screenshotText: true,
  shell: true,
  shellPrefix: '>',
  shellSuggest: true,
  shellRecognize: true,
  raycast: true,
  terminalApp: 'Terminal',
  editorApp: 'Default for Text Files (TextEdit)',
  browserApp: 'Default Browser (Safari)',
  notesApp: 'Apple Notes',
  clipboardApp: 'Floe',
  expansion: false,
  aiEnabled: true,
  aiSource: 'A command line tool you are signed in to',
  aiTool: 'Automatic',
  aiService: 'OpenAI',
  aiAddress: '',
  aiModel: '',
  aiKey: '',
  icloud: false,
  syncExtensions: true,
  keychain: false,
  channel: 'Stable',
};

/** A recorded shortcut: its modifiers, the key's place on the keyboard, and the key's name. */
export interface Hotkey {
  control: boolean;
  option: boolean;
  shift: boolean;
  command: boolean;
  /** KeyboardEvent.code, which holding Option does not change. */
  code: string;
  label: string;
}

/** A web search with a keyword, as Floe's Quicklink. `{query}` in the URL is the search text. */
export interface Quicklink {
  id: number;
  name: string;
  keyword: string;
  url: string;
  isFallback: boolean;
  /** The SF Symbol's name, as the app stores it. */
  symbol: string;
}

export interface Snippet {
  id: number;
  name: string;
  keyword: string;
  text: string;
}

/**
 * What Floe keeps beside its settings: the lists its pages edit, the shortcuts
 * and aliases given to things, and the searches the launcher remembers. It all
 * lives in memory and is gone with the page.
 */
export interface FloeData {
  quicklinks: Quicklink[];
  /**
   * The rows offered under every search, by id and in their order, once the Fallbacks page
   * has changed them; null until then, when they are the ones Floe starts with.
   */
  fallbacks: string[] | null;
  snippets: Snippet[];
  /**
   * By what they do: `open` is the launcher, `next` and `previous` move its selection,
   * `pick-1` to `pick-9` run a result, a command by its id, an app by its name, and an
   * action by its kind of result and its name.
   */
  hotkeys: Record<string, Hotkey>;
  aliases: Record<string, string>;
  /** The actions of a kind of result in the order its menu lists them, once one is moved. */
  actionOrder: Record<string, string[]>;
  /** Searches that opened something, oldest first. */
  searches: string[];
  /** When Check Now last finished, in milliseconds; null before the first check. */
  lastChecked: number | null;
}

/**
 * The switches on Thaw's General pane, by id. The desktop reads `icon`,
 * `menus` and `right-click`; the others move but change nothing here.
 */
export type ThawSwitches = Record<string, boolean>;

export const defaultSwitches: ThawSwitches = {
  login: true,
  simple: false,
  // Off in the window the panes were read from, so no row carries a line about itself.
  descriptions: false,
  icon: true,
  menus: true,
  'right-click': true,
};

/**
 * What a right-click on Thaw's icon opens, as General's Right-click lists the three
 * (ThawIconGestures.swift). A new install opens the pane under the icon.
 */
export const rightClicks = [
  'Open the menu',
  'Open the pane under the icon',
  'Open the pane as a sidebar',
] as const;
export type RightClick = (typeof rightClicks)[number];
export const defaultRightClick: RightClick = 'Open the pane under the icon';

/**
 * What the icon pane keeps from one opening to the next (IconPaneState.swift): its pin, how
 * it lists the apps, which of a sidebar's cards are folded, and three switches that move
 * but change nothing here.
 */
export interface IconPaneMemory {
  pinned: boolean;
  layout: 'list' | 'icons';
  folded: string[];
  swapBar: boolean;
  swapped: boolean;
  zenMode: boolean;
}

export const defaultIconPane: IconPaneMemory = {
  pinned: false,
  layout: 'list',
  folded: [],
  swapBar: false,
  swapped: false,
  zenMode: false,
};

/**
 * A moment as both apps write one beside Check Now: the date abbreviated and
 * the time short, in the visitor's own locale.
 */
export function checkedAt(moment: number) {
  const date = new Date(moment);
  const day = date.toLocaleDateString(undefined, { dateStyle: 'medium' });
  const time = date.toLocaleTimeString(undefined, { timeStyle: 'short' });
  return `Last checked ${day} at ${time}`;
}

/** How long a check for updates appears to take, and how long its answer stays up. */
export const checkTiming = { checking: 1200, answer: 2600 };
