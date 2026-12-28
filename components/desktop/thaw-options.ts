import { rightClicks } from './model';

/**
 * The options behind each pop-up in Thaw's settings, in the app's order, by the pop-up's
 * name. null is a divider. A pop-up that is not listed here is shown with its current
 * value and does not open.
 */
// Placeholders: a MacBook's own notched screen, and one plugged into it.
const displays = ['Built-in Display', 'External Display'];

// Read from the app's own pop-ups (Thaw 3.1.0-beta.2), with the placeholders above for the
// displays, and one profile, of the Mac they were read on.
const options: Record<string, (string | null)[]> = {
  'App language': [
    'System Default',
    'Deutsch',
    'English',
    'Español',
    'Français',
    'Indonesia',
    'Italiano',
    'Magyar',
    'Nederlands',
    'Polski',
    'Português (Brasil)',
    'Tiếng Việt',
    'Türkçe',
    'Čeština',
    'Русский',
    'Українська',
    'ไทย',
    '日本語',
    '简体中文',
    '繁體中文',
    '한국어',
  ],
  'Thaw icon': [
    'Arrow',
    'Chevron',
    'Chevron (Down)',
    'Door',
    'Dot',
    'Ellipsis',
    'Ice Cube',
    'Sunglasses',
    null,
    'Choose image…',
  ],
  Click: ['Show hidden items', 'Swap shown and hidden', 'Search menu bar items'],
  'Double-click': ['Show Always Hidden', 'Nothing'],
  'Right-click': [...rightClicks],
  'Section divider style': ['None', 'Chevron', 'Line', 'Dot', 'Slash', 'Custom'],
  'Hide items again': [
    'Never',
    'When I click elsewhere',
    'When I switch apps',
    'After 5 seconds',
    'After 10 seconds',
    'After 15 seconds',
    'After 30 seconds',
    'After 1 minute',
  ],
  'Panel layout': ['Extended', 'Compact'],
  'Shape fill': ['None', 'Solid', 'Gradient', 'Glass', 'Adaptive', 'Adaptive Gradient'],
  Beam: ['Off', 'Colorful', 'Mono', 'Ocean', 'Sunset'],
  'When spacing changes': [
    'Ask before restarting menu bar apps',
    'Restart menu bar apps right away',
    'Wait until the apps restart',
  ],
  'Hide the menu bar': ['Never', 'In this Space', 'In every Space'],
  // In the app these list whichever displays are, or were, connected.
  'Copy Settings From': ['External Display · Disconnected'],
  'Disconnected Displays': ['External Display'],
  'On this display': ['None', ...displays],
  'In this Space': ['None', null, 'Built-in Display · Has the menu bar', 'Desktop 1'],
  'When opened by a shortcut': ['Use Location', 'Centered on the pointer'],
  'Automatic updates': ['Off', 'Check only', 'Check and download'],
  'Start a new file': ['Only at the size limit', 'Also every hour', 'Also every day'],
};

export function optionsFor(label: string) {
  return options[label] ?? null;
}
