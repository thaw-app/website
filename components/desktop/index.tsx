'use client';

import Image, { type StaticImageData } from 'next/image';
import { useRouter } from 'next/navigation';
import {
  type CSSProperties,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import darkWallpaper from '@/assets/wallpaper-dark.jpg';
import lightWallpaper from '@/assets/wallpaper-light.jpg';
import type { ProductSlug } from '@/lib/shared';
import { Dock } from './dock';
import { hotkeyMatches } from './floe-controls';
import { defaultFloeData } from './floe-pages';
import { FloeWindow } from './floe-window';
import { IconPane, type IconPaneClose, type IconPanePlacement, iconPaneSize } from './icon-pane';
import { Launcher } from './launcher';
import { MenuBar, ThawBar } from './menu-bar';
import { initialMenuBar, menuBarReducer } from './menu-bar-model';
import {
  type DesktopAction,
  defaultAppearance,
  defaultFloeSettings,
  defaultIconPane,
  defaultLook,
  defaultRightClick,
  defaultSwitches,
  floeLook,
  type IconPaneMemory,
  rightClicks,
} from './model';
import { textScales, useSiteScheme } from './scheme';
import { StatusMenu, type StatusMenuRow } from './status-menu';
import type { PaneValue, PaneValues } from './thaw-pane';
import { type ThawPane, ThawWindow } from './thaw-window';
import { usePresence } from './use-presence';
import { Window } from './window';

/**
 * The panes start as the real window was captured. Where a control's state is the
 * desktop's own (thaw-bindings.ts), it shows that, and nothing is kept for it here.
 */
const initialPaneValues: Record<string, PaneValues> = {};

/** The settings window's real size in points, and the room to leave around it. */
const thawWindow = { width: 918, height: 652, least: 540 };
const floeWindowSize = { width: 820, height: 560, least: 420 };
// One panel with nothing to scroll, so it is never made shorter.
const launcherSize = { width: 750, height: 474, least: 474 };
/** How far down the desktop the launcher opens. */
const launcherTop = 0.14;
const margin = { side: 12, top: 38, bottom: 8 };
/** The Dock's own height and how far it stands off the desktop's bottom edge (dock.tsx). */
const dock = { height: 68, bottom: 12, least: 0.45 };
/** A press on Thaw's icon that closed its pane does not open it again for this long (IconPanePlacement.reopenGuard). */
const reopenGuard = 500;

/**
 * A mock Mac desktop: a menu bar Thaw tidies, Thaw's settings window copied
 * from the real one, Floe's launcher, and a Dock to open them from. None of
 * it is the real apps, and the page says so beside it.
 */
export function Desktop({
  start = 'thaw',
  wallpaper,
  pane,
  simple,
  onSimple,
}: {
  start?: ProductSlug;
  /** The pane Thaw's settings open on, where it is not General. */
  pane?: ThawPane;
  /** A photograph in place of the two below, for a page that has one of its own. */
  wallpaper?: StaticImageData;
  /** Whether Thaw's settings are in Simple Mode, where the page around the demo chooses it too. */
  simple?: boolean;
  /** Told when the window itself changes it. */
  onSimple?: (simple: boolean) => void;
}) {
  const desktopRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const thawDockRef = useRef<HTMLButtonElement>(null);
  const floeSettingsRef = useRef<HTMLDivElement>(null);
  const floeDockRef = useRef<HTMLButtonElement>(null);

  const router = useRouter();
  const [menuBar, dispatchMenuBar] = useReducer(menuBarReducer, initialMenuBar);
  const [switches, setSwitches] = useState(defaultSwitches);
  useEffect(() => {
    if (simple === undefined) return;
    setSwitches((current) => (current.simple === simple ? current : { ...current, simple }));
  }, [simple]);
  const [appearance, setAppearance] = useState(defaultAppearance);
  const [look, setLook] = useState(defaultLook);
  const scheme = useSiteScheme();
  const [paneValues, setPaneValues] = useState(initialPaneValues);
  // A line shown when a control is used that has nothing behind it in the demo.
  const [notice, setNotice] = useState<string | null>(null);
  const onInert = useCallback((name: string) => {
    setNotice(name ? `${name} is not part of this demo.` : 'That is not part of this demo.');
  }, []);
  const onNotice = useCallback((message: string) => setNotice(message), []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  // On a phone the desktop is too small to work, so it is shown but not operable.
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 639px)');
    const update = () => setCompact(narrow.matches);
    update();
    narrow.addEventListener('change', update);
    return () => narrow.removeEventListener('change', update);
  }, []);

  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  // General's Right-click: the menu, or the icon pane under the icon or as a sidebar.
  const [rightClick, setRightClick] = useState(defaultRightClick);
  // The pane while it is open, placed as it was opened, with its left edge under the icon.
  const [iconPane, setIconPane] = useState<{ placement: IconPanePlacement; left: number } | null>(
    null,
  );
  const [iconPaneMemory, setIconPaneMemory] = useState(defaultIconPane);
  const iconPaneClosedAt = useRef(0);
  // On Floe's page the desktop opens on the launcher, and Thaw's settings wait in the Dock.
  const [launcherOpen, setLauncherOpen] = useState(start === 'floe');
  const [settingsOpen, setSettingsOpen] = useState(start === 'thaw');
  // Minimized is not closed: the window stays as it was left, out of sight in the Dock.
  const [settingsMinimized, setSettingsMinimized] = useState(false);
  // From the window's middle to Thaw's Dock icon, the way it shrinks and comes back.
  const [dockPull, setDockPull] = useState<{ x: number; y: number } | null>(null);
  const [floeSettingsOpen, setFloeSettingsOpen] = useState(false);
  const [floeSettingsMinimized, setFloeSettingsMinimized] = useState(false);
  const [floeDockPull, setFloeDockPull] = useState<{ x: number; y: number } | null>(null);
  const [floePage, setFloePage] = useState('general');
  const [floeSettings, setFloeSettings] = useState(defaultFloeSettings);
  const [floeData, setFloeData] = useState(defaultFloeData);
  // Where Floe's own menu hangs from its menu bar item, while it is open.
  const [floeMenu, setFloeMenu] = useState<{ x: number; y: number } | null>(null);
  const [front, setFront] = useState<'launcher' | 'settings' | 'floe-settings'>(
    start === 'floe' ? 'launcher' : 'settings',
  );
  // The desktop's size, known only once it is on screen.
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const desktop = desktopRef.current;
    if (!desktop) return;
    const observer = new ResizeObserver(() =>
      setSize({ width: desktop.clientWidth, height: desktop.clientHeight }),
    );
    observer.observe(desktop);
    return () => observer.disconnect();
  }, []);

  // Revealed items tuck themselves away again after the time set on Visibility.
  const { hiddenShown, autoRehide, rehideSeconds } = menuBar;
  useEffect(() => {
    if (!hiddenShown || !autoRehide) return;
    const timer = setTimeout(() => dispatchMenuBar({ type: 'hide-hidden' }), rehideSeconds * 1000);
    return () => clearTimeout(timer);
  }, [hiddenShown, autoRehide, rehideSeconds]);

  const launcher = usePresence(launcherOpen);
  const settings = usePresence(settingsOpen);
  const settingsShown = usePresence(!settingsMinimized, 300);
  const floeWindow = usePresence(floeSettingsOpen);
  const floeWindowShown = usePresence(!floeSettingsMinimized, 300);

  // The room a window has on the desktop: across it, and down it from where the window starts.
  const wide = size ? size.width - 2 * margin.side : 0;
  const tall = (top = margin.top) => (size ? size.height - top - margin.bottom : 0);
  const scale = size ? Math.min(1, wide / thawWindow.width, tall() / thawWindow.height) : 1;
  /**
   * A window at its app's Text size (scheme.ts). It grows with its text as far as the desktop
   * is wide. Where the desktop is not as tall, the window is made shorter, down to its
   * least, and scrolls more: larger text in a window no taller, as the apps have it.
   */
  function sized(textSize: number, window: typeof thawWindow, top?: number) {
    if (!size) return { scale: 1, height: window.height };
    const most = Math.max(scale, Math.min(wide / window.width, tall(top) / window.least));
    const zoom = Math.min(scale * textScales[textSize], most);
    return { scale: zoom, height: Math.min(window.height, Math.round(tall(top) / zoom)) };
  }
  const thawSize = sized(look.textSize, thawWindow);
  const floeTextSize = floeLook(floeSettings).textSize;
  const floeSize = sized(floeTextSize, floeWindowSize);
  // The launcher grows with Floe's text, as its Text size setting says it does.
  const launcherScale = sized(
    floeTextSize,
    launcherSize,
    size ? size.height * launcherTop : 0,
  ).scale;

  const thawIcon = () =>
    desktopRef.current?.querySelector<HTMLElement>('[data-section="visible"] [data-id="thaw"]');

  // Asked for again while open, the pane closes, as a menu does (IconPane.toggle).
  function toggleIconPane(box: DOMRect) {
    if (iconPane) {
      setIconPane(null);
      return;
    }
    if (performance.now() - iconPaneClosedAt.current < reopenGuard) return;
    const icon = thawIcon()?.getBoundingClientRect();
    setMenu(null);
    setIconPane({
      placement: rightClick === 'Open the pane as a sidebar' ? 'sidebar' : 'under-icon',
      left: (icon?.left ?? box.right) - box.left,
    });
  }

  function closeIconPane(how: IconPaneClose) {
    if (how === 'icon') iconPaneClosedAt.current = performance.now();
    // The keyboard goes back to the icon the pane hangs from, unless a press took it elsewhere.
    if (how === 'key' || how === 'done') thawIcon()?.focus({ preventScroll: true });
    setIconPane(null);
  }

  function openMenu(point: { clientX: number; clientY: number }, source: 'icon' | 'bar') {
    const desktop = desktopRef.current;
    if (!desktop) return;
    const box = desktop.getBoundingClientRect();
    if (source === 'icon' && rightClick !== rightClicks[0]) {
      toggleIconPane(box);
      return;
    }
    // A right-click on the bar itself only counts while that setting is on.
    if (source === 'bar' && !switches['right-click']) return;
    // Keep the menu inside the desktop's right edge.
    setMenu({ x: Math.min(point.clientX - box.left, box.width - 220), y: 32 });
  }

  const closeMenu = useCallback(() => setMenu(null), []);
  const closeFloeMenu = useCallback(() => setFloeMenu(null), []);

  function openFloeMenu(point: { clientX: number }) {
    const box = desktopRef.current?.getBoundingClientRect();
    if (box) setFloeMenu({ x: Math.min(point.clientX - box.left, box.width - 220), y: 32 });
  }

  function showThawSettings() {
    setSettingsOpen(true);
    setSettingsMinimized(false);
    setFront('settings');
  }

  function minimizeThawSettings() {
    const from = settingsRef.current?.getBoundingClientRect();
    const to = thawDockRef.current?.getBoundingClientRect();
    if (from && to) {
      setDockPull({
        x: to.left + to.width / 2 - (from.left + from.width / 2),
        y: to.top + to.height / 2 - (from.top + from.height / 2),
      });
    }
    setSettingsMinimized(true);
    // The button just pressed is about to vanish; its way back is the Dock icon.
    thawDockRef.current?.focus({ preventScroll: true });
  }

  function closeThawSettings() {
    setSettingsOpen(false);
    // The next time it opens it is a new window, with no Dock to come out of.
    setDockPull(null);
  }

  /** A row of a status menu that has nothing behind it here, and says so. */
  const inertRow = (label: string, said = label.replace('…', '')): StatusMenuRow => ({
    label,
    onPick: () => onInert(said),
  });

  function onPaneChange(pane: string, key: number, value: PaneValue) {
    setPaneValues((current) => ({ ...current, [pane]: { ...current[pane], [key]: value } }));
  }

  function showFloeSettings(page?: string) {
    // As in the app: the launcher steps aside for its settings.
    setLauncherOpen(false);
    if (page) setFloePage(page);
    setFloeSettingsOpen(true);
    setFloeSettingsMinimized(false);
    setFront('floe-settings');
  }

  function closeFloeSettings() {
    setFloeSettingsOpen(false);
    // The next time it opens it is a new window, with no Dock to come out of.
    setFloeDockPull(null);
  }

  // Floe's window shrinks into its Dock icon, or, while Floe is kept out of the Dock, into
  // the tile macOS gives a minimized window there. That tile only exists once the window is
  // minimized, so the way to it is measured after the Dock has drawn it.
  useLayoutEffect(() => {
    if (!floeSettingsMinimized) return;
    const from = floeSettingsRef.current?.getBoundingClientRect();
    const to = floeDockRef.current?.getBoundingClientRect();
    if (from && to) {
      setFloeDockPull({
        x: to.left + to.width / 2 - (from.left + from.width / 2),
        y: to.top + to.height / 2 - (from.top + from.height / 2),
      });
    }
    // The button just pressed is about to vanish; its way back is in the Dock.
    floeDockRef.current?.focus({ preventScroll: true });
  }, [floeSettingsMinimized]);

  function onAction(action: DesktopAction) {
    if (action === 'toggle-menu-bar') dispatchMenuBar({ type: 'toggle-hidden' });
    else if (action === 'open-floe-settings') showFloeSettings();
    else if (action === 'open-floe-about') showFloeSettings('about');
    else showThawSettings();
  }

  function toggleLauncher() {
    const open = !launcherOpen;
    setLauncherOpen(open);
    if (open) {
      setFront('launcher');
      // Wait for the panel to exist before putting the cursor in it.
      requestAnimationFrame(() => searchRef.current?.focus());
    }
  }

  // The Dock's Floe icon opens the launcher, unless a settings window is waiting in it.
  function onFloeDock() {
    if (floeSettingsOpen && floeSettingsMinimized) showFloeSettings();
    else toggleLauncher();
  }

  function onFloeSetting(id: string, value: boolean | string | number) {
    setFloeSettings((current) => ({ ...current, [id]: value }));
    // Out of the Dock, Floe is still running, and this says where to find it.
    if (id === 'dock' && value === false) {
      onNotice('Floe has left the Dock. Its icon in the menu bar still opens it.');
    }
  }

  // Floe's shortcut opens and closes the launcher while the keyboard is on this desktop,
  // which is as global as a web page's shortcut can be.
  function onKeyDown(event: KeyboardEvent) {
    if (!hotkeyMatches(floeData.hotkeys.open, event)) return;
    event.preventDefault();
    toggleLauncher();
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: Floe's shortcut is heard wherever on the desktop the keyboard is, as a global one is on a Mac
    <div
      ref={desktopRef}
      inert={compact}
      onKeyDown={onKeyDown}
      // The shape of a 14-inch MacBook Pro's screen: 1512 by 982 points.
      data-scheme={scheme}
      className="desktop-wallpaper relative isolate flex aspect-[1512/982] w-full flex-col overflow-hidden rounded-3xl border text-white"
    >
      {/* One photograph for each appearance (credited on Built with). The one not showing
          is lazy, so it is not fetched unless the appearance changes. */}
      {wallpaper ? (
        <Image
          src={wallpaper}
          alt=""
          fill
          sizes="(min-width: 1592px) 1512px, 100vw"
          placeholder="blur"
          className="-z-10 object-cover"
        />
      ) : (
        <>
          <Image
            src={lightWallpaper}
            alt=""
            fill
            sizes="(min-width: 1592px) 1512px, 100vw"
            placeholder="blur"
            className="-z-10 object-cover dark:hidden"
          />
          <Image
            src={darkWallpaper}
            alt=""
            fill
            sizes="(min-width: 1592px) 1512px, 100vw"
            placeholder="blur"
            className="-z-10 hidden object-cover dark:block"
          />
        </>
      )}
      <MenuBar
        model={menuBar}
        dispatch={dispatchMenuBar}
        appearance={appearance}
        showIcon={switches.icon}
        hideMenus={switches.menus}
        settingsOpen={settingsOpen}
        onMenu={openMenu}
        onFloeMenu={openFloeMenu}
      />
      <ThawBar model={menuBar} />

      {menu && (
        // The menu Thaw opens from a right-click on the menu bar, or on its icon where General's
        // Right-click says so. The rows and their order are the app's; three of them do something here.
        <StatusMenu
          label="Thaw"
          at={menu}
          accent="#ffbf00"
          onAccent="#000"
          groups={[
            [
              { label: 'Settings…', onPick: showThawSettings },
              {
                label: 'What’s New…',
                onPick: () => router.push('/changelog'),
              },
            ],
            [inertRow('Search Items…'), inertRow('Show Swap Bar')],
            [
              {
                label: menuBar.hiddenShown ? 'Hide Hidden Items' : 'Show Hidden Items',
                onPick: () => dispatchMenuBar({ type: 'toggle-hidden' }),
              },
            ],
            [inertRow('Check for Updates…'), inertRow('Support Thaw…')],
            [inertRow('Quit Thaw')],
          ]}
          onClose={closeMenu}
        />
      )}

      {iconPane && size && (
        <IconPane
          placement={iconPane.placement}
          // Kept on the desktop, a margin in from its edges (PanelFrame.frame).
          left={Math.max(
            iconPaneSize.margin,
            Math.min(iconPane.left, size.width - iconPaneSize.margin - iconPaneSize.sheet * scale),
          )}
          scale={scale}
          // From under the menu bar to a margin above the Dock.
          room={
            size.height -
            (30 + iconPaneSize.gap) -
            (dock.bottom + dock.height * Math.max(scale, dock.least)) -
            iconPaneSize.margin
          }
          model={menuBar}
          dispatch={dispatchMenuBar}
          icon={thawIcon}
          memory={iconPaneMemory}
          onMemory={(change: Partial<IconPaneMemory>) =>
            setIconPaneMemory((current) => ({ ...current, ...change }))
          }
          simple={switches.simple}
          onClose={closeIconPane}
          onSettings={showThawSettings}
          onWhatsNew={() => router.push('/changelog')}
          onInert={onInert}
        />
      )}

      {floeMenu && (
        // The menu under Floe's menu bar item, with the app's own rows in its order
        // (main.swift). It is how Floe is reached while it is kept out of the Dock.
        <StatusMenu
          label="Floe"
          at={floeMenu}
          accent="#1560e8"
          onAccent="#fff"
          groups={[
            [
              { label: 'Show Floe', onPick: () => !launcherOpen && toggleLauncher() },
              { label: 'About Floe', onPick: () => showFloeSettings('about') },
              inertRow('Check for Updates…'),
              { label: 'Settings…', onPick: () => showFloeSettings() },
            ],
            [inertRow('Quit', 'Quitting Floe')],
          ]}
          onClose={closeFloeMenu}
        />
      )}

      {launcher.mounted && (
        <div
          onPointerDownCapture={() => setFront('launcher')}
          className={`absolute inset-x-0 top-[14%] flex justify-center ${
            front === 'launcher' ? 'z-20' : 'z-10'
          }`}
        >
          {/* The panel keeps its real size and is scaled with the desktop, as the settings
              window is, so it stays in proportion on a smaller one. */}
          <div
            className="desktop-pop"
            data-closing={launcher.closing}
            style={{
              width: launcherSize.width * launcherScale,
              height: launcherSize.height * launcherScale,
            }}
          >
            <div style={{ scale: String(launcherScale), transformOrigin: 'top left' }}>
              <Launcher
                inputRef={searchRef}
                onAction={onAction}
                onClose={() => setLauncherOpen(false)}
                settings={floeSettings}
                quicklinks={floeData.quicklinks}
                fallbacks={floeData.fallbacks}
                hotkeys={floeData.hotkeys}
                searches={floeData.searches}
                onRemember={(query) =>
                  setFloeData((current) => ({
                    ...current,
                    // The app keeps the last 50, and a search made again moves to the end.
                    searches: [...current.searches.filter((old) => old !== query), query].slice(
                      -50,
                    ),
                  }))
                }
                onInert={onInert}
              />
            </div>
          </div>
        </div>
      )}

      {settings.mounted && size && (
        <Window
          title="Thaw Settings"
          boundsRef={desktopRef}
          initial={{ x: (size.width - thawWindow.width * scale) / 2, y: margin.top }}
          front={front === 'settings'}
          hidden={!settingsShown.mounted}
          onFocus={() => setFront('settings')}
        >
          {(dragProps) => (
            <div
              ref={settingsRef}
              className="desktop-pop"
              data-closing={settings.closing}
              // Named only once the window has been to the Dock, so it first opens as any other.
              data-minimized={dockPull ? settingsMinimized : undefined}
              style={
                dockPull
                  ? ({
                      '--dock-x': `${dockPull.x}px`,
                      '--dock-y': `${dockPull.y}px`,
                    } as CSSProperties)
                  : undefined
              }
            >
              <ThawWindow
                scale={thawSize.scale}
                height={thawSize.height}
                dragProps={dragProps}
                switches={switches}
                onInert={onInert}
                onNotice={onNotice}
                onSwitch={(id) => {
                  const on = !switches[id];
                  setSwitches((current) => ({ ...current, [id]: on }));
                  if (id === 'simple') onSimple?.(on);
                }}
                appearance={appearance}
                onAppearance={(change) => setAppearance((current) => ({ ...current, ...change }))}
                look={look}
                onLook={(change) => setLook((current) => ({ ...current, ...change }))}
                rightClick={rightClick}
                onRightClick={setRightClick}
                menuBar={menuBar}
                dispatchMenuBar={dispatchMenuBar}
                paneValues={paneValues}
                onPaneChange={onPaneChange}
                onClose={closeThawSettings}
                onMinimize={minimizeThawSettings}
                pane={pane}
              />
            </div>
          )}
        </Window>
      )}

      {floeWindow.mounted && size && (
        <Window
          title="Floe Settings"
          boundsRef={desktopRef}
          initial={{
            x: (size.width - floeWindowSize.width * scale) / 2,
            y: margin.top + 40 * scale,
          }}
          front={front === 'floe-settings'}
          hidden={!floeWindowShown.mounted}
          onFocus={() => setFront('floe-settings')}
        >
          {(dragProps) => (
            <div
              ref={floeSettingsRef}
              className="desktop-pop"
              data-closing={floeWindow.closing}
              // Named only once the window has been to the Dock, so it first opens as any other.
              data-minimized={floeDockPull ? floeSettingsMinimized : undefined}
              style={
                floeDockPull
                  ? ({
                      '--dock-x': `${floeDockPull.x}px`,
                      '--dock-y': `${floeDockPull.y}px`,
                    } as CSSProperties)
                  : undefined
              }
            >
              <FloeWindow
                scale={floeSize.scale}
                height={floeSize.height}
                dragProps={dragProps}
                pageId={floePage}
                onPage={setFloePage}
                settings={floeSettings}
                onChange={onFloeSetting}
                data={floeData}
                onData={setFloeData}
                onInert={onInert}
                onNotice={onNotice}
                onClose={closeFloeSettings}
                onMinimize={() => setFloeSettingsMinimized(true)}
              />
            </div>
          )}
        </Window>
      )}

      {/* Announced as it appears, so a click that does nothing never goes unanswered. */}
      <p
        role="status"
        className={`pointer-events-none absolute bottom-24 left-1/2 z-40 max-w-[90%] -translate-x-1/2 rounded-full bg-black/75 px-4 py-1.5 text-center text-[13px] text-white backdrop-blur transition-opacity duration-200 motion-reduce:transition-none ${
          notice ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {notice}
      </p>
      <Dock
        scale={scale}
        thawOpen={settingsOpen}
        thawMinimized={settingsOpen && settingsMinimized}
        thawRef={thawDockRef}
        floeOpen={launcherOpen || floeSettingsOpen}
        floeInDock={floeSettings.dock === true}
        floeMinimized={floeSettingsOpen && floeSettingsMinimized}
        floeRef={floeDockRef}
        onThaw={showThawSettings}
        onFloe={onFloeDock}
      />
    </div>
  );
}
