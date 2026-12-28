'use client';

import './thaw-window.css';
import {
  type Dispatch,
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { BarItemView } from './bar-item';
import { glyphs } from './icons';
import { LayoutBars } from './layout-bars';
import { barItems, type MenuBarAction, type MenuBarModel } from './menu-bar-model';
import type { Appearance, RightClick, ThawSwitches, WindowLook } from './model';
import { schemeMarks, schemeOf, themes } from './scheme';
import { bindingOf, type DesktopState, generalSwitches } from './thaw-bindings';
import {
  controls,
  Pane,
  type PaneDefinition,
  type PaneItem,
  type PaneValue,
  type PaneValues,
  paneDefinitions,
} from './thaw-pane';
import { Menu, SearchField, SidebarRow, ToolbarTitle, TrafficLights } from './thaw-ui';

/** The pages of the full window, in the sidebar's order (thaw-panes.json). */
const paneIds = [
  'general',
  'layout',
  'visibility',
  'appearance',
  'thaw-bar',
  'displays',
  'shortcuts',
  'profiles',
  'modules',
  'privacy',
  'troubleshooting',
  'about',
] as const;

export type ThawPane = (typeof paneIds)[number];

/** The headings over two groups of the full window's sidebar, in points from its top. */
const sidebarHeadings = [
  { title: 'Modules', top: 286 },
  { title: 'Manage', top: 352 },
];

/** General's switches that change nothing in a browser, and say so when moved. */
const idle = ['login', 'descriptions', 'right-click'];

/** Where the toolbar's trailing controls sit, in points from the window's left. */
const toolbar = {
  more: 541,
  search: { left: 585, width: 325 },
  // The Modules page puts its two ways of listing between More and a narrower search field.
  modules: { more: 538, views: 582, search: { left: 672, width: 238 } },
  // Simple Mode has no search: the way back to every page, and More at the window's edge.
  simple: { all: 771, allWidth: 95, more: 874 },
};

function Glyph({ name, ...style }: { name: string } & React.CSSProperties) {
  // biome-ignore lint/performance/noImgElement: a fixed-size cut-out, laid out to the half point
  return <img src={glyphs[name]} alt="" style={style} />;
}

/** Simple Mode's pages are fetched when it is first turned on: few visitors go there. */
function useSimplePanes(wanted: boolean) {
  const [panes, setPanes] = useState<PaneDefinition[] | null>(null);
  useEffect(() => {
    if (!wanted || panes) return;
    let waiting = true;
    import('./thaw-simple-panes.json').then((file) => {
      if (waiting) setPanes(file.default as PaneDefinition[]);
    });
    return () => {
      waiting = false;
    };
  }, [wanted, panes]);
  return panes;
}

interface ThawWindowProps {
  /** The whole window's size against its real one: less on a small desktop, more with larger text. */
  scale: number;
  /** The window's height in its own points, where the desktop has no room for all of it. */
  height: number;
  /** Spread on the strip the window is dragged by. */
  dragProps: HTMLAttributes<HTMLDivElement>;
  switches: ThawSwitches;
  onSwitch: (id: string) => void;
  appearance: Appearance;
  onAppearance: (change: Partial<Appearance>) => void;
  /** General's Theme, which this window is drawn in, and Text size, which the desktop sizes it by. */
  look: WindowLook;
  onLook: (change: Partial<WindowLook>) => void;
  /** General's Right-click, which the icon in the menu bar above answers to. */
  rightClick: RightClick;
  onRightClick: (choice: RightClick) => void;
  /** Called for a control that has nothing behind it here, with its name. */
  onInert: (name: string) => void;
  /** Says a line of its own in the same place. */
  onNotice: (message: string) => void;
  menuBar: MenuBarModel;
  dispatchMenuBar: Dispatch<MenuBarAction>;
  /** What the visitor has changed in the panes, by the page it was changed on. */
  paneValues: Record<string, PaneValues>;
  onPaneChange: (pane: string, key: number, value: PaneValue) => void;
  onClose: () => void;
  onMinimize: () => void;
  /** The pane the window opens on, where it is not the first. */
  pane?: ThawPane;
}

const noValues: PaneValues = {};

/**
 * Thaw's settings window, every page drawn from a definition generated from the real
 * window (thaw-pane.tsx). Simple Mode is the same window with fewer pages.
 */
export function ThawWindow({
  scale,
  height,
  dragProps,
  switches,
  onSwitch,
  appearance,
  onAppearance,
  look,
  onLook,
  rightClick,
  onRightClick,
  onInert,
  onNotice,
  menuBar,
  dispatchMenuBar,
  paneValues,
  onPaneChange,
  onClose,
  onMinimize,
  pane: first = 'general',
}: ThawWindowProps) {
  const simple = switches.simple;
  const simplePanes = useSimplePanes(simple);
  const pages = simple ? simplePanes : paneDefinitions;
  // The panes visited, and where in that trail the window is, for Back and Forward. Each
  // of the two windows keeps its own.
  const [trails, setTrails] = useState(() => ({
    full: { panes: [Math.max(0, paneIds.indexOf(first))], at: 0 },
    simple: { panes: [0], at: 0 },
  }));
  const mode = simple ? 'simple' : 'full';
  const trail = trails[mode];
  const at = trail.panes[trail.at];
  const setPane = (next: number) =>
    setTrails((all) => {
      const current = all[mode];
      return next === current.panes[current.at]
        ? all
        : {
            ...all,
            [mode]: {
              panes: [...current.panes.slice(0, current.at + 1), next],
              at: current.at + 1,
            },
          };
    });
  const step = (by: number) =>
    setTrails((all) => ({ ...all, [mode]: { ...all[mode], at: all[mode].at + by } }));
  const canGoBack = trail.at > 0;
  const canGoForward = trail.at < trail.panes.length - 1;
  // Whether the toolbar's More menu is open.
  const [moreOpen, setMoreOpen] = useState(false);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  // The toolbar's first button slides the sidebar away and back, as in the app.
  const [sidebarShown, setSidebarShown] = useState(true);

  const page = pages?.[at];
  // Simple Mode's pages share names with the full window's, and keep their own values.
  const store = page ? (simple ? `simple-${page.id}` : page.id) : '';
  const stored = paneValues[store] ?? noValues;
  const found = useMemo(() => (page ? controls(page) : []), [page]);
  // A control whose state is the desktop's shows it, wherever else it was changed.
  const values = useMemo(() => {
    const state: DesktopState = { switches, menuBar, appearance, look, rightClick };
    const merged: PaneValues = { ...stored };
    for (const { item, key, name } of found) {
      const read = bindingOf(item, name)?.read;
      if (read) merged[key] = read(state);
      // Not as captured: the bars start ready to arrange, so an item can be dragged at once.
      else if (item.alt === 'Done' && merged[key] === undefined) merged[key] = true;
    }
    return merged;
  }, [found, stored, switches, menuBar, appearance, look, rightClick]);

  function change(key: number, value: PaneValue, item: PaneItem, name: string) {
    onPaneChange(store, key, value);
    bindingOf(item, name)?.write(
      value,
      { onSwitch, dispatchMenuBar, onAppearance, onLook, onRightClick },
      { switches, menuBar, appearance, look, rightClick },
    );
    if (item.t === 'switch' && idle.includes(generalSwitches[name])) onInert(name);
  }

  const modules = page?.id === 'modules';
  const moreLeft = simple ? toolbar.simple.more : modules ? toolbar.modules.more : toolbar.more;
  const search = modules ? toolbar.modules.search : toolbar.search;
  const editing = found.some(({ item, key }) => item.alt === 'Done' && values[key] === true);
  const bars = page?.items.find((item) => item.t === 'slot' && item.name === 'layout-bars');
  const slots: Record<string, (item: PaneItem) => ReactNode> = {
    'layout-bars': (item) => (
      <LayoutBars model={menuBar} dispatch={dispatchMenuBar} rows={item.rows} locked={!editing} />
    ),
    'thaw-bar': (item) => <BarPreview ids={menuBar.sections.hidden} height={item.h} />,
  };

  const theme = themes[look.theme];
  const marks = schemeMarks(schemeOf(theme));

  return (
    <div
      className={`thaw-window ${marks.className}`}
      data-scheme={marks['data-scheme']}
      data-theme={theme}
      data-sidebar={sidebarShown ? undefined : 'hidden'}
      style={{ zoom: scale, height }}
    >
      {/* Out of reach while it is hidden, so Tab does not land on rows nobody can see. */}
      <div className="thaw-sidebar" inert={!sidebarShown}>
        {!simple &&
          sidebarHeadings.map((heading) => (
            <p key={heading.title} className="thaw-sidebar-heading" style={{ top: heading.top }}>
              {heading.title}
            </p>
          ))}
        {pages?.map((entry, index) => (
          <SidebarRow
            key={entry.id}
            current={index === at}
            onClick={() => setPane(index)}
            className="thaw-sidebar-row pl-9"
            style={{ position: 'absolute', left: 10, top: entry.row, width: 200, height: 28 }}
            icon={<Glyph name={entry.id} left={5} top={1} width={28} height={26} opacity={0.8} />}
          >
            {entry.name}
          </SidebarRow>
        ))}
      </div>
      <div className="thaw-drag" {...dragProps} />

      <TrafficLights
        name="Thaw Settings"
        onClose={onClose}
        onMinimize={onMinimize}
        className="thaw-lights"
        style={{ position: 'absolute', left: 19, top: 19 }}
      />

      <button
        type="button"
        aria-label={sidebarShown ? 'Hide Sidebar' : 'Show Sidebar'}
        onClick={() => setSidebarShown(!sidebarShown)}
        className="thaw-glass thaw-lead"
        style={{ left: 176, width: 36, background: 'var(--circle)' }}
      >
        <Glyph name="tb-sidebar" left={6} top={7} width={24} height={22} />
      </button>
      <div className="thaw-glass thaw-lead" style={{ left: 228, width: 73 }}>
        <button
          type="button"
          aria-label="Back"
          disabled={!canGoBack}
          onClick={() => step(-1)}
          className="thaw-history"
          style={{ left: 0 }}
        >
          <Glyph name="tb-back" left={11} top={7} width={15} height={22} />
        </button>
        <button
          type="button"
          aria-label="Forward"
          disabled={!canGoForward}
          onClick={() => step(1)}
          className="thaw-history"
          style={{ left: 36 }}
        >
          <Glyph name="tb-forward" left={11} top={7} width={15} height={22} />
        </button>
      </div>
      {page && (
        // Keyed by pane so the title fades in again each time it changes. The pane below is
        // keyed by it too, and two children of one parent cannot share a key.
        <ToolbarTitle
          key={`title ${store}`}
          title={page.name}
          subtitle={page.summary}
          className="thaw-fade thaw-lead gap-[3px]"
          // The words start at 313; the room before them keeps a letter's overhang from being cut.
          style={{ left: 303, top: 12, paddingLeft: 10 }}
        />
      )}
      {simple && (
        // The way back to every page, beside More (SettingsView.swift).
        <button
          type="button"
          onClick={() => onSwitch('simple')}
          className="thaw-glass thaw-all-settings"
          style={{ left: toolbar.simple.all, width: toolbar.simple.allWidth }}
        >
          All Settings
        </button>
      )}
      <button
        type="button"
        aria-label="More"
        aria-haspopup="menu"
        aria-expanded={moreOpen}
        onClick={() => setMoreOpen(!moreOpen)}
        className="thaw-glass"
        style={{ left: moreLeft, width: 36 }}
      >
        <Glyph name="tb-more" left={8} top={8} width={20} height={20} opacity={0.85} />
      </button>
      {moreOpen && (
        // The rows and their order are the app's; a row with nothing behind it here says so.
        <Menu
          align="left"
          // Simple Mode's row is ticked when it is on, so the room for a tick is kept.
          inset
          style={{
            left: simple ? 'auto' : moreLeft,
            right: simple ? 8 : 'auto',
            top: 48,
            marginTop: 0,
          }}
          rows={moreRows(switches).map(
            (row) =>
              row && {
                label: row.label,
                checked: row.checked,
                onPick() {
                  if (row.toggles) onSwitch(row.toggles);
                  else onInert(row.label);
                },
              },
          )}
          onClose={closeMore}
        />
      )}
      {modules && (
        // List is the way the page is drawn here; Icons is the app's other one.
        <div className="thaw-glass thaw-views" style={{ left: toolbar.modules.views }}>
          <button type="button" aria-label="List" aria-pressed>
            <Glyph name="tb-list" left={6} top={4} width={20} height={20} />
          </button>
          <button
            type="button"
            aria-label="Icons"
            aria-pressed={false}
            onClick={() => onInert('Icons')}
          >
            <Glyph name="tb-grid" left={6} top={4} width={20} height={20} />
          </button>
        </div>
      )}
      <SearchField
        hidden={simple}
        onClick={() => onInert('Search')}
        icon={<Glyph name="tb-search" left={9} top={10} width={17} height={17} opacity={0.6} />}
        // The capture sets the word half a point above the capsule's middle.
        style={{
          position: 'absolute',
          left: search.left,
          top: 8,
          width: search.width,
          paddingLeft: 32,
          paddingBottom: 1,
        }}
      />

      {page && (
        <Pane
          key={store}
          pane={page}
          values={values}
          onChange={change}
          onInert={onInert}
          onNotice={onNotice}
          onGo={(id) => {
            const to = pages?.findIndex((entry) => entry.id === id) ?? -1;
            if (to >= 0) setPane(to);
          }}
          // Switching Always Hidden off takes the third bar away and moves the rest up.
          shift={
            bars?.rows && !menuBar.alwaysHidden
              ? {
                  after: bars.y + bars.rows[0] + bars.rows[1],
                  gone: bars.rows[2],
                  by: -bars.rows[2],
                }
              : undefined
          }
          slots={slots}
        />
      )}
    </div>
  );
}

/**
 * The Thaw Bar page's preview: the bar as it would hang under the menu bar, holding the
 * hidden items of the menu bar above the window.
 */
function BarPreview({ ids, height }: { ids: string[]; height: number }) {
  return (
    <div className="thaw-preview" style={{ height }}>
      <div className="thaw-preview-bar">
        {ids
          .filter((id) => barItems[id] && barItems[id].kind !== 'marker')
          .map((id) => (
            <span key={id}>
              <BarItemView id={id} />
            </span>
          ))}
      </div>
    </div>
  );
}

interface ToolbarRow {
  label: string;
  checked?: boolean;
  /** The General switch this row flips. */
  toggles?: string;
}

/** The toolbar's More menu; null is a divider. */
const moreRows = (switches: ThawSwitches): (ToolbarRow | null)[] => [
  { label: 'Swap Shown and Hidden Items' },
  { label: 'Zen Mode' },
  null,
  { label: 'Simple Mode', checked: switches.simple, toggles: 'simple' },
];
