'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { IconPane, type IconPaneClose, iconPaneSize } from '@/components/desktop/icon-pane';
import { MenuBar } from '@/components/desktop/menu-bar';
import {
  initialMenuBar,
  type MenuBarAction,
  type MenuBarModel,
  menuBarReducer,
} from '@/components/desktop/menu-bar-model';
import { defaultIconPane, type IconPaneMemory } from '@/components/desktop/model';
import { whole } from './moments';
import { Scene, useSeen } from './scene';
import './sidebar-scene.css';

// The feature's own name and sentence on /features (lib/thaw-all-features.ts).
const feature = {
  title: 'Menu bar sidebar',
  detail: 'The pane can open down the edge of the screen, and a pin keeps it there while you work.',
};

// The sidebar writes every app's name out, so the scene has the ones the site names.
const sections: MenuBarModel['sections'] = {
  visible: ['floe', 'wifi', 'thaw', 'control-center', 'clock'],
  hidden: ['droppy', 'github', 'dockdoor'],
  alwaysHidden: [],
};

// The sidebar's height at its real size with both cards open, in points: the search field,
// the two cards round a row for each app, the bar, and the gaps between the four.
const apps = sections.visible.length + sections.hidden.length;
const tall = 40 + 2 * 52 + apps * 28 + 40 + 3 * 8;

/** A press on Thaw's icon that closed the sidebar does not open it again for this long. */
const reopenGuard = 500;

const still = () => {};

/**
 * The pane as a sidebar, down the right edge of a screen that is its menu bar and the room
 * under it. It is the demo's own pane (components/desktop/icon-pane.tsx) as Simple Mode has
 * it, pinned: a row's Hide or Show moves its app in the bar above, the pin lets it go, and
 * Thaw's icon brings it back. It comes in from the edge once, when it is first seen.
 */
export function SidebarScene() {
  const router = useRouter();
  const piece = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const seen = useSeen(piece);
  const touched = useRef(false);
  const closedAt = useRef(0);
  const [model, dispatch] = useReducer(menuBarReducer, {
    ...initialMenuBar,
    sections,
    // A click on the empty bar is not a click on the icon here.
    revealOn: { ...initialMenuBar.revealOn, click: false },
  });
  const [memory, setMemory] = useState<IconPaneMemory>({ ...defaultIconPane, pinned: true });
  const [open, setOpen] = useState(true);
  const [asked, setAsked] = useState(false);
  const [scale, setScale] = useState(1);

  // It is on the page from the start, and where it may move it waits off it to come in once.
  useLayoutEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setOpen(false);
  }, []);

  useEffect(() => {
    if (seen && !touched.current) setOpen(true);
  }, [seen]);

  // A screen narrower than the sidebar and its margins has it smaller, as the demo's does.
  useEffect(() => {
    const element = room.current;
    if (!element) return;
    const fit = () =>
      setScale(Math.min(1, (element.clientWidth - 2 * iconPaneSize.margin) / iconPaneSize.sidebar));
    fit();
    const watcher = new ResizeObserver(fit);
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  const thawIcon = () =>
    bar.current?.querySelector<HTMLElement>('[data-section="visible"] [data-id="thaw"]');

  function show() {
    if (performance.now() - closedAt.current < reopenGuard) return;
    touched.current = true;
    setAsked(true);
    setOpen(true);
  }

  function close(how: IconPaneClose) {
    touched.current = true;
    if (how === 'icon') closedAt.current = performance.now();
    // The keyboard goes back to the icon, if it was in the sidebar.
    if (room.current?.contains(document.activeElement)) thawIcon()?.focus({ preventScroll: true });
    setOpen(false);
  }

  // The icon's click opens the sidebar when it is away, so that a finger can, and is the
  // app's own click while it is there.
  const act = (action: MenuBarAction) => {
    if (action.type === 'toggle-hidden' && !open) show();
    else dispatch(action);
  };

  return (
    <Scene
      feature={feature}
      kind="small"
      piece={piece}
      words={
        <>
          <p>{feature.detail}</p>
          <span className="home-scene-beta">3.1 beta</span>
        </>
      }
    >
      <div
        ref={bar}
        className="home-scene-bar home-sidebar-bar"
        data-shown={model.hiddenShown}
        data-notch="false"
      >
        <MenuBar
          model={model}
          dispatch={act}
          appearance={whole}
          showIcon
          hideMenus={false}
          settingsOpen={false}
          onMenu={(_, source) => {
            if (source !== 'icon') return;
            if (open) close('done');
            else show();
          }}
        />
      </div>
      <div
        ref={room}
        className="home-sidebar"
        style={{ height: (tall + iconPaneSize.gap) * scale }}
      >
        {open && (
          <IconPane
            placement="sidebar"
            left={0}
            scale={scale}
            room={(tall + iconPaneSize.margin + 48) * scale}
            top={iconPaneSize.gap}
            takesFocus={asked}
            model={model}
            dispatch={dispatch}
            icon={thawIcon}
            memory={memory}
            onMemory={(change) => setMemory((current) => ({ ...current, ...change }))}
            simple
            onClose={close}
            onSettings={() => router.push('/#try')}
            onWhatsNew={() => router.push('/changelog')}
            onInert={still}
          />
        )}
      </div>
    </Scene>
  );
}
