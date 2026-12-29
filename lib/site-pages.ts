/**
 * The site's own pages that have a picture for shared links: what each is called, its
 * headline, and the line under the headline on that picture. The page and the picture
 * read the headline from here, so they cannot come to say different things.
 */
export const sitePages = {
  home: {
    label: 'Thaw',
    title: 'The open source menu bar manager for macOS.',
    shared: 'Take back your menu bar. Free under GPL-3.0, with no tracking and no account.',
  },
  floe: {
    label: 'Floe',
    title: 'The open source launcher for macOS.',
    shared: 'One hotkey, one search, and Raycast extensions, unmodified. Free under AGPL-3.0.',
    // Its picture is Floe's own: its green and its icon.
    product: 'floe' as const,
  },
  floeRoadmap: {
    // The words Thaw's roadmap has: the header over the page says whose it is.
    label: 'Roadmap',
    title: 'What’s next for the year ahead.',
    shared: 'What comes next, what comes later, and what has shipped.',
    product: 'floe' as const,
  },
  floeCommunity: {
    label: 'Community',
    title: 'Floe is new, and open to anyone who wants to help.',
    shared: 'Floe in numbers, where its people are, and who has contributed.',
    product: 'floe' as const,
  },
  floeFeatures: {
    label: 'Features',
    title: 'Everything Floe can do.',
    shared: 'Every feature, by what it is for, with a search to find the one you want.',
    product: 'floe' as const,
  },
  community: {
    label: 'Community',
    title: 'Thaw is built by the people who use it.',
    shared: 'Thaw in numbers, where its people are, and who has contributed.',
  },
  changelog: {
    label: 'Changelog',
    title: 'Every release of Thaw.',
    shared: 'What is new and what was fixed in each release, newest first.',
  },
  floeChangelog: {
    label: 'Changelog',
    title: 'Every release of Floe.',
    shared: 'What is new and what was fixed in each release, newest first.',
    product: 'floe' as const,
  },
  punktoChangelog: {
    label: 'Changelog',
    title: 'Every release of Punkto.',
    shared: 'What changed in each Punkto release.',
    product: 'punkto' as const,
  },
  thawuiRoadmap: {
    label: 'Roadmap',
    // Its picture has no header to say whose roadmap it is, so its label does, as its tab does.
    sharedLabel: 'ThawUI roadmap',
    title: 'What’s next for the year ahead.',
    shared: 'The design Thaw and Floe share: what is being built and what has shipped.',
  },
  roadmap: {
    label: 'Roadmap',
    title: 'What’s next for the year ahead.',
    shared: 'What is being worked on now, what comes next, and what has shipped.',
  },
  features: {
    label: 'Features',
    title: 'Everything Thaw can do.',
    shared: 'Every feature, by what it is for, with a search to find the one you want.',
  },
  docs: {
    label: 'Docs',
    title: 'The docs for Thaw and Floe.',
    shared: 'Every page of both, by what it is for, with one search across them.',
  },
  faq: {
    label: 'FAQ',
    title: 'Frequently asked questions.',
    shared: 'Whether Thaw is free, which macOS it needs, and what its permissions are for.',
  },
  calls: {
    label: 'Thaw on a call',
    title: 'Share your screen, not your menu bar.',
    shared: 'Zen Mode puts your hidden items away for the call, and brings them back after it.',
  },
  notch: {
    label: 'Thaw and the notch',
    title: 'The notch is hiding your icons.',
    shared: 'The Thaw Bar shows the items a notch would cover in a bar of their own, just below.',
  },
  keyboard: {
    label: 'Thaw from the keyboard',
    title: 'Never reach for the menu bar.',
    shared:
      'Search finds any menu bar item, hidden ones included, and a shortcut opens one by its letter.',
  },
  profiles: {
    label: 'Thaw at work and at home',
    title: 'One Mac, more than one menu bar.',
    shared:
      'A profile saves a whole setup. Switch in one step, or bind it to a display, a Space or a Focus.',
  },
  anatomy: {
    label: 'Anatomy',
    title: 'The anatomy of the menu bar.',
    shared:
      'What is behind the menu bar on macOS 27, from the screen in to the parts of macOS that draw it, and where Thaw fits.',
  },
  generate: {
    label: 'Icon generator',
    title: 'Make your own Thaw icon.',
    shared:
      'A Thaw app icon of your own: the cube in an aura, a sketch, a blueprint, ink or papel picado. Made in your browser.',
  },
  builtWith: {
    label: 'Built with',
    title: 'What Thaw and Floe are built with.',
    shared:
      'What Thaw, Floe and this site are built with, the services the project runs on, the licences everything is under, and who it owes.',
    // About the site and both apps, so on the graphite of the pages that are no product's.
    product: 'website' as const,
  },
  trust: {
    label: 'Trust center',
    title: 'What Thaw can reach, and who checks it.',
    shared:
      'What Thaw asks macOS for and sends, the risks that remain, and the outside checks on how it is built.',
  },
  punktoTrust: {
    label: 'Trust center',
    title: 'What Punkto can reach.',
    shared: 'What Punkto asks macOS for, what it reads, and where it goes online.',
    product: 'punkto' as const,
  },
  websiteTrust: {
    label: 'Trust center',
    title: 'This site does not track you.',
    shared:
      'What this website collects about its visitors: no analytics, no cookies and no tracking.',
    // No product's page: its picture is on the graphite of the pages about the site.
    product: 'website' as const,
  },
  floeTrust: {
    label: 'Trust center',
    title: 'What Floe can reach, and who checks it.',
    shared:
      'What Floe asks macOS for and sends, the risks that remain, and the outside checks on how it is built.',
    product: 'floe' as const,
  },
};

export type SitePage = keyof typeof sitePages;
