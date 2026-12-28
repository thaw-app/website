import { docsRoute, links } from './shared';
import { type SitePage, sitePages } from './site-pages';

/** One of a page's three moments: its name on the rule, its title and what is said of it. */
export type ForMoment = { name: string; title: string; text: string };

/** One thing a page says of how its subject works, with a way further where there is one. */
export type ForFact = { name: string; said: string; more?: { text: string; href: string } };

export type ForPage = {
  /** Its entry in lib/site-pages.ts, which has its title, its sentence and its name in a list. */
  page: SitePage;
  href: string;
  /** What stands over its three moments. */
  heading: string;
  moments: readonly [ForMoment, ForMoment, ForMoment];
  /** What stands over how it works. */
  how: string;
  facts: readonly ForFact[];
  /** What an AI tool is told it finds there (lib/llms.ts). */
  holds: string;
};

// The Thaw Bar under a notch. Its sentences are the ones /features has for each feature
// (lib/thaw-all-features.ts): Made for the notch, In place of the app's menus (3.1 beta), Row,
// column or grid, Opens where you want, A choice for each display, Items under the notch and
// Works without Screen Recording. Droppy's part is as lib/thaw-features.ts has it, a Droplet,
// at the address lib/project.json gives for it, and as the demo's notch shows it.
const notch: ForPage = {
  page: 'notch',
  href: '/for/notch',
  heading: 'Where the hidden items show.',
  moments: [
    {
      name: 'Below the notch',
      title: 'A bar of their own',
      text: 'Click Thaw’s icon and your hidden items open in the Thaw Bar, just under the menu bar.',
    },
    {
      name: 'In the menu bar',
      title: 'On the left',
      text: 'In the 3.1 beta, the Thaw Bar can open in the menu bar itself, on the left, in place of the app’s menus.',
    },
    {
      name: 'In the notch',
      title: 'With Droppy',
      text: 'Droppy shows your hidden items in the notch itself, with its Thaw Droplet.',
    },
  ],
  holds:
    'Where hidden menu bar items show on a Mac with a notch: the Thaw Bar and its layouts, the menu bar’s left, and the notch with Droppy.',
  how: 'How the Thaw Bar works',
  facts: [
    {
      name: 'Row, column or grid',
      said: 'Lay hidden items out in one row, stacked, or in a grid with the columns you set.',
    },
    {
      name: 'Where it opens',
      said: 'You choose where the Thaw Bar opens, and another place for when a shortcut opens it. Use the Thaw Bar on one display and the menu bar itself on another.',
    },
    {
      name: 'With Droppy',
      said: 'Droppy is another app, and not part of Thaw. Its Thaw Droplet shows your hidden items in the notch.',
      more: { text: 'Droppy’s Thaw Droplet', href: links.droppy },
    },
    {
      name: 'What it can’t do',
      said: 'Thaw doesn’t uncover an item where it sits. Layout names the items the notch covers, and one click moves them to Hidden, where the Thaw Bar shows them. Without Screen Recording, items in the Thaw Bar show as their app’s icon.',
    },
  ],
};

// The keyboard. Search, Open by letter, Layout from the keyboard, A shortcut for any item and
// The Thaw Bar from the keyboard are as /features has them. That no shortcut is set, what can
// have one and what Thaw can tell of a clash are from the docs (content/docs/thaw/shortcuts.md).
// Which items get a letter is from Thaw's code: ItemHints.swift gives letters to the items of
// the sections that are showing, left to right, and not to Thaw's own.
const keyboard: ForPage = {
  page: 'keyboard',
  href: '/for/keyboard',
  heading: 'Every item is a few keys away.',
  moments: [
    {
      name: 'Search',
      title: 'Type its name',
      text: 'Find any menu bar item, hidden ones included, and open, rename or move it. Recent items come first.',
    },
    {
      name: 'By letter',
      title: 'Or one letter',
      text: 'Press a shortcut and each item gets a letter. Type the letter and Thaw clicks that item.',
    },
    {
      name: 'Layout',
      title: 'Arrange them too',
      text: 'In Layout, move between items with the arrow keys, and hold Option to move the item itself.',
    },
  ],
  holds:
    'Using the menu bar from the keyboard: search, opening an item by its letter, Layout with the arrow keys, and what a shortcut can be set for.',
  how: 'How the shortcuts work',
  facts: [
    {
      name: 'The keys are yours',
      said: 'Thaw ships with no shortcuts set. You choose them in Settings, under Shortcuts.',
    },
    {
      name: 'What can have one',
      said: 'Showing hidden items, search, the Thaw Bar, Zen Mode, Layout, a profile, and the menu of any one item, even a hidden one.',
    },
    {
      name: 'The Thaw Bar',
      said: 'Open it with its shortcut, move with the arrow keys, and press Return to click. VoiceOver reads each item.',
    },
    {
      name: 'What it can’t do',
      said: 'Letters go to the items showing in the menu bar. For a hidden one, show its section first or use search. Thaw can’t see the shortcuts other apps set, so it can’t warn you when one of them has your keys. Opening by letter is only in Thaw 3.',
    },
  ],
};

// Profiles. What a profile is and what it is bound to are as /features has them (Profiles,
// Per-display profiles, Per-Space profiles, Focus Filter profiles, Profile hotkeys, Shortcuts
// actions, Ask Siri, Import and export profiles). The Focus filter's name, where it is added
// and what happens when the Focus ends are from the docs (content/docs/thaw/shortcuts.md).
const profiles: ForPage = {
  page: 'profiles',
  href: '/for/profiles',
  heading: 'One for work, one for after.',
  moments: [
    {
      name: 'Before work',
      title: 'Your own bar',
      text: 'Personal is the profile assigned to this display.',
    },
    {
      name: 'Work Focus on',
      title: 'The work bar',
      text: 'A Focus starts, and Thaw switches to the profile you set for it.',
    },
    {
      name: 'Work Focus off',
      title: 'Back as it was',
      text: 'The Focus ends, and Thaw goes back to the profile for this display.',
    },
  ],
  holds:
    'How a profile saves a whole menu bar setup, what switches it (a display, a Space or a Focus), and what happens when a Focus ends.',
  how: 'How profiles work',
  facts: [
    {
      name: 'What a profile is',
      said: 'A whole setup, saved under a name. Thaw shows what a profile would change before you apply it.',
    },
    {
      name: 'What switches it',
      said: 'A display, a Space or a Focus. Assign a profile to each, and Thaw switches when your displays change, while you’re in that Space, or when the Focus starts.',
    },
    {
      name: 'By hand',
      said: 'A keyboard shortcut for each profile, an action in Shortcuts, or Siri: “Switch Thaw to Work”.',
    },
    {
      name: 'What to know',
      said: 'A Focus is bound in System Settings, under Focus, with the filter Set Menu Bar Profile. When it ends, Thaw goes back to the profile set for the current Space or display, if there is one. Scripts in a profile you import stay off until you allow them.',
    },
  ],
};

/** What the front page says under its features, said under each of these pages' too. */
export const forVersions = {
  said: 'Some of these features are only in Thaw 3.',
  more: { text: 'See which Thaw your Mac gets', href: `${docsRoute}/thaw/versions` },
};

/** The pages on Thaw in one situation, after the one on calls, which was the first. */
export const forPages = { notch, keyboard, profiles };

/** All of them by name, the one on calls first, for the places that list them. */
export const forLinks = [
  { text: sitePages.calls.label, href: '/for/calls' },
  ...Object.values(forPages).map(({ page, href }) => ({ text: sitePages[page].label, href })),
];
