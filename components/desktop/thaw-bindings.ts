import type { Dispatch } from 'react';
import type { MenuBarAction, MenuBarModel } from './menu-bar-model';
import type { Appearance, RightClick, ThawSwitches, WindowLook } from './model';
import type { PaneItem, PaneValue } from './thaw-pane';

/** What the settings window shares with the desktop around it. */
export interface DesktopState {
  switches: ThawSwitches;
  menuBar: MenuBarModel;
  appearance: Appearance;
  look: WindowLook;
  rightClick: RightClick;
}

export interface DesktopActs {
  onSwitch: (id: string) => void;
  dispatchMenuBar: Dispatch<MenuBarAction>;
  onAppearance: (change: Partial<Appearance>) => void;
  onLook: (change: Partial<WindowLook>) => void;
  onRightClick: (choice: RightClick) => void;
}

/** A control whose state is the desktop's: how it reads it, and what setting it does there. */
interface Binding {
  read?: (state: DesktopState) => PaneValue;
  write: (value: PaneValue, acts: DesktopActs, state: DesktopState) => void;
}

/** General's settings, by the name of their control, and the switch each one is here. */
export const generalSwitches: Record<string, string> = {
  'Launch at Login': 'login',
  'Simple Mode': 'simple',
  'Show setting descriptions': 'descriptions',
  'Show Thaw icon': 'icon',
  // One of Hide app menus' two pills.
  'When showing items': 'menus',
  'Right-click the menu bar for the Thaw menu': 'right-click',
};

const reveals = ['Click', 'Hover', 'Scroll'];
const shapes: Appearance['shape'][] = ['none', 'full', 'split', 'notch'];

/** The seconds in one of Hide items again's choices, such as "After 30 seconds". */
function secondsIn(choice: string) {
  const [, count, unit] = choice.match(/^After (\d+) (second|minute)/) ?? [];
  return count ? Number(count) * (unit === 'minute' ? 60 : 1) : null;
}

/**
 * The desktop's side of a control, found by what the control is and the name it goes by,
 * so the same setting agrees wherever a page shows it: in the full window and in Simple Mode.
 */
export function bindingOf(item: PaneItem, name: string): Binding | null {
  const set = (acts: DesktopActs, change: Partial<Omit<MenuBarModel, 'sections'>>) =>
    acts.dispatchMenuBar({ type: 'set', change });

  if (item.t === 'switch' || item.t === 'segment') {
    const id = generalSwitches[name];
    if (id) {
      return { read: (state) => state.switches[id], write: (_, acts) => acts.onSwitch(id) };
    }
  }
  if (item.t === 'switch' && name === 'Always Hidden') {
    return {
      read: (state) => state.menuBar.alwaysHidden,
      write: (value, acts) => set(acts, { alwaysHidden: value === true }),
    };
  }
  if (item.t === 'segment' && reveals.includes(name)) {
    const way = name.toLowerCase() as keyof MenuBarModel['revealOn'];
    return {
      read: (state) => state.menuBar.revealOn[way],
      write: (value, acts, state) =>
        set(acts, { revealOn: { ...state.menuBar.revealOn, [way]: value === true } }),
    };
  }
  // Where hidden items appear: the two pictures, and the Thaw Bar page's own button.
  if (item.t === 'picture' && name === 'In the Thaw Bar') {
    return {
      read: (state) => state.menuBar.thawBar,
      write: (value, acts) => set(acts, { thawBar: value === true }),
    };
  }
  if (item.t === 'picture' && name === 'In the menu bar') {
    return {
      read: (state) => !state.menuBar.thawBar,
      write: (value, acts) => set(acts, { thawBar: value !== true }),
    };
  }
  if (item.t === 'button' && item.alt === 'Open Thaw Bar') {
    return {
      read: (state) => state.menuBar.thawBar,
      write: (value, acts) => set(acts, { thawBar: value === true }),
    };
  }
  // What a right-click on Thaw's icon opens: the desktop's icon answers to it.
  if (item.t === 'popup' && name === 'Right-click') {
    return {
      read: (state) => state.rightClick,
      write: (value, acts) => acts.onRightClick(value as RightClick),
    };
  }
  if (item.t === 'popup' && name === 'Hide items again' && item.text) {
    return {
      write(value, acts) {
        const seconds = secondsIn(String(value));
        // The desktop has no click elsewhere or other app to wait for: those keep the timer.
        set(acts, {
          autoRehide: value !== 'Never',
          ...(seconds ? { rehideSeconds: seconds } : {}),
        });
      },
    };
  }
  if (item.t === 'slider' && name === 'Hide after') {
    return {
      read: (state) => state.menuBar.rehideSeconds,
      write: (value, acts) => set(acts, { rehideSeconds: Number(value) }),
    };
  }

  // Theme and Text size restyle the window they are in.
  if (item.t === 'choice' && name === 'Theme') {
    return {
      read: (state) => state.look.theme,
      write: (value, acts) => acts.onLook({ theme: Number(value) }),
    };
  }
  if (item.t === 'choice' && name === 'Text size') {
    return {
      read: (state) => state.look.textSize,
      write: (value, acts) => acts.onLook({ textSize: Number(value) }),
    };
  }

  // The Appearance page restyles the menu bar above the window as it is edited.
  if (item.t === 'choice' && name === 'Shape') {
    return {
      read: (state) => shapes.indexOf(state.appearance.shape),
      write: (value, acts) => acts.onAppearance({ shape: shapes[Number(value)] }),
    };
  }
  if (item.t === 'slider' && name === 'Corners') {
    // Corners slides from square to round; the menu bar drawn here has the two ends.
    return {
      write: (value, acts) => acts.onAppearance({ ends: Number(value) < 0.5 ? 'square' : 'round' }),
    };
  }
  if (item.t === 'popup' && name === 'Shape fill') {
    return {
      write(value, acts) {
        // Glass and the adaptive fills take their colour from what is behind the bar,
        // which here is the plain blurred bar.
        const fill = String(value);
        acts.onAppearance({
          tint: fill === 'Solid' ? 'solid' : fill.includes('Gradient') ? 'gradient' : 'none',
        });
      },
    };
  }
  if (item.t === 'check' && name === 'Border') {
    return {
      read: (state) => state.appearance.border,
      write: (value, acts) => acts.onAppearance({ border: value === true }),
    };
  }
  return null;
}
