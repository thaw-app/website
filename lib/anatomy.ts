import { docsRoute } from '@/lib/shared';

export interface AnatomyStep {
  id: string;
  title: string;
  said: string[];
  /** The layers the drawing brings out of the screen at this step, from the front back, each
   * with what it does. The drawing shows the one that is pointed at. */
  layers?: { id: string; name: string; does: string }[];
}

/**
 * The menu bar from the glass inwards, on macOS 27. What each part does is from Thaw's own docs
 * (architecture, "How Thaw works with macOS 27's menu bar", and app-developers) and its source.
 */
export const anatomySteps: AnatomyStep[] = [
  {
    id: 'mac',
    title: 'The Mac',
    said: [
      'On a MacBook with a notch, the camera sits in the top edge of the screen. The menu bar is as tall as the notch and runs on both sides of it.',
      'On a screen without one, the bar goes straight across.',
    ],
  },
  {
    id: 'bar',
    title: 'The bar',
    said: [
      'The menus on the left belong to the app in front. The items on the right belong to any app that is running, and to macOS.',
      'The notch takes its width out of the bar, so a long row of items can run out of room. macOS then folds some of them behind a chevron.',
    ],
  },
  {
    id: 'items',
    title: 'The items',
    said: [
      'Each item comes from an app, and an app can have more than one. The system monitor in this Mac has two.',
      'Wi-Fi, Control Center and the clock are macOS’s own, so none of the apps in here is behind them.',
    ],
  },
  {
    id: 'agent',
    title: 'macOS',
    said: [
      'On macOS 27 one process, MenuBarAgent, draws the whole bar in one window. The items have no windows of their own.',
      'It keeps their order in one file, and it hides them by app, so everything an app has on the bar goes together.',
    ],
    layers: [
      { id: 'bar', name: 'The menu bar', does: 'The menus and the items, as you see them.' },
      {
        id: 'agent',
        name: 'MenuBarAgent',
        does: 'Draws them all in one window, and hides by app.',
      },
      {
        id: 'os',
        name: 'WindowServer',
        does: 'Puts every window on the display, MenuBarAgent’s too.',
      },
    ],
  },
  {
    id: 'thaw',
    title: 'Thaw',
    said: [
      'Thaw reads the bar through Accessibility, with a small helper that runs in a process of its own. It keeps each item in one of three sections: Visible, Hidden or Always Hidden.',
      'Then it writes the order into macOS’s file, and asks MenuBarAgent to hide the apps whose items you put away.',
    ],
  },
  {
    id: 'hide',
    title: 'Hide one',
    said: [
      'Put an app’s items in Hidden and watch each layer change. The app itself keeps running.',
    ],
  },
];

/** Where each part is written down, for who wants more. */
export const anatomySources = [
  {
    text: 'How Thaw works with macOS 27’s menu bar',
    href: `${docsRoute}/thaw/architecture#how-thaw-works-with-macos-27s-menu-bar`,
  },
  { text: 'What Thaw’s permissions are for', href: `${docsRoute}/thaw/permissions` },
  { text: 'Make your app’s items work with Thaw', href: `${docsRoute}/thaw/app-developers` },
];
