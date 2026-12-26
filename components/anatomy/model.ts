import { floor, front, type Plane, shift } from './solid';

/** The items on the drawing's bar, left to right, and the app each belongs to. */
export const items = [
  { id: 'shottr', app: 'shottr' },
  { id: 'flux', app: 'flux' },
  { id: 'load', app: 'monitor' },
  { id: 'memory', app: 'monitor' },
  { id: 'droppy', app: 'droppy' },
  { id: 'thaw' },
  { id: 'wifi' },
  { id: 'control' },
  { id: 'clock' },
] as const;

export type ItemId = (typeof items)[number]['id'];

/** The apps whose items can be put away, in the order they stand inside the Mac. */
export const apps = [
  { id: 'shottr', name: 'Shottr' },
  { id: 'flux', name: 'Flux' },
  { id: 'monitor', name: 'A system monitor', two: true },
  { id: 'droppy', name: 'Droppy' },
] as const;

export type AppId = (typeof apps)[number]['id'];

export interface BarState {
  /** Apps whose items are in Hidden. macOS hides by app, so an item is never there alone. */
  hidden: AppId[];
  /** Whether the hidden items are shown for now. They stay in Hidden while they are. */
  shown: boolean;
}

export const atRest: BarState = { hidden: [], shown: false };

/** The screen leans back from the hinge; v counts down from its top edge. */
export const lid = { height: 231, lean: (16 * Math.PI) / 180, hinge: [0, 0, 10] as const };
export const screen: Plane = {
  o: [
    0,
    lid.hinge[1] - Math.sin(lid.lean) * lid.height,
    lid.hinge[2] + Math.cos(lid.lean) * lid.height,
  ],
  u: [1, 0, 0],
  v: [0, Math.sin(lid.lean), -Math.cos(lid.lean)],
  n: [0, Math.cos(lid.lean), Math.sin(lid.lean)],
};

/** One step along the bar, the agent's rail and the lines of the file. */
export const pitch = { bar: 13.6, rail: 20.4, file: 11, token: 18 };

const px = ([x, y]: readonly [number, number]) => [`${x}px`, `${y}px`];

/** Where every moving part is, as the custom properties the drawing's parts read. */
export function places({ hidden, shown }: BarState): Record<string, string> {
  const away = (item: (typeof items)[number]) =>
    'app' in item && (hidden as string[]).includes(item.app);
  const order = [...items.filter(away), ...items.filter((item) => !away(item))];
  const vars: Record<string, string> = {};
  const set = (name: string, by: readonly [number, number]) => {
    [vars[`--${name}-x`], vars[`--${name}-y`]] = px(by);
  };
  const lanes = { hidden: 0, visible: 0 };
  order.forEach((item, index) => {
    const put = away(item);
    const lane = put ? 'hidden' : 'visible';
    const seat = lanes[lane]++;
    const [left, columns] = put ? [182, 3] : [243, 4];
    set(`${item.id}-bar`, shift(screen, index * pitch.bar, 0));
    set(`${item.id}-rail`, shift(floor(), index * pitch.rail, 0));
    set(`${item.id}-file`, shift(floor(), 0, index * pitch.file));
    set(
      `${item.id}-token`,
      shift(
        floor(),
        left + (seat % columns) * pitch.token,
        148 + Math.floor(seat / columns) * pitch.token,
      ),
    );
    set(
      `${item.id}-mark`,
      shift(screen, put ? 110.5 + seat * 5.6 : 193 + (index + 0.5) * pitch.bar, 0),
    );
    vars[`--${item.id}-on`] = put && !shown ? '0' : '1';
    set(`${item.id}-sink`, put && !shown ? shift(front(0), 0, 21) : [0, 0]);
  });
  for (const app of apps) {
    const off = hidden.includes(app.id) && !shown;
    vars[`--${app.id}-on`] = off ? '0' : '1';
    set(`${app.id}-switch`, off ? shift(floor(), -9, 0) : [0, 0]);
    set(`${app.id}-flip`, off ? shift(screen, -3.6, 0) : [0, 0]);
  }
  return vars;
}

/** Where Thaw's reader and pen go to follow an item. */
export function follow(state: BarState, id: ItemId): Record<string, string> {
  const vars = places(state);
  return {
    '--reader-x': vars[`--${id}-rail-x`],
    '--reader-y': vars[`--${id}-rail-y`],
    '--pen-x': vars[`--${id}-file-x`],
    '--pen-y': vars[`--${id}-file-y`],
  };
}
