'use client';

import {
  ArrowLeftRight,
  ChevronRight,
  CircleX,
  Clock,
  Ellipsis,
  Eye,
  EyeOff,
  Grid3x3,
  List,
  Lock,
  Moon,
  Pin,
  Search,
  Settings,
} from 'lucide-react';
import Image from 'next/image';
import {
  type ComponentProps,
  type Dispatch,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { products } from '@/lib/shared';
import { BarItemView } from './bar-item';
import { barItems, type MenuBarAction, type MenuBarModel, type SectionId } from './menu-bar-model';
import type { IconPaneMemory } from './model';
import { useMenu } from './use-menu';

/**
 * The pane a right-click on Thaw's icon opens in place of its menu (Thaw/MenuBar/IconPane in
 * the app, at 3.1.0-beta.2): the bar's apps by section, then the app's commands. Under the icon
 * it is one sheet of glass; as a sidebar, a column of cards down the screen's trailing edge
 * with the app's bar under them. Its rows and its glass are the ones Punkto's panel is built
 * from (Thaw/UI/MenuBarPanel, which Punkto compiles too), so the glass is drawn by the same
 * classes as Punkto's demo (app/global.css).
 *
 * Left out: dragging and selecting apps, a row's other moves, the line that takes a move
 * back, opening an item from its row, and Profiles. In the app a row moves by a drag, Space
 * or its menu, whose first line is the Hide or Show a row carries here as a button.
 */

/** In points (PanelMetrics, PanelFrame): the sheet, the sidebar, and their place under the bar. */
export const iconPaneSize = { sheet: 300, sidebar: 340, gap: 6, margin: 8 };

export type IconPanePlacement = 'under-icon' | 'sidebar';

/** How the pane came to close: a press elsewhere or on its own icon, Escape, or something done in it. */
export type IconPaneClose = 'press' | 'icon' | 'key' | 'done';

const sectionNames: Record<SectionId, string> = {
  visible: 'Visible',
  hidden: 'Hidden',
  alwaysHidden: 'Always Hidden',
};

// IconPaneSectionApps.emptyList.
const emptyLines: Record<SectionId, string> = {
  visible: 'Drag apps here to show their menu bar items.',
  hidden: 'Drag apps here to hide their menu bar items.',
  alwaysHidden: 'Drag apps here to always hide their menu bar items.',
};

// IconPaneContent.sectionToggleTitle.
const showLines: Partial<Record<SectionId, [show: string, hide: string]>> = {
  hidden: ['Show Hidden Items', 'Hide Hidden Items'],
  alwaysHidden: ['Show Always Hidden Items', 'Hide Always Hidden Items'],
};

const lockReason = 'Thaw’s own icon stays in the menu bar.';

const ease = 'ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none';
const row =
  'mx-1.5 flex w-[calc(100%-0.75rem)] items-center gap-2 rounded-full px-1.5 py-1 text-left hover:bg-(--panel-hover) focus-visible:bg-(--panel-hover)';
// A row without a chip, its text in line with the rest (PanelChipSpace).
const plainRow = `${row} pl-[2.375rem]`;

interface IconPaneProps {
  placement: IconPanePlacement;
  /** Where the sheet's left edge goes under the icon, in pixels from the desktop's. */
  left: number;
  /** The pane's size against its real one, which is the desktop's windows' too. */
  scale: number;
  /** How far down the desktop the pane may reach before it scrolls, in the desktop's pixels. */
  room: number;
  model: MenuBarModel;
  dispatch: Dispatch<MenuBarAction>;
  /** Thaw's icon in the menu bar, which the pane hangs from. */
  icon: () => HTMLElement | null | undefined;
  memory: IconPaneMemory;
  onMemory: (change: Partial<IconPaneMemory>) => void;
  /** Simple Mode leaves the swap bar, the swap and Zen Mode out of the pane (IconPaneSimpleMode). */
  simple: boolean;
  onClose: (how: IconPaneClose) => void;
  onSettings: () => void;
  onWhatsNew: () => void;
  /** Called for a row that has nothing behind it here, with its name. */
  onInert: (name: string) => void;
  /** How far under the top of what holds it a sidebar starts, where no menu bar is over it. */
  top?: number;
  /** Whether it takes the keyboard as it opens, which one that opens with its page does not. */
  takesFocus?: boolean;
}

export function IconPane({
  placement,
  left,
  scale,
  room,
  model,
  dispatch,
  icon,
  memory,
  onMemory,
  simple,
  onClose,
  onSettings,
  onWhatsNew,
  onInert,
  top = 30 + iconPaneSize.gap,
  takesFocus = true,
}: IconPaneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const sidebar = placement === 'sidebar';
  const { pinned, layout } = memory;

  const focuses = useRef(takesFocus);
  useEffect(() => {
    if (focuses.current) rootRef.current?.focus({ preventScroll: true });
  }, []);

  // Unpinned, a press anywhere else closes the pane (IconPane.startWatching).
  const close = useRef(onClose);
  close.current = onClose;
  const anchor = useRef(icon);
  anchor.current = icon;
  useEffect(() => {
    if (pinned) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      close.current(anchor.current()?.contains(target) ? 'icon' : 'press');
    }
    // Deferred so the press that opened the pane does not close it again.
    const timer = setTimeout(() => document.addEventListener('pointerdown', onPointerDown));
    return () => {
      clearTimeout(timer);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [pinned]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return;
    event.stopPropagation();
    if (query) setQuery('');
    else onClose('key');
  }

  // Unpinned, Escape closes the pane from the rest of the page too. The window hears it last,
  // so a menu or a field nearer the key that took it for itself keeps it.
  useEffect(() => {
    if (pinned) return;
    function onEscape(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) close.current('key');
    }
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [pinned]);

  /** What opens something outside the pane closes it first (IconPaneCommand.closesPane). */
  const leaving = (act: () => void) => () => {
    onClose('done');
    act();
  };
  const inert = (label: string) => leaving(() => onInert(label.replace('…', '')));

  // Pinned, the pane stays through a press elsewhere; unpinning closes it (IconPane.pin).
  function pin() {
    onMemory({ pinned: !pinned });
    if (pinned) onClose('done');
  }

  // A section's switch leaves the pane open only while it is pinned.
  function toggleSection(section: SectionId) {
    dispatch({ type: section === 'hidden' ? 'toggle-hidden' : 'toggle-always-hidden' });
    if (!pinned) onClose('done');
  }

  // A row's own move, as Layout's checkbox makes it: Visible to Hidden, the others back.
  function move(id: string, from: SectionId) {
    if (from === 'visible') {
      dispatch({ type: 'move', id, to: 'hidden', index: model.sections.hidden.length });
    } else dispatch({ type: 'move', id, to: 'visible', index: 0 });
  }

  function fold(section: SectionId) {
    const folded = memory.folded.includes(section)
      ? memory.folded.filter((name) => name !== section)
      : [...memory.folded, section];
    onMemory({ folded });
  }

  const sections: SectionId[] = model.alwaysHidden
    ? ['visible', 'hidden', 'alwaysHidden']
    : ['visible', 'hidden'];
  const matches = (id: string) =>
    barItems[id]?.kind !== 'marker' &&
    (barItems[id]?.name ?? '').toLowerCase().includes(query.trim().toLowerCase());
  const appsIn = (section: SectionId) => model.sections[section].filter(matches);
  const shownIn = (section: SectionId) =>
    section === 'hidden' ? model.hiddenShown : model.alwaysHiddenShown;
  const noMatch = query.trim() !== '' && sections.every((section) => appsIn(section).length === 0);
  // While its search has text a sidebar names what it finds in rows, whatever the layout.
  const shownLayout = sidebar && query ? 'list' : layout;

  const layoutToggle = (bar: boolean) => (
    <Tool
      bar={bar}
      onClick={() => onMemory({ layout: layout === 'list' ? 'icons' : 'list' })}
      aria-label={layout === 'list' ? 'Show as Icons' : 'Show as List'}
      title={layout === 'list' ? 'Show as Icons' : 'Show as List'}
    >
      {layout === 'list' ? <Grid3x3 aria-hidden="true" /> : <List aria-hidden="true" />}
    </Tool>
  );
  const pinToggle = (bar: boolean) => (
    <Tool
      bar={bar}
      onClick={pin}
      active={pinned}
      aria-pressed={pinned}
      aria-label="Keep Open"
      title={pinned ? 'Unpin and Close' : 'Keep Open'}
    >
      <Pin aria-hidden="true" fill={pinned ? 'currentColor' : 'none'} />
    </Tool>
  );
  const appsOf = (section: SectionId) => (
    <Apps
      ids={appsIn(section)}
      section={section}
      layout={shownLayout}
      onMove={(id) => move(id, section)}
    />
  );
  const swapBar = !simple && (
    <SwitchRow
      title="Show Swap Bar"
      chip={<ArrowLeftRight />}
      on={memory.swapBar}
      onChange={(on) => {
        onMemory({ swapBar: on });
        onInert('The swap bar');
      }}
    />
  );

  if (sidebar) {
    return (
      <div
        className="absolute z-30"
        style={{
          right: iconPaneSize.margin,
          top,
          width: iconPaneSize.sidebar * scale,
        }}
      >
        <div
          ref={rootRef}
          role="dialog"
          aria-label="Thaw"
          tabIndex={-1}
          onKeyDown={onKeyDown}
          data-placement="sidebar"
          className="icon-pane punkto-column grid gap-2"
          style={{
            width: iconPaneSize.sidebar,
            scale: String(scale),
            transformOrigin: 'top left',
          }}
        >
          {/* The cards scroll over the bar, which stays (PanelColumn). Their shadows need the room. */}
          <div
            className="-m-1 grid gap-2 overflow-y-auto p-1"
            style={{ maxHeight: room / scale - 48 }}
          >
            <div className="punkto-card flex h-10 items-center gap-2 px-3 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-(--panel-accent)">
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-(--panel-fill) [&_svg]:size-3"
              >
                <Search />
              </span>
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search Items…"
                aria-label="Search Items"
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-(--panel-dim)"
              />
              {query && (
                <Tool onClick={() => setQuery('')} aria-label="Clear Search" title="Clear Search">
                  <CircleX aria-hidden="true" />
                </Tool>
              )}
            </div>
            {noMatch ? (
              <p className="punkto-card px-4 py-3 text-(--panel-dim)">No apps match</p>
            ) : (
              sections.map((section) => {
                const lines = showLines[section];
                return (
                  <SectionCard
                    key={section}
                    section={section}
                    count={appsIn(section).length}
                    folded={memory.folded.includes(section)}
                    onFold={() => fold(section)}
                    trailing={
                      lines && (
                        <Switch
                          small
                          label={lines[0]}
                          on={shownIn(section)}
                          onChange={() => toggleSection(section)}
                        />
                      )
                    }
                  >
                    {/* A card leaves an empty section out: it is its header alone. */}
                    {appsIn(section).length > 0 && <div className="pb-1">{appsOf(section)}</div>}
                  </SectionCard>
                );
              })
            )}
            {!simple && (
              <div className="punkto-card py-2">
                <SwitchRow
                  title="Swap Shown and Hidden Items"
                  chip={<ArrowLeftRight />}
                  on={memory.swapped}
                  onChange={(on) => {
                    onMemory({ swapped: on });
                    onInert('Swapping shown and hidden items');
                  }}
                />
                <SwitchRow
                  title="Zen Mode"
                  chip={<Moon />}
                  on={memory.zenMode}
                  onChange={(on) => {
                    onMemory({ zenMode: on });
                    onInert('Zen Mode');
                  }}
                />
              </div>
            )}
          </div>
          {/* The bar under the cards (IconPaneBar): Thaw's icon and name, then the list switch,
              Settings, More and the pin. Its menu is beside it and not inside: glass inside
              glass has nothing behind it to blur. */}
          <div className="relative">
            <div className="punkto-card flex h-10 items-center gap-0.5 pr-1.5 pl-3">
              <Image src={products.thaw.icon} alt="" width={40} className="size-5 shrink-0" />
              <span className="ml-2 min-w-0 flex-1 truncate font-medium">Thaw</span>
              {layoutToggle(true)}
              <Tool bar aria-label="Settings" title="Settings ⌘," onClick={leaving(onSettings)}>
                <Settings aria-hidden="true" />
              </Tool>
              <Tool
                bar
                aria-label="More"
                title="More"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((was) => !was)}
              >
                <Ellipsis aria-hidden="true" />
              </Tool>
              {pinToggle(true)}
            </div>
            {moreOpen && (
              <MoreMenu
                // What the sidebar leaves out of its bar, in the sheet's order (IconPaneMoreMenu).
                groups={[
                  [
                    { label: 'What’s New…', onPick: leaving(onWhatsNew) },
                    { label: 'Check for Updates…', onPick: inert('Check for Updates…') },
                    { label: 'Support Thaw…', onPick: inert('Support Thaw…') },
                  ],
                  [{ label: 'Quit Thaw', onPick: inert('Quit Thaw') }],
                ]}
                onClose={() => setMoreOpen(false)}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="absolute z-30"
      style={{ left, top: 30 + iconPaneSize.gap, width: iconPaneSize.sheet * scale }}
    >
      <div
        ref={rootRef}
        role="dialog"
        aria-label="Thaw"
        tabIndex={-1}
        onKeyDown={onKeyDown}
        data-placement="under-icon"
        className="icon-pane icon-pane-sheet punkto-panel overflow-y-auto py-2"
        style={{
          width: iconPaneSize.sheet,
          maxHeight: room / scale,
          scale: String(scale),
          transformOrigin: 'top left',
        }}
      >
        {sections.map((section, index) => (
          <section key={section} aria-label={sectionNames[section]} className="pb-1">
            <div className="flex items-center justify-between pr-3">
              <h3 className="px-3 pt-1 pb-0.5 text-[13px] font-semibold text-(--panel-dim)">
                {sectionNames[section]}
              </h3>
              {index === 0 && (
                <span className="flex">
                  {layoutToggle(false)}
                  {pinToggle(false)}
                </span>
              )}
            </div>
            {appsIn(section).length > 0 ? (
              appsOf(section)
            ) : (
              <p className="px-3 py-1 text-(--panel-dim)">{emptyLines[section]}</p>
            )}
          </section>
        ))}
        <Divider />
        {sections.map((section) => {
          const lines = showLines[section];
          if (!lines) return null;
          const shown = shownIn(section);
          return (
            <button
              key={section}
              type="button"
              onClick={() => toggleSection(section)}
              className={row}
            >
              <Chip>{shown ? <EyeOff /> : <Eye />}</Chip>
              {lines[shown ? 1 : 0]}
            </button>
          );
        })}
        <Divider />
        <button type="button" onClick={inert('Search Items…')} className={row}>
          <Chip>
            <Search />
          </Chip>
          Search Items…
        </button>
        {swapBar}
        <Divider />
        <button type="button" onClick={leaving(onWhatsNew)} className={plainRow}>
          What’s New…
        </button>
        <button type="button" onClick={leaving(onSettings)} className={plainRow}>
          <span className="flex-1">Settings…</span>
          <Keys>⌘,</Keys>
        </button>
        <button type="button" onClick={inert('Check for Updates…')} className={plainRow}>
          Check for Updates…
        </button>
        <button type="button" onClick={inert('Support Thaw…')} className={plainRow}>
          Support Thaw…
        </button>
        <Divider />
        <button type="button" onClick={inert('Quit Thaw')} className={plainRow}>
          <span className="flex-1">Quit Thaw</span>
          <Keys>⌘Q</Keys>
        </button>
      </div>
    </div>
  );
}

/** A section's apps as rows, or as icons that say their name under the pointer. */
function Apps({
  ids,
  section,
  layout,
  onMove,
}: {
  ids: string[];
  section: SectionId;
  layout: 'list' | 'icons';
  onMove: (id: string) => void;
}) {
  // IconPaneAppList.mainTitle: Hide from Visible, Show from the others.
  const action = section === 'visible' ? 'Hide' : 'Show';
  if (layout === 'icons') {
    return (
      <ul className="flex flex-wrap gap-0.5 px-3 py-0.5">
        {ids.map((id) => {
          const name = barItems[id]?.name ?? id;
          return (
            <li key={id}>
              {barItems[id]?.kind === 'thaw' ? (
                <span
                  role="img"
                  aria-label={`${name}. ${lockReason}`}
                  title={lockReason}
                  className="relative grid size-8 place-items-center"
                >
                  <Picture id={id} />
                  <Lock aria-hidden="true" className="absolute right-0.5 bottom-0.5 size-2" />
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onMove(id)}
                  aria-label={`${action} ${name}`}
                  title={name}
                  className="grid size-8 place-items-center rounded-lg hover:bg-(--panel-hover)"
                >
                  <Picture id={id} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    );
  }
  return (
    <ul className="px-1.5">
      {ids.map((id) => {
        const name = barItems[id]?.name ?? id;
        const locked = barItems[id]?.kind === 'thaw';
        return (
          <li
            key={id}
            title={locked ? lockReason : undefined}
            className="group flex h-7 items-center gap-2 rounded-full px-1.5 hover:bg-(--panel-hover)"
          >
            <Picture id={id} />
            <span className="min-w-0 flex-1 truncate">{name}</span>
            {locked ? (
              <span role="img" aria-label={lockReason} className="grid size-5 place-items-center">
                <Lock aria-hidden="true" className="size-3 text-(--panel-dim)" />
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onMove(id)}
                aria-label={`${action} ${name}`}
                className="rounded-full bg-(--panel-fill) px-2 text-[12px] leading-5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
              >
                {action}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * An item's own picture, as the bar shows it, in the column a row's chip takes. The clock's
 * picture is the time written out, too wide for the column, so it is a clock's face here.
 */
function Picture({ id }: { id: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-6 shrink-0 place-items-center [&_img]:invert dark:[&_img]:invert-0"
    >
      {barItems[id]?.kind === 'clock' ? (
        <Clock className="size-4" strokeWidth={1.5} />
      ) : (
        <BarItemView id={id} />
      )}
    </span>
  );
}

/**
 * A section as a sidebar's card (PanelCard, PanelCardHeader): its symbol, its name and how
 * many apps it lists, the switch that shows its items, and a chevron that turns as the card
 * folds. A click on the name or the chevron folds it.
 */
function SectionCard({
  section,
  count,
  folded,
  onFold,
  trailing,
  children,
}: {
  section: SectionId;
  count: number;
  folded: boolean;
  onFold: () => void;
  trailing?: ReactNode;
  children: ReactNode;
}) {
  const rowsId = useId();
  const title = sectionNames[section];
  return (
    <section aria-label={title} className="punkto-card py-2">
      <div className="mx-1.5 flex items-center rounded-full px-1.5 py-1 hover:bg-(--panel-hover) has-[h3_button:focus-visible]:bg-(--panel-hover)">
        <h3 className="min-w-0 flex-1">
          <button
            type="button"
            aria-expanded={!folded}
            aria-controls={rowsId}
            onClick={onFold}
            className="flex w-full items-center gap-2 rounded-full text-left"
          >
            <span
              aria-hidden="true"
              className="grid size-6 place-items-center text-(--panel-dim) [&_svg]:size-3.5"
            >
              {section === 'visible' ? (
                <Eye />
              ) : section === 'hidden' ? (
                <EyeOff />
              ) : (
                // eye.slash.circle, which the icon set here has no glyph for.
                <span className="grid size-[18px] place-items-center rounded-full border border-current [&_svg]:size-2.5">
                  <EyeOff />
                </span>
              )}
            </span>
            <span className="font-semibold">{title}</span>
            <span aria-hidden="true" className="text-[11px] text-(--panel-dim) tabular-nums">
              {count}
            </span>
            <span className="sr-only">{count} apps</span>
          </button>
        </h3>
        {trailing}
        {/* The header already says whether the card is open (PanelCardHeader). */}
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={onFold}
          className="grid h-6 place-items-center pl-2"
        >
          <ChevronRight
            className={`size-3 text-(--panel-dim) transition-transform duration-300 ${ease} ${folded ? '' : 'rotate-90'}`}
            strokeWidth={2.5}
          />
        </button>
      </div>
      {/* Covered from the bottom up, at the pace of the card's edge (PanelFoldCover). */}
      <div
        id={rowsId}
        inert={folded}
        className={`grid transition-[grid-template-rows] duration-300 ${ease} ${
          folded ? 'grid-rows-[0fr]' : 'grid-rows-[1fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </section>
  );
}

interface MoreRow {
  label: string;
  onPick: () => void;
}

/** The sidebar's More menu, under its bar. */
function MoreMenu({ groups, onClose }: { groups: MoreRow[][]; onClose: () => void }) {
  const { menuRef, onKeyDown } = useMenu(onClose);
  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="More"
      onKeyDown={onKeyDown}
      className="punkto-menu absolute top-[calc(100%+4px)] right-1.5 z-10 grid min-w-44 p-1"
    >
      {groups.map((group, index) => (
        <div
          key={group[0].label}
          className={index > 0 ? 'mt-1 grid border-t border-(--panel-rule) pt-1' : 'grid'}
        >
          {group.map((entry) => (
            <button
              key={entry.label}
              type="button"
              role="menuitem"
              onClick={entry.onPick}
              className="rounded-md px-2 py-0.5 text-left hover:bg-(--panel-accent) hover:text-white focus-visible:bg-(--panel-accent) focus-visible:text-white"
            >
              {entry.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A small tool of the pane: beside a header, or round in the sidebar's bar (PanelToolChrome). */
function Tool({
  bar = false,
  active = false,
  children,
  ...button
}: { bar?: boolean; active?: boolean } & Omit<ComponentProps<'button'>, 'className' | 'type'>) {
  return (
    <button
      type="button"
      {...button}
      className={`grid shrink-0 place-items-center [&_svg]:size-3.5 ${
        bar ? 'size-7 rounded-full hover:bg-(--panel-hover)' : 'size-6 rounded-md'
      } ${active ? 'text-(--panel-accent)' : 'text-(--panel-dim) hover:text-current'}`}
    >
      {children}
    </button>
  );
}

/** The round chip a row starts with (PanelIcon): the accent while its setting is on. */
function Chip({ active = false, children }: { active?: boolean; children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-6 shrink-0 place-items-center rounded-full [&_svg]:size-3 ${
        active ? 'bg-(--panel-accent) text-white' : 'bg-(--panel-fill)'
      }`}
    >
      {children}
    </span>
  );
}

/** A setting on one line: its chip, its name and its switch (PanelSwitchRow). */
function SwitchRow({
  title,
  chip,
  on,
  onChange,
}: {
  title: string;
  chip: ReactNode;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="mx-1.5 flex min-h-8 items-center gap-2 px-1.5 py-0.5">
      <Chip active={on}>{chip}</Chip>
      <span className="min-w-0 flex-1">{title}</span>
      <Switch label={title} on={on} onChange={onChange} />
    </div>
  );
}

function Switch({
  label,
  on,
  onChange,
  small = false,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      title={small ? label : undefined}
      onClick={() => onChange(!on)}
      className={`relative shrink-0 rounded-full transition-colors duration-200 ${
        small ? 'h-[18px] w-8' : 'h-[22px] w-10'
      } ${on ? 'bg-(--panel-accent)' : 'bg-(--panel-fill)'}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 rounded-full bg-white shadow transition-transform duration-200 ${ease} ${
          small ? 'h-[14px] w-[18px]' : 'h-[18px] w-[22px]'
        } ${on ? (small ? 'translate-x-[10px]' : 'translate-x-[14px]') : ''}`}
      />
    </button>
  );
}

/** A row's shortcut, at its end. */
function Keys({ children }: { children: string }) {
  return <span className="pr-1.5 text-(--panel-dim)">{children}</span>;
}

function Divider() {
  return <hr className="mx-3 my-1.5 border-(--panel-rule)" />;
}
