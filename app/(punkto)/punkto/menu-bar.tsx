'use client';

import {
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleArrowDown,
  CircleCheck,
  CircleDashed,
  Clock,
  Ellipsis,
  Eye,
  EyeOff,
  Grid3x3,
  Hand,
  Link,
  List,
  ListOrdered,
  PanelRight,
  PanelTop,
  PersonStanding,
  Pin,
  Power,
  Settings,
  Timer,
  ToggleLeft,
  X,
} from 'lucide-react';
import Image from 'next/image';
import {
  type ComponentProps,
  type DragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import floeIcon from '@/assets/floe-icon.png';
import thawIcon from '@/assets/thaw-icon.png';
import { DockShelf } from '@/components/desktop/dock';
import { IntentLink as NextLink } from '@/components/intent-link';
import { ThawMark } from '@/components/thaw-mark';

/**
 * Punkto in a menu bar of its own: a click on its icon hides or shows the Hidden list, or opens the
 * Punkto Bar when that is on, and a right click opens its panel. The panel is rebuilt from
 * PunktoPanel.swift and PunktoPanelSettings.swift as of Punkto 0.2.0: the lists, then Settings,
 * Privacy, and Links and Shortcuts, each a page in place of the lists. As a sidebar
 * (PunktoPanelColumn.swift) the lists are cards that fold, over a bar with Settings, More and the
 * pin. Lucide stands in for its SF Symbols.
 */

type ItemId = 'thaw' | 'floe' | 'droppy' | 'wifi' | 'control-center' | 'clock';
type Item = { id: ItemId; name: string; file?: string; w?: number; h?: number };

// The bar, left to right, without Punkto. Thaw is its cube, since its real item is a dot like
// Punkto's; the rest are the home page's white glyphs (public/desktop), inverted on light.
const items: Item[] = [
  { id: 'thaw', name: 'Thaw' },
  { id: 'floe', name: 'Floe', file: 'thaw/items/floe', w: 16, h: 16 },
  { id: 'droppy', name: 'Droppy', file: 'thaw/items/droppy', w: 15, h: 18 },
  { id: 'wifi', name: 'WiFi', file: 'system/wifi', w: 16.5, h: 12 },
  { id: 'control-center', name: 'Control Center', file: 'system/control-center', w: 13.5, h: 13.5 },
  { id: 'clock', name: 'Clock' },
];
// The bar's order at the start, Punkto's own item among the rest. A drag in the panel changes it.
type Slot = ItemId | 'punkto';
const startOrder: Slot[] = ['thaw', 'floe', 'droppy', 'punkto', 'wifi', 'control-center', 'clock'];
const itemOf = Object.fromEntries(items.map((item) => [item.id, item])) as Record<ItemId, Item>;

// macOS's own items (PunktoInventory's system rows), and the two macOS keeps on the bar whatever
// hides them.
const systemItems: ReadonlySet<ItemId> = new Set<ItemId>(['wifi', 'control-center', 'clock']);
const keptByMacOS: ReadonlySet<ItemId> = new Set<ItemId>(['control-center', 'clock']);

/**
 * The bar with an app put in a list, before one of its rows or at its end. The hidden apps are
 * to the left of Punkto's item and the rest to its right, each side in its list's order, so the
 * item itself never moves.
 */
function arranged(
  order: Slot[],
  hidden: ReadonlySet<ItemId>,
  id: ItemId,
  hiding: boolean,
  before?: ItemId,
): Slot[] {
  const rest = order.filter((slot): slot is ItemId => slot !== 'punkto' && slot !== id);
  const hiddenList = rest.filter((slot) => hidden.has(slot));
  const visibleList = rest.filter((slot) => !hidden.has(slot));
  const list = hiding ? hiddenList : visibleList;
  const at = before ? list.indexOf(before) : -1;
  list.splice(at < 0 ? list.length : at, 0, id);
  return [...hiddenList, 'punkto', ...visibleList];
}

// The badge an app has on its Dock icon. Punkto shows it for the apps in its Hidden list
// (PunktoModel.badgedApps), so one of the three hidden at the start has one.
const dockBadges: Partial<Record<ItemId, string>> = { droppy: '2' };
const dockApps = ['thaw', 'floe', 'droppy'] as const;

// The choices the panel offers, in its order (PunktoPanel.iconPicker), where a line sets None apart.
const iconStyles = ['Dot', 'Puck', 'Ellipsis', 'Eye', 'Chevron', 'Image'] as const;
type IconStyle = (typeof iconStyles)[number] | 'None';

// The image each style gives the menu bar, in points. BadgeDot sizes its dot from the shorter side.
const iconBox: Record<Exclude<IconStyle, 'None'>, [width: number, height: number]> = {
  Dot: [17, 17],
  Puck: [17, 17],
  Ellipsis: [17, 17],
  Eye: [16, 12],
  Chevron: [9, 13],
  Image: [16, 16],
};

// PanelPlacement, as the Panel row names its two.
const placements = ['Under Icon', 'Sidebar'] as const;
type Placement = (typeof placements)[number];

// The sidebar's cards that fold (PunktoPanelCard).
type Card = 'Visible' | 'Hidden';

// A drag of an app in the panel (PanelAppRow, PanelDropTarget): what is dragged, where it would
// land, and what the rows and lists under it do.
type Drag = {
  dragged: ItemId | null;
  target: { list: Card; before?: ItemId } | null;
  takes: (list: Card) => boolean;
  start: (id: ItemId) => void;
  end: () => void;
  over: (list: Card, before?: ItemId) => void;
  drop: (list: Card, before?: ItemId) => void;
};

// The pages under the lists, in their order (PunktoPanelPage).
const pages = [
  { title: 'Settings', icon: <Settings /> },
  { title: 'Privacy', icon: <Hand /> },
  { title: 'Links and Shortcuts', icon: <Link /> },
] as const;
type Page = (typeof pages)[number]['title'];

// Where the app's note and its Privacy page send people: getthaw.app/trust#punkto, which is this page.
const trustPage = '/trust/punkto';

// PunktoRequest, in its order.
const requests = ['toggle', 'show', 'hide', 'bar', 'panel'] as const;

const glyph = 'max-w-none shrink-0 invert dark:invert-0';
const ease = 'ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none';
const pageRow =
  'mx-1.5 flex w-[calc(100%-0.75rem)] items-center gap-2 rounded-full px-1.5 py-1 text-left outline-none hover:bg-(--panel-hover) focus-visible:bg-(--panel-hover)';
const actionRow =
  'mx-1.5 block w-[calc(100%-0.75rem)] rounded-full py-1 pl-[2.375rem] text-left outline-none hover:bg-(--panel-hover) focus-visible:bg-(--panel-hover)';

// Escape is the demo's only while the keyboard is in it: the panel is open from the start on
// Punkto's page, and a key pressed elsewhere on the page is not for it.
const holdsKeyboard = (demo: HTMLElement | null) => demo?.contains(document.activeElement) ?? false;

export function PunktoMenuBar({ version, desk = false }: { version: string; desk?: boolean }) {
  const [hidden, setHidden] = useState<Set<ItemId>>(
    () => new Set<ItemId>(['thaw', 'floe', 'droppy']),
  );
  const [hiding, setHiding] = useState(true);
  const [panelOpen, setPanelOpen] = useState(desk);
  const [page, setPage] = useState<Page | null>(null);
  const [layout, setLayout] = useState<'list' | 'icons'>('list');
  const [method, setMethod] = useState<'Full' | 'Native'>('Native');
  const [login, setLogin] = useState(false);
  const [updates, setUpdates] = useState(true);
  const [rehide, setRehide] = useState(0);
  const [showsBar, setShowsBar] = useState(false);
  const [barOpen, setBarOpen] = useState(false);
  const [barLeft, setBarLeft] = useState(0);
  const [icon, setIcon] = useState<IconStyle>('Dot');
  const [picture, setPicture] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [placement, setPlacement] = useState<Placement>(desk ? 'Sidebar' : 'Under Icon');
  const [pinned, setPinned] = useState(desk);
  const [folded, setFolded] = useState<Set<Card>>(() => new Set());
  const [trustSeen, setTrustSeen] = useState(false);
  const [indicator, setIndicator] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [order, setOrder] = useState<Slot[]>(startOrder);
  const [dragged, setDragged] = useState<ItemId | null>(null);
  const [target, setTarget] = useState<Drag['target']>(null);
  const rootRef = useRef<HTMLElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const dotRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // The page last opened, so going back puts focus on the row that opened it.
  const leftPage = useRef<Page | null>(null);
  // Whether the panel was open the last time it was looked at: one that is there from the start
  // leaves the keyboard where it is.
  const wasOpen = useRef(panelOpen);
  const panelId = useId();

  // Hide Again After.
  useEffect(() => {
    if (hiding || rehide === 0) return;
    const timer = setTimeout(() => setHiding(true), rehide * 1000);
    return () => clearTimeout(timer);
  }, [hiding, rehide]);

  useEffect(() => {
    if (!picture) return;
    return () => URL.revokeObjectURL(picture);
  }, [picture]);

  // The panel opens on the lists every time, and Escape goes back from a page before it closes.
  useEffect(() => {
    const opened = panelOpen && !wasOpen.current;
    wasOpen.current = panelOpen;
    if (!panelOpen) {
      setNote(null);
      setPage(null);
      setMoreOpen(false);
      leftPage.current = null;
      return;
    }
    if (opened) panelRef.current?.focus();
  }, [panelOpen]);

  // A click elsewhere closes the panel, unless it is pinned (PunktoPanelProcess.watch).
  useEffect(() => {
    if (!panelOpen || pinned) return;
    function onPointer(event: PointerEvent) {
      const target = event.target as Node;
      // The caption's button toggles the panel itself.
      const inside = [panelRef, dotRef, captionRef].some((ref) => ref.current?.contains(target));
      if (!inside) setPanelOpen(false);
    }
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [panelOpen, pinned]);

  useEffect(() => {
    if (!panelOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !holdsKeyboard(rootRef.current)) return;
      if (moreOpen) {
        setMoreOpen(false);
        moreRef.current?.focus();
        return;
      }
      if (page) {
        setPage(null);
        return;
      }
      setPanelOpen(false);
      dotRef.current?.focus();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [panelOpen, page, moreOpen]);

  // A page takes focus on its title; back on the lists, the row that opened it does, or the
  // sidebar's More for a page its menu opened.
  useEffect(() => {
    if (!panelOpen) return;
    if (page) {
      leftPage.current = page;
      backRef.current?.focus();
    } else if (leftPage.current) {
      const row = panelRef.current?.querySelector<HTMLElement>(`[data-page="${leftPage.current}"]`);
      (row ?? moreRef.current)?.focus();
    }
    setNote(null);
  }, [page, panelOpen]);

  // The sidebar's More menu takes focus on its first line, and a click elsewhere closes it.
  useEffect(() => {
    if (!moreOpen) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    function onPointer(event: PointerEvent) {
      const target = event.target as Node;
      const inside = [menuRef, moreRef].some((ref) => ref.current?.contains(target));
      if (!inside) setMoreOpen(false);
    }
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [moreOpen]);

  // The panel moves to its new place at once (PunktoPanelProcess.placementMayHaveChanged), and
  // the choice that moved it keeps the keyboard.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the placement changes
  useEffect(() => {
    setMoreOpen(false);
    panelRef.current
      ?.querySelector<HTMLElement>('[aria-label="Panel"] [aria-checked="true"]')
      ?.focus();
  }, [placement]);

  // The Punkto Bar closes on Escape or a click elsewhere, as an open menu does.
  useEffect(() => {
    if (!barOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !holdsKeyboard(rootRef.current)) return;
      setBarOpen(false);
      dotRef.current?.focus();
    }
    function onPointer(event: PointerEvent) {
      const target = event.target as Node;
      const inside = [barRef, dotRef].some((ref) => ref.current?.contains(target));
      if (!inside) setBarOpen(false);
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [barOpen]);

  // Centred under the dot where it fits, and kept inside the demo where it doesn't, as on a phone
  // with many apps hidden. Measured before paint, so it never shows in the wrong place.
  useLayoutEffect(() => {
    const bar = barRef.current;
    const dot = dotRef.current;
    const frame = bar?.offsetParent as HTMLElement | null;
    if (!barOpen || !bar || !dot || !frame) return;
    // The rendered width, not offsetWidth, which rounds and can leave the bar a fraction over.
    const half = bar.getBoundingClientRect().width / 2;
    const centre = dot.offsetLeft + dot.offsetWidth / 2;
    setBarLeft(Math.min(Math.max(centre, half), frame.clientWidth - half));
  });

  // With nothing hidden, or the setting off, there is no bar to show.
  useEffect(() => {
    if (!showsBar || !hiding || hidden.size === 0) setBarOpen(false);
  }, [showsBar, hiding, hidden]);

  // PunktoModel.lockReason: Native hiding leaves macOS's own items alone, and Full can't hide
  // the ones macOS keeps on the bar.
  function lockReason(id: ItemId) {
    if (!systemItems.has(id)) return undefined;
    if (method === 'Native') return 'Native hiding can’t hide macOS’s own items.';
    return keptByMacOS.has(id) ? 'macOS keeps this item shown, so it can’t be hidden.' : undefined;
  }

  // PunktoModel.move: the app goes in that list, before the row it was dropped on or at the end.
  function place(id: ItemId, hiding: boolean, before?: ItemId) {
    if (id === before || (hiding && lockReason(id))) return;
    const nextHidden = new Set(hidden);
    if (hiding) nextHidden.add(id);
    else nextHidden.delete(id);
    setOrder(arranged(order, nextHidden, id, hiding, before));
    setHidden(nextHidden);
  }

  // A row's Hide or Show: the app crosses Punkto's item, to the nearest place on its other side.
  function move(id: ItemId) {
    const hiding = !hidden.has(id);
    const first = order.find((slot) => slot !== 'punkto' && !hidden.has(slot));
    place(id, hiding, hiding || first === 'punkto' ? undefined : first);
  }

  // Native hides apps alone, so macOS's own items come back when it is chosen.
  function chooseMethod(next: 'Full' | 'Native') {
    setMethod(next);
    if (next !== 'Native') return;
    let nextOrder = order;
    const nextHidden = new Set(hidden);
    for (const id of hidden) {
      if (!systemItems.has(id)) continue;
      nextHidden.delete(id);
      nextOrder = arranged(nextOrder, nextHidden, id, false);
    }
    setOrder(nextOrder);
    setHidden(nextHidden);
  }

  const drag: Drag = {
    dragged,
    target,
    takes: (list) => dragged !== null && !(list === 'Hidden' && lockReason(dragged)),
    start: setDragged,
    end: () => {
      setDragged(null);
      setTarget(null);
    },
    over: (list, before) =>
      setTarget((was) => (was?.list === list && was.before === before ? was : { list, before })),
    drop: (list, before) => {
      if (dragged) place(dragged, list === 'Hidden', before);
      setDragged(null);
      setTarget(null);
    },
  };

  const ordered = order.filter((slot): slot is ItemId => slot !== 'punkto').map((id) => itemOf[id]);

  const onBar = (id: ItemId) => !(hiding && hidden.has(id));
  const hidingSomething = hiding && hidden.size > 0;
  const hiddenItems = ordered.filter((item) => hidden.has(item.id));
  const badgeOf = (id: ItemId) => (hidden.has(id) ? dockBadges[id] : undefined);
  const hasBadge = hiddenItems.some((item) => dockBadges[item.id]);
  const sidebar = placement === 'Sidebar';

  // PanelPinToggle: unpinning closes the panel (PunktoPanelProcess.pinChanged).
  function pin() {
    if (pinned) {
      setPanelOpen(false);
      dotRef.current?.focus();
    }
    setPinned((was) => !was);
  }

  function fold(card: Card) {
    setFolded((was) => {
      const next = new Set(was);
      if (!next.delete(card)) next.add(card);
      return next;
    });
  }

  // Opening the note or closing it takes it away for good (PunktoTrustNote).
  function closeTrustNote() {
    setTrustSeen(true);
    panelRef.current?.focus();
  }

  function about() {
    setNote(`Punkto ${version}. Hides the menu bar apps you choose. From the makers of Thaw.`);
  }

  function moreKeys(event: ReactKeyboardEvent<HTMLDivElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const lines = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const at = lines.indexOf(document.activeElement as HTMLElement);
    lines[(at + step + lines.length) % lines.length]?.focus();
  }

  // StatusItemController: with the Punkto Bar on, a click while apps are hidden lists them in the
  // bar instead of putting them back on the menu bar.
  function click() {
    if (showsBar && hidingSomething) {
      // One open at a time, as with a right click.
      setPanelOpen(false);
      setBarOpen((was) => !was);
      return;
    }
    setHiding((was) => !was);
  }

  const punkto = (
    <button
      key="punkto"
      ref={dotRef}
      type="button"
      aria-pressed={hidingSomething}
      aria-label={
        showsBar
          ? 'Punkto: list the hidden apps in a bar'
          : 'Punkto: hide the apps in its Hidden list'
      }
      aria-expanded={panelOpen || barOpen}
      aria-controls={panelOpen ? panelId : undefined}
      onClick={click}
      onContextMenu={(event) => {
        event.preventDefault();
        setBarOpen(false);
        setPanelOpen((was) => !was);
      }}
      className={`grid h-7 shrink-0 place-items-center overflow-hidden rounded-md transition-[width,opacity] duration-300 [--under:var(--punkto-bar)] ${ease} hover:bg-(--punkto-rule) hover:[--under:var(--punkto-rule)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--punkto-strong) ${
        icon === 'None' ? 'pointer-events-none w-0 opacity-0' : 'w-7 opacity-100'
      } ${panelOpen || barOpen ? 'bg-(--punkto-rule) [--under:var(--punkto-rule)]' : ''}`}
      tabIndex={icon === 'None' ? -1 : 0}
    >
      <PunktoIcon style={icon} picture={picture} filled={hidingSomething} badged={hasBadge} />
    </button>
  );

  const layoutToggle = (bar: boolean) => (
    <Tool
      bar={bar}
      onClick={() => setLayout((was) => (was === 'list' ? 'icons' : 'list'))}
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

  const visibleItems = ordered.filter((item) => !hidden.has(item.id));
  const appsOf = (list: Item[], action: 'Hide' | 'Show') => (
    <AppList
      items={list}
      action={action}
      layout={layout}
      onMove={move}
      badgeOf={badgeOf}
      lockReason={lockReason}
      drag={drag}
    />
  );

  const lists = (
    <>
      <PanelList
        title="Visible"
        drag={drag}
        toggle={
          <span className="flex">
            {layoutToggle(false)}
            {pinToggle(false)}
          </span>
        }
      >
        {appsOf(visibleItems, 'Hide')}
      </PanelList>
      <PanelList title="Hidden" drag={drag}>
        {appsOf(hiddenItems, 'Show')}
      </PanelList>
    </>
  );

  const trustNote = !trustSeen && <TrustNote onSeen={closeTrustNote} />;

  const settings = (
    <>
      <div className="px-3 py-1">
        <Row chip={<EyeOff />} title="Hiding">
          <Pills
            label="Hiding"
            options={['Full', 'Native'] as const}
            value={method}
            onChange={chooseMethod}
          />
        </Row>
        <Caption>
          {method === 'Native'
            ? 'Uses System Settings’ switches. Live Activities stay, but a few apps, such as Zoom, can’t be hidden.'
            : 'Hides any app. Live Activities and the camera indicator leave the bar while apps are hidden.'}
        </Caption>
      </div>
      <div className="px-3">
        {/* With Full it stays only while it is on, so it can be turned off. The demo's Mac is on
            macOS 27.3, where the indicator exists and Full can still be chosen. */}
        {(method === 'Native' || indicator) && (
          <Row
            chip={<PersonStanding />}
            active={indicator}
            title="Hide the Protection Override Indicator"
            subtitle="Turns off its Live Activity for every app, so Punkto can hide it. Other Live Activities stay. Turning this off puts your settings back."
          >
            <Switch
              label="Hide the Protection Override Indicator"
              on={indicator}
              onChange={setIndicator}
            />
          </Row>
        )}
        <Row chip={<Timer />} active={rehide > 0} title="Hide Again After">
          <Pills
            label="Hide Again After"
            options={[0, 5, 10] as const}
            format={(seconds) => (seconds === 0 ? 'Off' : `${seconds} s`)}
            value={rehide}
            onChange={setRehide}
          />
        </Row>
        <Row
          chip={<PanelTop />}
          active={showsBar}
          title="Punkto Bar"
          subtitle="Shows your hidden apps in a bar below the menu bar."
        >
          <Switch label="Punkto Bar" on={showsBar} onChange={setShowsBar} />
        </Row>
        <Row chip={<CircleDashed />} title="Menu Bar Icon">
          <span className="relative">
            <select
              aria-label="Menu Bar Icon"
              value={icon}
              onChange={(event) => setIcon(event.target.value as IconStyle)}
              className="h-6 appearance-none rounded-full bg-(--panel-fill) py-0 pr-6 pl-2.5 text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-(--panel-accent)"
            >
              {iconStyles.map((style) => (
                <option key={style}>{style}</option>
              ))}
              <hr />
              <option>None</option>
            </select>
            <ChevronsUpDown
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-1.5 size-3 -translate-y-1/2"
            />
          </span>
        </Row>
        {icon === 'None' && (
          <Caption>Open Punkto again from Finder or Spotlight to see this panel.</Caption>
        )}
      </div>
      {icon === 'Image' && (
        <>
          <Action onClick={() => fileRef.current?.click()}>Choose Another Image…</Action>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) setPicture(URL.createObjectURL(file));
              event.target.value = '';
            }}
          />
        </>
      )}
      <div className="px-3">
        <Row chip={<PanelRight />} title="Panel">
          <Pills label="Panel" options={placements} value={placement} onChange={setPlacement} />
        </Row>
        <Row chip={<Power />} active={login} title="Launch at Login">
          <Switch label="Launch at Login" on={login} onChange={setLogin} />
        </Row>
        <Row chip={<CircleArrowDown />} active={updates} title="Automatic Updates">
          <Switch label="Automatic Updates" on={updates} onChange={setUpdates} />
        </Row>
      </div>
      <Action
        onClick={() =>
          setNote(`You’re up to date. Punkto ${version} is the newest version available.`)
        }
      >
        Check for Updates…
      </Action>
    </>
  );

  // Each line holds for the app as it is: the update check is its only network use.
  const privacy = (
    <>
      <div className="px-3">
        <AccessRow chip={<PersonStanding />} title="Accessibility" />
        <AccessRow chip={<ListOrdered />} title="Menu Bar Layout Table" />
        {method === 'Native' && (
          <AccessRow chip={<ToggleLeft />} title="Control Center’s App List" />
        )}
      </div>
      <div className="grid gap-1 px-3 py-1">
        <Caption>
          Punkto reads which apps have menu bar items and where they sit, and keeps it all on this
          Mac.
        </Caption>
        <Caption>
          It goes online only to check for updates, when Automatic Updates is on or when you choose
          Check for Updates.
        </Caption>
        <Caption>
          Punkto’s links and Shortcuts let other apps show and hide your apps. They can’t change
          Punkto’s settings.
        </Caption>
      </div>
      {/* The app opens the website here (PunktoPanelProcess.openTrust): this site's own page. */}
      <NextLink href={trustPage} className={actionRow}>
        See What Punkto Can Access
      </NextLink>
    </>
  );

  const automation = (
    <>
      <div className="px-3 pt-1 pb-2.5">
        <div className="flex min-h-7 items-center gap-2">
          <Chip>
            <Link />
          </Chip>
          <span>Links</span>
        </div>
        <Caption>Other apps and scripts can open these. Click one to copy it.</Caption>
        <div className="mt-1.5 flex flex-wrap gap-1 pl-8">
          {requests.map((request) => (
            <LinkChip key={request} request={request} />
          ))}
        </div>
      </div>
      <Action
        onClick={() =>
          setNote(
            'On a Mac this opens Shortcuts, where Punkto has Show Hidden Apps, Hide Apps and Toggle Hidden Apps.',
          )
        }
      >
        Open Shortcuts
      </Action>
    </>
  );

  const backRow = page && (
    <button
      ref={backRef}
      type="button"
      onClick={() => setPage(null)}
      aria-label={`Back to Apps, from ${page}`}
      title="Back"
      className={`${pageRow} font-semibold`}
    >
      <span aria-hidden="true" className="grid size-6 place-items-center text-(--panel-dim)">
        <ChevronLeft className="size-4" strokeWidth={2.5} />
      </span>
      {page}
    </button>
  );
  const pageView = page === 'Settings' ? settings : page === 'Privacy' ? privacy : automation;

  return (
    <figure ref={rootRef} className="mt-14">
      <div className={desk ? 'punkto-desk dark relative' : 'relative'}>
        <div
          className={`relative flex h-9 items-center justify-end overflow-hidden text-[13px] text-(--punkto-strong) ${
            desk ? '' : 'rounded-lg border border-(--punkto-rule) bg-(--punkto-bar) px-2.5'
          }`}
        >
          {/* Only there to place the bar; a phone shows the right side alone. */}
          <div className="mr-auto flex items-center gap-4 pl-1.5 max-sm:hidden" aria-hidden="true">
            {/* biome-ignore lint/performance/noImgElement: a glyph at its exact size */}
            <img
              src="/desktop/system/apple.webp"
              alt=""
              width={13}
              height={15}
              className={glyph}
              draggable={false}
            />
            <span className="font-semibold">Finder</span>
          </div>
          {order.map((slot) =>
            slot === 'punkto' ? (
              punkto
            ) : (
              <span
                key={slot}
                // Out of reach of the keyboard and screen readers while hidden.
                inert={!onBar(slot)}
                className={`grid shrink-0 transition-[grid-template-columns,opacity] duration-300 ${ease} ${
                  onBar(slot) ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0'
                }`}
              >
                {/* The room round an item is inside what closes, so a hidden one leaves none. */}
                <span className="min-w-0 overflow-hidden">
                  <span className="flex justify-center px-1.5 sm:px-2">
                    <BarItem item={itemOf[slot]} />
                  </span>
                </span>
              </span>
            ),
          )}
        </div>

        {/* The Punkto Bar (PunktoBar.swift): the hidden apps, centred under Punkto's item. A click
            opens an app's menu, which here only closes the bar. */}
        {barOpen && (
          <div
            ref={barRef}
            role="toolbar"
            aria-label="Punkto Bar"
            style={{ left: barLeft }}
            className="punkto-bar absolute top-[calc(100%+4px)] z-20 flex h-8 -translate-x-1/2 items-center gap-0.5 rounded-md px-1.5 text-[13px]"
          >
            {hiddenItems.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Open ${item.name}`}
                title={item.name}
                onClick={() => setBarOpen(false)}
                className="relative grid h-6 place-items-center rounded-[5px] px-1.5 outline-none hover:bg-(--punkto-rule) focus-visible:ring-2 focus-visible:ring-(--punkto-strong)"
              >
                <BarItem item={item} decorative />
                {/* ThawBarItemLabel.badgeView: on the item's upper corner, four points out. */}
                <Badge label={badgeOf(item.id)} className="absolute -top-1 -right-1" />
              </button>
            ))}
          </div>
        )}

        {panelOpen && (
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label="Punkto"
            tabIndex={-1}
            className={
              sidebar
                ? 'punkto-column absolute top-[calc(100%+6px)] right-0 z-20 grid w-[min(348px,100%)] gap-2 px-1 outline-none'
                : 'punkto-panel absolute top-[calc(100%+6px)] right-3 z-20 w-[min(300px,calc(100%-24px))] py-2 outline-none'
            }
          >
            {sidebar ? (
              <>
                {page ? (
                  <div className="punkto-card py-2">
                    {backRow}
                    <Divider />
                    {pageView}
                  </div>
                ) : (
                  <>
                    {trustNote && <div className="punkto-card py-2">{trustNote}</div>}
                    <ListCard
                      title="Visible"
                      icon={<Eye />}
                      count={visibleItems.length}
                      folded={folded.has('Visible')}
                      onFold={() => fold('Visible')}
                      drag={drag}
                    >
                      {appsOf(visibleItems, 'Hide')}
                    </ListCard>
                    <ListCard
                      title="Hidden"
                      icon={<EyeOff />}
                      count={hiddenItems.length}
                      folded={folded.has('Hidden')}
                      onFold={() => fold('Hidden')}
                      drag={drag}
                    >
                      {appsOf(hiddenItems, 'Show')}
                    </ListCard>
                  </>
                )}
                {/* The bar under the cards (PunktoPanel.appBar): Punkto's glyph and name, then the
                    list switch, Settings, More and the pin. Its menu is beside it, not inside:
                    glass inside glass has nothing behind it to blur. */}
                <div className="relative">
                  <div className="punkto-card flex h-10 items-center gap-0.5 pr-1.5 pl-3">
                    <PunktoGlyph />
                    <span className="ml-2 min-w-0 flex-1 truncate font-medium">Punkto</span>
                    {layoutToggle(true)}
                    <Tool
                      bar
                      data-page="Settings"
                      aria-label="Settings"
                      title="Settings"
                      onClick={() => setPage((was) => (was === 'Settings' ? null : 'Settings'))}
                    >
                      <Settings aria-hidden="true" />
                    </Tool>
                    <Tool
                      ref={moreRef}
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
                  {/* What the bar leaves out (PunktoPanel.showMore): the other pages, About and Quit. */}
                  {moreOpen && (
                    <div
                      ref={menuRef}
                      role="menu"
                      aria-label="More"
                      onKeyDown={moreKeys}
                      className="punkto-menu absolute top-[calc(100%+4px)] right-1.5 z-10 grid min-w-44 p-1"
                    >
                      {pages.slice(1).map((entry) => (
                        <MenuLine
                          key={entry.title}
                          onClick={() => {
                            setMoreOpen(false);
                            setPage(entry.title);
                          }}
                        >
                          {entry.title}
                        </MenuLine>
                      ))}
                      <hr className="mx-2 my-1 border-(--panel-rule)" />
                      <MenuLine
                        onClick={() => {
                          setMoreOpen(false);
                          moreRef.current?.focus();
                          about();
                        }}
                      >
                        About Punkto
                      </MenuLine>
                      <MenuLine onClick={() => setPanelOpen(false)}>Quit Punkto</MenuLine>
                    </div>
                  )}
                </div>
                <p
                  role="status"
                  className="punkto-card px-3 py-2 text-[11px] leading-snug text-(--panel-dim) empty:hidden"
                >
                  {note}
                </p>
              </>
            ) : (
              <>
                {page ? (
                  <>
                    <div className="relative">
                      {backRow}
                      <span className="absolute top-1/2 right-3 -translate-y-1/2">
                        {pinToggle(false)}
                      </span>
                    </div>
                    <Divider />
                    {pageView}
                  </>
                ) : (
                  <>
                    {trustNote && (
                      <>
                        {trustNote}
                        <Divider />
                      </>
                    )}
                    {lists}
                    <Divider />
                    {pages.map((entry) => (
                      <button
                        key={entry.title}
                        type="button"
                        data-page={entry.title}
                        onClick={() => setPage(entry.title)}
                        className={pageRow}
                      >
                        <Chip>{entry.icon}</Chip>
                        <span className="flex-1">{entry.title}</span>
                        <ChevronRight
                          aria-hidden="true"
                          className="size-3 text-(--panel-dim)"
                          strokeWidth={2.5}
                        />
                      </button>
                    ))}
                    <Divider />
                    <Action onClick={about}>About Punkto</Action>
                    <Action onClick={() => setPanelOpen(false)}>Quit Punkto</Action>
                  </>
                )}
                <p
                  role="status"
                  className="px-3 pl-[2.875rem] text-[11px] leading-snug text-(--panel-dim) empty:hidden"
                >
                  {note}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {desk && (
        // The Dock of Thaw's desktop, as scenery: the three apps whose items are in the bar,
        // Droppy with the badge that the dot on Punkto's item stands for.
        <div className="dark contents" aria-hidden="true">
          <DockShelf scale={1}>
            {dockApps.map((id) => (
              <span key={id} className="flex flex-col items-center gap-0.5">
                <span data-tile className="dock-tile relative block">
                  {id === 'droppy' ? (
                    <span className="grid size-full place-items-center rounded-[22%] bg-[#2c2c2e]">
                      {/* biome-ignore lint/performance/noImgElement: a glyph sized by its tile */}
                      <img
                        src="/desktop/thaw/items/droppy.webp"
                        alt=""
                        className="h-[58%] w-auto"
                        draggable={false}
                      />
                    </span>
                  ) : (
                    <Image
                      src={id === 'floe' ? floeIcon : thawIcon}
                      alt=""
                      width={96}
                      className="size-full"
                      draggable={false}
                    />
                  )}
                  <Badge label={dockBadges[id]} className="absolute -top-1 -right-1" />
                </span>
                <span className="size-1 rounded-full bg-white/80" />
              </span>
            ))}
          </DockShelf>
        </div>
      )}

      <figcaption className="mt-3 font-mono text-[0.75rem] leading-normal text-(--punkto-muted)">
        {icon === 'None'
          ? 'No icon now. '
          : barOpen
            ? 'Click it again and the bar goes. '
            : hidingSomething
              ? `Click the ${icon === 'Dot' || (icon === 'Image' && !picture) ? 'dot' : 'icon'}. `
              : 'Click it again and they go. '}
        <button
          ref={captionRef}
          type="button"
          onClick={() => setPanelOpen((was) => !was)}
          className="underline decoration-(--punkto-muted) underline-offset-[0.22em] hover:text-(--punkto-strong)"
        >
          {panelOpen ? (
            'Close its panel'
          ) : (
            <>
              {/* A finger has no right click, and this button opens it anyway. */}
              <span className="pointer-coarse:hidden">Right-click it for its panel</span>
              <span className="hidden pointer-coarse:inline">Open its panel</span>
            </>
          )}
        </button>
        .
      </figcaption>
    </figure>
  );
}

function BarItem({ item, decorative = false }: { item: Item; decorative?: boolean }) {
  if (item.id === 'thaw') {
    return decorative ? (
      <ThawMark className="size-4 shrink-0" />
    ) : (
      <span role="img" aria-label={item.name} className="flex">
        <ThawMark className="size-4 shrink-0" />
      </span>
    );
  }
  if (!item.file) {
    return <span className="font-medium whitespace-nowrap tabular-nums">9:41</span>;
  }
  return (
    // biome-ignore lint/performance/noImgElement: a glyph at its exact size
    <img
      src={`/desktop/${item.file}.webp`}
      alt={decorative ? '' : item.name}
      width={item.w}
      height={item.h}
      className={glyph}
      draggable={false}
    />
  );
}

/**
 * Punkto's icon with BadgeDot's dot on its upper corner while a hidden app has a Dock badge: four
 * tenths of the image's shorter side, in the icon's own ink, with a ring cut around it.
 */
function PunktoIcon({
  style,
  picture,
  filled,
  badged,
}: {
  style: IconStyle;
  picture: string | null;
  filled: boolean;
  badged: boolean;
}) {
  const plain = style === 'None' || (style === 'Image' && !picture);
  const [width, height] = iconBox[plain ? 'Dot' : style];
  const dot = Math.round(Math.min(width, height) * 0.4);
  return (
    <span aria-hidden="true" className="relative grid place-items-center" style={{ width, height }}>
      <PunktoSymbol style={style} picture={picture} filled={filled} />
      {badged && (
        <span
          data-badge-dot
          className="absolute top-0 right-0 rounded-full bg-current shadow-[0_0_0_1.5px_var(--under)]"
          style={{ width: dot, height: dot }}
        />
      )}
    </span>
  );
}

/** Filled while it hides something (StatusItemController.updateIcon). Image without a picture is the dot. */
function PunktoSymbol({
  style,
  picture,
  filled,
}: {
  style: IconStyle;
  picture: string | null;
  filled: boolean;
}) {
  if (style === 'Chevron') {
    // Left while apps are hidden, right while everything is on the bar.
    const ChevronSymbol = filled ? ChevronLeft : ChevronRight;
    return <ChevronSymbol aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.25} />;
  }
  if (style === 'Image' && picture) {
    return (
      // biome-ignore lint/performance/noImgElement: a picture from the visitor's own disk
      <img
        src={picture}
        alt=""
        className={`size-4 rounded-[3px] object-cover ${filled ? '' : 'opacity-50'}`}
      />
    );
  }
  if (style === 'Eye') {
    const EyeSymbol = filled ? EyeOff : Eye;
    return <EyeSymbol aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />;
  }
  if (style === 'Ellipsis') {
    return (
      <span aria-hidden="true" className="flex gap-[2.5px]">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className={`size-[4.5px] rounded-full border-[1.25px] border-current ${filled ? 'bg-current' : ''}`}
          />
        ))}
      </span>
    );
  }
  if (style === 'Puck') {
    // PunktoPuckIcon.swift.
    return (
      <svg aria-hidden="true" viewBox="0 0 17 17" className="size-[17px]">
        {filled ? (
          <>
            <mask id="punkto-puck-face">
              <rect width="17" height="17" fill="white" />
              <path d="M3.5 5.2 A5 2.2 0 0 0 13.5 5.2" fill="none" stroke="black" strokeWidth="1" />
            </mask>
            <g mask="url(#punkto-puck-face)" fill="currentColor">
              <ellipse cx="8.5" cy="5.2" rx="5" ry="2.2" />
              <rect x="3.5" y="5.2" width="10" height="6.6" />
              <ellipse cx="8.5" cy="11.8" rx="5" ry="2.2" />
            </g>
          </>
        ) : (
          <g fill="none" stroke="currentColor" strokeWidth="1.1">
            <ellipse cx="8.5" cy="5.2" rx="4.45" ry="1.65" />
            <path d="M4.05 5.2 V11.8 M12.95 5.2 V11.8 M4.05 11.8 A4.45 1.65 0 0 0 12.95 11.8" />
          </g>
        )}
      </svg>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`size-[7px] rounded-full border-[1.5px] border-current transition-colors duration-150 ${filled ? 'bg-current' : ''}`}
    />
  );
}

// A list a drag is over, away from its rows: PanelDropTarget's border in the accent.
const landing = 'outline-2 -outline-offset-2 outline-(--panel-accent)';

const landsIn = (drag: Drag, list: Card) => drag.target?.list === list && !drag.target.before;

/** What a list does under a drag, away from its rows: the app goes to its end (PanelDropTarget). */
function dropZone(drag: Drag, list: Card) {
  return {
    onDragOver(event: DragEvent<HTMLElement>) {
      if (!drag.takes(list)) return;
      event.preventDefault();
      drag.over(list);
    },
    onDrop(event: DragEvent<HTMLElement>) {
      if (!drag.takes(list)) return;
      event.preventDefault();
      drag.drop(list);
    },
  };
}

/** What a row or an icon does: it is dragged, and one dropped on it lands before it (PanelAppRow). */
function dragRow(drag: Drag, list: Card, item: Item) {
  return {
    draggable: true,
    onDragStart(event: DragEvent<HTMLElement>) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', item.name);
      drag.start(item.id);
    },
    onDragEnd: drag.end,
    onDragOver(event: DragEvent<HTMLElement>) {
      if (!drag.takes(list)) return;
      event.preventDefault();
      event.stopPropagation();
      drag.over(list, item.id);
    },
    onDrop(event: DragEvent<HTMLElement>) {
      if (!drag.takes(list)) return;
      event.preventDefault();
      event.stopPropagation();
      drag.drop(list, item.id);
    },
  };
}

/** Visible or Hidden under the item (PunktoPanelLists). The Visible header holds the switch and the pin. */
function PanelList({
  title,
  toggle,
  drag,
  children,
}: {
  title: Card;
  toggle?: ReactNode;
  drag: Drag;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      {...dropZone(drag, title)}
      className={`mx-1 rounded-xl pb-1 ${landsIn(drag, title) ? landing : ''}`}
    >
      <div className="flex items-center justify-between pr-2">
        <h3 className="px-2 pt-1 pb-0.5 text-[13px] font-semibold text-(--panel-dim)">{title}</h3>
        {toggle}
      </div>
      {children}
    </section>
  );
}

/**
 * Visible or Hidden as a sidebar's card (PanelCard, PanelCardHeader): its symbol, its name and how
 * many apps it lists, and a chevron that turns as a click on the header folds the card.
 */
function ListCard({
  title,
  icon,
  count,
  folded,
  onFold,
  drag,
  children,
}: {
  title: Card;
  icon: ReactNode;
  count: number;
  folded: boolean;
  onFold: () => void;
  drag: Drag;
  children: ReactNode;
}) {
  const rowsId = useId();
  return (
    <section
      aria-label={title}
      {...dropZone(drag, title)}
      className={`punkto-card py-2 ${landsIn(drag, title) ? landing : ''}`}
    >
      <h3>
        <button
          type="button"
          aria-expanded={!folded}
          aria-controls={rowsId}
          onClick={onFold}
          className={pageRow}
        >
          <span
            aria-hidden="true"
            className="grid size-6 place-items-center text-(--panel-dim) [&_svg]:size-3.5"
          >
            {icon}
          </span>
          <span className="font-semibold">{title}</span>
          <span aria-hidden="true" className="text-[11px] text-(--panel-dim) tabular-nums">
            {count}
          </span>
          <span className="sr-only">{count} Apps</span>
          <ChevronRight
            aria-hidden="true"
            className={`ml-auto size-3 text-(--panel-dim) transition-transform duration-300 ${ease} ${folded ? '' : 'rotate-90'}`}
            strokeWidth={2.5}
          />
        </button>
      </h3>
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

/** A list's apps, one per row or as icons, each with its Dock badge while Punkto hides it. */
function AppList({
  items: list,
  action,
  layout,
  onMove,
  badgeOf,
  lockReason,
  drag,
}: {
  items: Item[];
  action: 'Hide' | 'Show';
  layout: 'list' | 'icons';
  onMove: (id: ItemId) => void;
  badgeOf: (id: ItemId) => string | undefined;
  lockReason: (id: ItemId) => string | undefined;
  drag: Drag;
}) {
  const card: Card = action === 'Hide' ? 'Visible' : 'Hidden';
  // A locked row stays in Visible: greyed, with why (PanelAppStyle, PunktoModel.lockReason).
  const lockOf = (id: ItemId) => (action === 'Hide' ? lockReason(id) : undefined);
  const landsBefore = (id: ItemId) => drag.target?.list === card && drag.target.before === id;
  return (
    <div className="px-1.5">
      {list.length === 0 ? (
        <p className="px-1.5 py-1 text-[13px] text-(--panel-dim)">
          Drag apps here to {action === 'Hide' ? 'show' : 'hide'} their menu bar items.
        </p>
      ) : layout === 'icons' ? (
        // Left to right in menu bar order, like the menu bar itself; a click moves one.
        <ul className="flex flex-wrap gap-0.5 px-1.5 py-0.5">
          {list.map((item) => {
            const reason = lockOf(item.id);
            return (
              <li
                key={item.id}
                {...dragRow(drag, card, item)}
                className={`relative ${drag.dragged === item.id ? 'opacity-40' : ''} ${
                  landsBefore(item.id)
                    ? 'before:absolute before:inset-y-1 before:-left-0.5 before:w-0.5 before:rounded-full before:bg-(--panel-accent)'
                    : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onMove(item.id)}
                  aria-disabled={reason ? true : undefined}
                  aria-label={reason ? `${item.name}. ${reason}` : `${action} ${item.name}`}
                  title={reason ? `${item.name}\n${reason}` : item.name}
                  className={`relative grid size-8 place-items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-(--panel-accent) ${
                    reason ? 'opacity-50' : 'hover:bg-(--panel-hover)'
                  }`}
                >
                  <AppIcon item={item} />
                  <Badge label={badgeOf(item.id)} className="absolute top-0 right-0" />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <ul>
          {list.map((item) => {
            const reason = lockOf(item.id);
            return (
              <li
                key={item.id}
                {...dragRow(drag, card, item)}
                title={reason}
                className={`group relative flex h-7 items-center gap-2 rounded-full px-1.5 select-none hover:bg-(--panel-hover) ${
                  reason ? 'text-(--panel-dim)' : ''
                } ${drag.dragged === item.id ? 'opacity-40' : ''} ${
                  landsBefore(item.id)
                    ? 'before:absolute before:inset-x-1 before:-top-px before:h-0.5 before:rounded-full before:bg-(--panel-accent)'
                    : ''
                }`}
              >
                <AppIcon item={item} />
                <span className="min-w-0 flex-1 truncate">{item.name}</span>
                <Badge label={badgeOf(item.id)} />
                {reason ? (
                  <span className="sr-only">{reason}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onMove(item.id)}
                    aria-label={`${action} ${item.name}`}
                    className="rounded-full bg-(--panel-fill) px-2 text-[12px] leading-5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-(--panel-accent) [@media(hover:none)]:opacity-100"
                  >
                    {action}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** An app's badge as the Dock draws it: white on a red capsule (ThawBarItemBadge). */
function Badge({ label, className = '' }: { label?: string; className?: string }) {
  if (!label) return null;
  return (
    <span
      data-badge
      className={`grid h-[13px] min-w-[13px] shrink-0 place-items-center rounded-full bg-[#ff3b30] px-[3px] text-[10px] leading-none font-semibold text-white tabular-nums dark:bg-[#ff453a] ${className}`}
    >
      {label}
    </span>
  );
}

/**
 * Points once to the website's page on what Punkto can access (PunktoTrustNote). The app opens
 * getthaw.app/trust#punkto, which is this site's own page.
 */
function TrustNote({ onSeen }: { onSeen: () => void }) {
  return (
    <div className="flex items-center pr-3">
      <NextLink
        href={trustPage}
        onClick={onSeen}
        className="mx-1.5 flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-1.5 py-1 outline-none hover:bg-(--panel-hover) focus-visible:bg-(--panel-hover)"
      >
        <Chip active>
          <Hand />
        </Chip>
        <span className="min-w-0 flex-1">
          See What Punkto Can Access
          <span className="block text-[11px] leading-snug text-(--panel-dim)">
            What it reads, what it changes and when it goes online.
          </span>
        </span>
      </NextLink>
      <Tool onClick={onSeen} aria-label="Close">
        <X aria-hidden="true" strokeWidth={2.5} />
      </Tool>
    </div>
  );
}

/** A small tool of the panel: beside a header, or round in the sidebar's bar (PanelToolChrome). */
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
      className={`grid shrink-0 place-items-center outline-none focus-visible:ring-2 focus-visible:ring-(--panel-accent) [&_svg]:size-3.5 ${
        bar ? 'size-7 rounded-full hover:bg-(--panel-hover)' : 'size-6 rounded-md'
      } ${active ? 'text-(--panel-accent)' : 'text-(--panel-dim) hover:text-current'}`}
    >
      {children}
    </button>
  );
}

/** A line of the sidebar's More menu. */
function MenuLine({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className="rounded-md px-2 py-0.5 text-left outline-none hover:bg-(--panel-accent) hover:text-white focus-visible:bg-(--panel-accent) focus-visible:text-white"
    >
      {children}
    </button>
  );
}

/** Punkto's glyph, from PunktoGlyph.svg in the app's assets: the puck, in the text's ink. */
function PunktoGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="1.9 1.9 13.2 13.2"
      fill="currentColor"
      className="size-5 shrink-0"
    >
      <path d="M3.5 5.2 A5 2.2 0 0 1 13.5 5.2 L13 5.2 A4.5 1.7 0 0 1 4 5.2 Z" />
      <path d="M3.5 6.325 A5.5 2.7 0 0 0 13.5 6.325 L13.5 11.8 A5 2.2 0 0 1 3.5 11.8 Z" />
    </svg>
  );
}

/** Thaw's and Floe's own icons; other apps get their glyph on a tile. */
function AppIcon({ item }: { item: Item }) {
  if (item.id === 'floe' || item.id === 'thaw') {
    return (
      <Image
        src={item.id === 'floe' ? floeIcon : thawIcon}
        alt=""
        width={20}
        className="size-5 shrink-0"
        draggable={false}
      />
    );
  }
  if (!item.file) {
    return (
      <Clock
        aria-hidden="true"
        className="size-5 shrink-0 p-[1px] text-(--panel-dim)"
        strokeWidth={1.5}
      />
    );
  }
  if (item.file.startsWith('system/')) {
    return (
      <span className="grid size-5 shrink-0 place-items-center opacity-60">
        {/* biome-ignore lint/performance/noImgElement: a glyph at its exact size */}
        <img
          src={`/desktop/${item.file}.webp`}
          alt=""
          width={item.w}
          height={item.h}
          className={glyph}
          draggable={false}
        />
      </span>
    );
  }
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-[5px] bg-[#2c2c2e]">
      {/* biome-ignore lint/performance/noImgElement: a glyph at its exact size */}
      <img
        src={`/desktop/${item.file}.webp`}
        alt=""
        width={(item.w ?? 16) * 0.7}
        height={(item.h ?? 16) * 0.7}
        className="max-w-none"
        draggable={false}
      />
    </span>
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

function Row({
  chip,
  active = false,
  title,
  subtitle,
  children,
}: {
  chip: ReactNode;
  active?: boolean;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-9 items-center gap-2 py-0.5">
      <Chip active={active}>{chip}</Chip>
      <span className="min-w-0 flex-1">
        {title}
        {subtitle && (
          <span className="block text-[11px] leading-snug text-(--panel-dim)">{subtitle}</span>
        )}
      </span>
      {children}
    </div>
  );
}

/** A caption under a row, lined up with its title. */
function Caption({ children }: { children: ReactNode }) {
  return <p className="mt-0.5 pl-8 text-[11px] leading-snug text-(--panel-dim)">{children}</p>;
}

/** Something Punkto needs from macOS (PanelAccessRow). Here everything is granted. */
function AccessRow({ chip, title }: { chip: ReactNode; title: string }) {
  return (
    <div className="flex min-h-9 items-center gap-2">
      <Chip>{chip}</Chip>
      <span className="min-w-0 flex-1">{title}</span>
      <span className="flex items-center gap-1 text-[11px] text-(--panel-dim)">
        <CircleCheck aria-hidden="true" className="size-3" />
        Granted
      </span>
    </div>
  );
}

/** One punkto:// link (PanelLinkChip). A click copies it, and the chip shows a check for a moment. */
function LinkChip({ request }: { request: (typeof requests)[number] }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const url = `punkto://${request}`;

  return (
    <button
      type="button"
      title={url}
      aria-label={copied ? `Copied ${url}` : `Copy ${url}`}
      onClick={async () => {
        // The clipboard is refused when the page isn't focused; the chip says nothing then.
        try {
          await navigator.clipboard.writeText(url);
        } catch {
          return;
        }
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1200);
      }}
      className="flex items-center gap-0.5 rounded-full bg-(--panel-fill) px-1.5 py-[3px] font-mono text-[11px] leading-none outline-none focus-visible:ring-2 focus-visible:ring-(--panel-accent)"
    >
      {copied && <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />}
      {request}
    </button>
  );
}

function Pills<T extends string | number>({
  label,
  options,
  value,
  onChange,
  format = String,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  format?: (value: T) => string;
}) {
  return (
    <span
      role="radiogroup"
      aria-label={label}
      className="flex rounded-full bg-(--panel-fill) p-0.5"
    >
      {options.map((option, index) => (
        // biome-ignore lint/a11y/useSemanticElements: a pill of a segmented control, drawn as the app draws it
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={option === value}
          tabIndex={option === value ? 0 : -1}
          onClick={() => onChange(option)}
          onKeyDown={(event) => {
            // Arrow keys move the selection and focus, as in a radio group.
            const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
            if (!step) return;
            event.preventDefault();
            const next = (index + step + options.length) % options.length;
            onChange(options[next]);
            const pills = event.currentTarget.parentElement?.children;
            (pills?.[next] as HTMLElement | undefined)?.focus();
          }}
          className={`rounded-full px-2.5 text-[13px] leading-5 outline-none focus-visible:ring-2 focus-visible:ring-(--panel-accent) ${
            option === value ? 'bg-(--panel-selected) shadow-sm' : ''
          }`}
        >
          {format(option)}
        </button>
      ))}
    </span>
  );
}

function Switch({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-[22px] w-10 shrink-0 rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-(--panel-accent) focus-visible:ring-offset-1 ${
        on ? 'bg-(--panel-accent)' : 'bg-(--panel-fill)'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-[18px] w-[22px] rounded-full bg-white shadow transition-transform duration-200 ${ease} ${
          on ? 'translate-x-[14px]' : ''
        }`}
      />
    </button>
  );
}

function Action({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className={actionRow}>
      {children}
    </button>
  );
}

function Divider() {
  return <hr className="mx-3 my-1.5 border-(--panel-rule)" />;
}
