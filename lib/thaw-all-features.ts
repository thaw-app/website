import { thawAlso, thawFeatures } from './thaw-features';

type Feature = { name: string; about: string; beta?: true };
export type FeatureGroup = { id: string; title: string; features: Feature[] };

const told = new Map<string, Feature>([
  ...thawFeatures.map(({ title, detail }) => [title, { name: title, about: detail }] as const),
  ...thawAlso.flatMap(({ names }) =>
    names.flatMap((entry) => (typeof entry === 'string' ? [] : [[entry.name, entry] as const])),
  ),
]);

/** A feature the home page already describes, in the words it has there. */
function home(name: string): Feature {
  const feature = told.get(name);
  if (!feature) throw new Error(`No feature called "${name}" in lib/thaw-features.ts.`);
  return feature;
}

/**
 * Everything Thaw 3 does, for /features. The home page's features keep their words, and the rest
 * come from the release notes from 2.0.0 to 3.1.0-beta.1, checked against the app's own strings
 * and settings at 3.0.2 and 3.1.0-beta.1. What a later build took out is not here. `beta` marks
 * what 3.0.2 does not have: take the marks off when 3.1.0 is out.
 */
export const allFeatures: FeatureGroup[] = [
  {
    id: 'hiding',
    title: 'Hiding',
    features: [
      home('Hide what you don’t need'),
      home('Two ways to hide'),
      home('An always-hidden section'),
      home('Reveal on click'),
      home('Reveal on hover'),
      home('Reveal on scroll'),
      home('Reveal on icon change'),
      home('Automatic rehiding'),
      home('Swap shown and hidden'),
      home('Open hidden items in the menu bar'),
      {
        name: 'Keep opened items in view',
        about: 'An item you open can stay in the menu bar for a while after its menu closes.',
      },
      {
        name: 'Everything on wide displays',
        about: 'Hidden items stay in the menu bar on any display at least as wide as you choose.',
      },
      home('Hide app menus on reveal'),
      {
        name: 'Hide Finder menus on the desktop',
        about:
          'Thaw covers Finder’s menus after you click the desktop, until you switch to an app.',
      },
      home('Live Activities stay visible'),
      home('Zen Mode'),
      {
        name: 'Zen Mode on calls',
        about:
          'Zen Mode can switch on while you share your screen or an app uses the camera or microphone.',
      },
      {
        name: 'Choose what a click does',
        about: 'A click on Thaw’s icon shows hidden items, swaps the sections or opens search.',
      },
      {
        name: 'Item counts',
        about: 'Thaw’s menu says how many items each section holds.',
      },
      {
        name: 'Right-click pane',
        about:
          'Right-click Thaw’s icon for your menu bar’s apps by section, and drag them where you want them.',
        beta: true,
      },
      {
        name: 'Menu bar sidebar',
        about:
          'The pane can open down the edge of the screen, and a pin keeps it there while you work.',
        beta: true,
      },
      {
        name: 'Badges on hidden apps',
        about: 'A dot appears on Thaw’s icon when a hidden app has a badge on its Dock icon.',
        beta: true,
      },
      {
        name: 'Frost',
        about: 'Hidden items thaw in under a quick frost, and frost over when you hide them.',
        beta: true,
      },
    ],
  },
  {
    id: 'layout',
    title: 'Layout',
    features: [
      home('Layout editor'),
      {
        name: 'Layout in its own window',
        about: 'Every item in a list, with a filter and an editor for the one you select.',
      },
      {
        name: 'Undo for every edit',
        about: 'Command-Z takes back drags, groups and moves, one at a time.',
      },
      {
        name: 'Layout from the keyboard',
        about: 'Move between items with the arrow keys, and hold Option to move the item itself.',
      },
      home('Move several at once'),
      home('Manual arrangement'),
      {
        name: 'Sort by name',
        about: 'Put a section in order from A to Z or Z to A. Groups stay together.',
      },
      home('Groups and folders'),
      home('Spacer items'),
      {
        name: 'Section dividers',
        about: 'Mark where a section starts with a line, a dot, a slash or an image of your own.',
      },
      home('Choose any item’s icon'),
      {
        name: 'Item details on hover',
        about: 'Rest the pointer on an item to read its name and details. Each item has a switch.',
      },
      {
        name: 'Room left in the bar',
        about: 'Layout says roughly how many more items fit in your menu bar.',
      },
      {
        name: 'Items that don’t fit',
        about: 'When the bar is full, Thaw can move the items that don’t fit into Hidden.',
      },
      {
        name: 'Items under the notch',
        about: 'Layout names the items the notch covers, and one click moves them to Hidden.',
      },
      {
        name: 'A place for new items',
        about: 'Drag the New Items badge to choose where newly installed apps land.',
      },
      {
        name: 'Trackpad taps',
        about: 'The trackpad taps when a drag lands, and differently where a drop can’t go.',
      },
      home('Layout backups'),
      {
        name: 'Your own menu bar items',
        about:
          'Add up to four items that open an app, a file, a folder, a link or a Shortcut, or a menu of them.',
        beta: true,
      },
      {
        name: 'Spacers with a symbol',
        about: 'A spacer can show a line, dot, slash, star, diamond or heart, in its own colour.',
        beta: true,
      },
      {
        name: 'Folders in Hidden',
        about: 'Click a folder in the Thaw Bar and its items open underneath.',
        beta: true,
      },
      {
        name: 'Icon packs',
        about: 'Add a folder of images once, then pick from it wherever you choose an icon.',
        beta: true,
      },
      {
        name: 'Automatic item pictures',
        about: 'Thaw takes the pictures your hidden items are missing while you’re away.',
        beta: true,
      },
    ],
  },
  {
    id: 'thaw-bar',
    title: 'Thaw Bar',
    features: [
      home('Made for the notch'),
      {
        name: 'Row, column or grid',
        about: 'Lay hidden items out in one row, stacked, or in a grid with the columns you set.',
      },
      {
        name: 'A choice for each display',
        about: 'Use the Thaw Bar on one display and the menu bar itself on another.',
      },
      {
        name: 'Only for Always Hidden',
        about: 'Send the Always Hidden section to the Thaw Bar and keep Hidden in the menu bar.',
      },
      {
        name: 'Opens where you want',
        about: 'Choose where the Thaw Bar opens, and another place for when a shortcut opens it.',
      },
      {
        name: 'Item size and spacing',
        about: 'Make items smaller to fit more, set the gap between them and trim empty space.',
      },
      {
        name: 'A look of its own',
        about: 'Give the Thaw Bar a shape, corners, tint and border apart from the menu bar’s.',
      },
      home('The Thaw Bar from the keyboard'),
      {
        name: 'Names below icons',
        about: 'Show each item’s name under its icon, on the displays you choose.',
        beta: true,
      },
      {
        name: 'In place of the app’s menus',
        about: 'The Thaw Bar can open in the menu bar itself, on the left.',
        beta: true,
      },
      {
        name: 'Larger items',
        about: 'Item size goes up to 200%, for large displays.',
        beta: true,
      },
    ],
  },
  {
    id: 'search',
    title: 'Search',
    features: [
      home('Search from the keyboard'),
      {
        name: 'Rename and move from search',
        about:
          'Give an item a name you’ll remember, or move it to another section, without opening Layout.',
      },
      {
        name: 'Extended or Compact',
        about: 'Two layouts, both grouped by section and dressed like your menu bar.',
      },
      home('Open by letter'),
      {
        name: 'A shortcut for any item',
        about: 'Set a keyboard shortcut that opens one item’s menu, even when it’s hidden.',
      },
      {
        name: 'Remember last search',
        about: 'Search can open with what you typed last time.',
      },
      {
        name: 'Actions and undo in search',
        about: 'Right-click a result for its actions, and take back moves with Command-Z.',
        beta: true,
      },
    ],
  },
  {
    id: 'appearance',
    title: 'Appearance',
    features: [
      home('Style the bar'),
      {
        name: 'Full, Split or Notch',
        about: 'One shape across the bar, one at each end, or one that parts around the notch.',
      },
      {
        name: 'Liquid Glass finishes',
        about: 'Pick Edge, Sheer, Dim, Invert or Dynamic Glass, with or without a tint.',
      },
      {
        name: 'Match System',
        about: 'Glass follows Liquid Glass in System Settings, and colours follow your accent.',
      },
      home('Adaptive gradient tint'),
      home('Gradient angle'),
      {
        name: 'Borders',
        about: 'Draw a solid, dashed or dotted line around the shape.',
      },
      {
        name: 'Corners from square to round',
        about: 'A slider sets how round the ends of the shape are.',
      },
      home('Menu bar shadow'),
      home('Rounded corners'),
      home('Light and dark looks'),
      home('Per-Space appearance'),
      home('Show or hide the bar per Space'),
      home('Built-in display only'),
      {
        name: 'Your own Thaw icon',
        about: 'Pick the icon Thaw shows in the menu bar, or use an image of yours.',
      },
      {
        name: 'A beam of light',
        about: 'Light circles the Thaw Bar and search while they’re open, and runs along the bar.',
        beta: true,
      },
      {
        name: 'A pill for your workspaces',
        about: 'With the Split shape, a supported window manager’s bar gets its own pill.',
        beta: true,
      },
    ],
  },
  {
    id: 'control-center',
    title: 'Apple’s items',
    features: [
      home('Stand-ins for Apple’s items'),
      home('Wi-Fi, Bluetooth and Sound panels'),
      {
        name: 'Now Playing controls',
        about: 'Play, pause and skip from Thaw’s own Now Playing item.',
      },
      {
        name: 'Your current Focus',
        about: 'Thaw’s Focus item shows which Focus is on.',
      },
      {
        name: 'Time Machine backups',
        about:
          'Thaw’s Time Machine icon spins during a backup, and can stay hidden until one starts.',
      },
      {
        name: 'Keyboard layouts',
        about: 'Thaw’s Input menu lists your keyboard layouts, and you can hide it.',
      },
      {
        name: 'Replace only what you want',
        about: 'Each Apple item has its own checkbox. Uncheck one to keep Apple’s.',
      },
      {
        name: 'Latest backup',
        about: 'The Time Machine menu starts with when your last backup was.',
        beta: true,
      },
    ],
  },
  {
    id: 'profiles',
    title: 'Profiles and displays',
    features: [
      home('Profiles'),
      home('Per-display profiles'),
      home('Per-Space profiles'),
      home('Focus Filter profiles'),
      home('Profile hotkeys'),
      home('Script hooks on profiles'),
      {
        name: 'Save or reset profile changes',
        about: 'A profile can save your layout changes as you make them, or go back at each start.',
      },
      {
        name: 'Undo for profiles',
        about: 'Command-Z brings back a profile you deleted, renamed or saved over.',
      },
      {
        name: 'Import and export profiles',
        about:
          'Save profiles to a file. The scripts in one you import stay off until you allow them.',
      },
      home('Per-display spacing'),
      {
        name: 'Settings for new displays',
        about: 'A template sets the Thaw Bar and spacing on displays you connect later.',
      },
      {
        name: 'The current Space',
        about: 'See which Space you’re in from the menu bar.',
      },
      {
        name: 'Why this profile',
        about: 'Thaw says which profile is active and why, such as your Focus or this Space.',
        beta: true,
      },
      {
        name: 'Copy and compare displays',
        about: 'Copy one display’s settings to another, or see how two differ.',
        beta: true,
      },
    ],
  },
  {
    id: 'automation',
    title: 'Automation',
    features: [
      home('Scriptable'),
      home('thawctl'),
      {
        name: 'Shortcuts actions',
        about: 'Show items, open one, swap the sections or apply a profile from a Shortcut.',
      },
      {
        name: 'Ask Siri',
        about: 'Say “What is Thaw hiding” or “Switch Thaw to Work”, with nothing to set up.',
      },
      home('Spotlight actions'),
      home('Controls in Control Center'),
      home('Triggers for running apps'),
      home('Widgets'),
      home('Modules'),
      {
        name: 'Open items from a launcher',
        about: 'Launchers can open menu bar items and apply profiles. Floe needs no setup.',
      },
      {
        name: 'Move items with a link',
        about: 'A thaw:// link moves items between sections, as a drop in Layout does.',
      },
      {
        name: 'Only apps you approve',
        about: 'An app needs your permission before it can change Thaw’s settings.',
      },
      {
        name: 'What Thaw did',
        about: 'A list of what Thaw does on its own, and what it did recently.',
        beta: true,
      },
    ],
  },
  {
    id: 'everyday',
    title: 'Privacy and everyday',
    features: [
      home('A privacy pane'),
      {
        name: 'Works without Screen Recording',
        about: 'The permission is optional. Without it, items show as their app’s icon.',
      },
      home('Pictures only when you ask'),
      {
        name: 'Camera and microphone alerts',
        about: 'A banner tells you when an app starts using the microphone or a camera turns on.',
      },
      home('Simple Mode'),
      home('Settings search'),
      home('Tooltips'),
      {
        name: 'Settings in Black',
        about: 'Use the System, Light or Dark theme, or Black for OLED displays.',
      },
      {
        name: 'VoiceOver',
        about:
          'VoiceOver names Thaw’s icon and dividers, reads the Thaw Bar and announces every move.',
      },
      {
        name: 'Out of the Dock',
        about: 'Keep Thaw out of the Dock while its Settings are open.',
      },
      {
        name: 'Notes before you update',
        about: 'What’s New opens an update’s notes before you install it.',
      },
      {
        name: 'Stable, Beta and Alpha',
        about: 'Choose which updates you get, and whether Thaw downloads them.',
      },
      {
        name: 'Repair tools',
        about: 'Restart the menu bar or restore missing items without losing your layout.',
      },
      {
        name: 'Export Logs',
        about: 'One button zips your logs for a bug report.',
      },
      {
        name: 'Troubleshooting by symptom',
        about: 'Start from what you see, such as a missing icon, and Thaw offers a fix.',
        beta: true,
      },
      {
        name: 'Move your settings',
        about: 'Export settings and profiles to a file, and import them on another Mac.',
        beta: true,
      },
      {
        name: 'Find a shortcut by its keys',
        about: 'Filter shortcuts by name or by keys, and see which ones clash.',
        beta: true,
      },
      {
        name: 'Text size',
        about: 'From Small to Extra Large, in every Thaw window.',
        beta: true,
      },
    ],
  },
];

const words = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’‘]/g, "'").toLowerCase();

/** The groups with only the features that have every word of a search in them. */
export function findFeatures(query: string): FeatureGroup[] {
  const asked = words(query).split(/\s+/).filter(Boolean);
  if (asked.length === 0) return allFeatures;
  return allFeatures
    .map((group) => ({
      ...group,
      features: group.features.filter((feature) => {
        const text = words(`${feature.name} ${feature.about} ${group.title}`);
        return asked.every((word) => text.includes(word));
      }),
    }))
    .filter((group) => group.features.length > 0);
}
