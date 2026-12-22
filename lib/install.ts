import { repoUrl } from './shared';

// The ways to install Thaw and what each needs, for the install tabs on the home page
// (components/install-tabs.tsx) and the page's Markdown (lib/site-markdown.ts).
//
// Named by the macOS a visitor is on, which they know, not by the version of Thaw, which
// they would have to work out. Thaw 3 on macOS 27 is the main release, so it comes first.
//
// Homebrew's `thaw` cask is Thaw 3 from 3.0.0 on (`thaw@beta` adds its betas). Thaw 2 is in
// Thaw's own tap (github.com/thaw-app/homebrew-tap), since Homebrew's casks follow the newest
// macOS. A cask from a tap is trusted before Homebrew installs it, so those are three lines,
// run in order.
export const installWays = [
  {
    id: 'macos-27',
    label: 'macOS 27',
    commands: ['brew install thaw'],
    about: 'Thaw 3, rebuilt for macOS 27.',
  },
  {
    id: 'thaw-2',
    label: 'macOS 15 and 26',
    // thaw@2 follows stable 2.x, which needs macOS 26 until 2.2, which brings back macOS 15, is
    // out of beta. Until then macOS 15 takes the tap's beta channel, as its README says.
    commands: [
      'brew tap thaw-app/tap',
      'brew trust --cask thaw-app/tap/thaw@2',
      'brew install --cask thaw-app/tap/thaw@2',
    ],
    about: 'Thaw 2, the stable release. On macOS 15, put thaw@2-beta in the last two lines.',
  },
  {
    id: 'download',
    label: 'Disk image',
    note: 'Get the disk image for your macOS from the releases and drag Thaw to Applications.',
    href: `${repoUrl('thaw')}/releases`,
  },
] as const;

const accessibility = {
  label: 'Needs',
  value: 'Accessibility',
  detail: 'Thaw asks on first launch. It needs it to move menu bar items.',
};
// From macOS 27.3, System Settings keeps it in another list (docs/PERMISSIONS.md), so the
// tabs that can run on macOS 27 say where to look.
const accessibility27 = {
  ...accessibility,
  detail:
    'Thaw asks on first launch. It needs it to move menu bar items. From macOS 27.3, System Settings lists it under System & App Protection Override, where it has to cover your entire Mac, not only chosen apps.',
};
// Thaw 3 only. macOS 27 keeps the menu bar's order in one protected file, and has no
// smaller permission for it than picking that file in a panel (Full Disk Access is the
// fallback Thaw offers if that is declined, never the first ask).
const layoutAccess = {
  label: 'Needs',
  value: 'Menu Bar Layout Access',
  detail:
    'You pick one file, and Thaw gets that file alone. Items then move into place without your pointer moving.',
};
const screenRecording = {
  label: 'Optional',
  value: 'Screen Recording',
  detail:
    'It gives you live previews and a tint from your wallpaper. Without it, items show as their app’s icon.',
};
export const installFacts = {
  'macos-27': [accessibility27, layoutAccess, screenRecording],
  'thaw-2': [accessibility, screenRecording],
  // Either release may be the one downloaded, so the one that is not always asked says when.
  download: [accessibility27, { ...layoutAccess, label: 'Needs, on macOS 27' }, screenRecording],
};
