'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { IntentLink as Link } from '@/components/intent-link';
import { docsRoute, links, products, repoUrl } from '@/lib/shared';
import { checkedAt, checkTiming } from './model';
import { optionsFor } from './thaw-options';
import definitions from './thaw-panes.json';
import { group, Menu, PopUp, push, Switch } from './thaw-ui';

/** A symbol drawn in one ink: a white glyph cut from the capture, and its size in points. */
interface Glyph {
  src: string;
  w: number;
  h: number;
}

export interface ChoiceOption {
  text: string;
  x: number;
  w: number;
  /** The symbol before a tab's name. */
  icon?: Glyph;
}

/**
 * One element of a settings pane, as read from the real window by
 * reference/thaw31/build-panes.ts. Positions are points from the pane's top left.
 */
export interface PaneItem {
  t: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
  label?: string;
  on?: boolean;
  multi?: boolean;
  value?: number | string;
  min?: number;
  max?: number;
  placeholder?: string;
  src?: string;
  /** 1 is body text, 2 supporting text, 3 fainter still. */
  tone?: number;
  /** A colour of the element's own, per appearance, where it is not the theme's. */
  dark?: string;
  light?: string;
  /** The same for its edge and for what is written on it. */
  rimDark?: string;
  rimLight?: string;
  inkDark?: string;
  inkLight?: string;
  seps?: number[];
  off?: boolean;
  align?: string;
  mono?: boolean;
  bold?: boolean;
  /** Corner radius, where it is not the kind's own. */
  round?: number;
  /** A row of choices: tabs, or a short choice drawn as pills. */
  kind?: 'tab' | 'pill';
  options?: ChoiceOption[];
  /** Which of the options is chosen. */
  chosen?: number;
  /** The row of tabs that switches the page. */
  page?: boolean;
  /** The symbol a control starts with. */
  icon?: Glyph;
  /** A button inside a capsule it shares with its neighbours, with no body of its own. */
  flat?: boolean;
  /** A button that is only a chevron, opening a menu. */
  chevron?: boolean;
  /** What a button, or the line that follows it, says once the button is on. */
  alt?: string;
  /** A button that turns on and stays on: pressed again it does its other thing. */
  once?: boolean;
  /** The control this text tells the value of, by its place in the same items. */
  of?: number;
  /** A name set in bold before the text. */
  lead?: string;
  /** A slider that counts from its far end. */
  reversed?: boolean;
  /** How many marks a stepped slider has under it. */
  ticks?: number;
  /** A slider that counts from its middle, and is not filled up to its knob. */
  bare?: boolean;
  /** How far under a picture's top its name starts. */
  drop?: number;
  /** A slot's name, for content the window draws live, and the heights of its rows. */
  name?: string;
  rows?: number[];
  /** The page a row leads to. */
  to?: string;
}

interface PaneTab {
  name: string;
  height: number;
  items: PaneItem[];
}

export interface PaneDefinition {
  id: string;
  /** Where the page's row sits in the sidebar, in points from the window's top. */
  row: number;
  name: string;
  summary: string;
  height: number;
  items: PaneItem[];
  /** A page with tabs has each tab's items; `items` is the first tab's. */
  tabs?: PaneTab[];
}

export const paneDefinitions = definitions as PaneDefinition[];

/**
 * What the visitor has changed in a pane: element to its new value. An element is known by
 * its tab and its place in that tab's items, as `tab * tabKey + index`. What stands over a
 * page's tabs is the same in each of them, and is known by its place alone.
 */
export type PaneValue = boolean | number | string;
export type PaneValues = Record<number, PaneValue>;

const tabKey = 1000;

/** How many of a tab's items stand over the page's tabs, the row of tabs among them. */
const headOf = (items: PaneItem[]) => items.findIndex((item) => item.page) + 1;

/** A control by the name it is known by: its own, or the label of the row it ends. */
export function nameOf(items: PaneItem[], index: number) {
  const item = items[index];
  return item.label || item.text || labelBefore(items, index);
}

/** Every element of a page that can hold a value, with the key the value is kept under. */
export function controls(pane: PaneDefinition) {
  const found: { item: PaneItem; key: number; name: string }[] = [];
  (pane.tabs ?? [pane]).forEach(({ items }, tab) => {
    const head = pane.tabs ? headOf(items) : 0;
    items.forEach((item, index) => {
      if (index < head && tab > 0) return;
      found.push({
        item,
        key: index < head ? index : tab * tabKey + index,
        name: nameOf(items, index),
      });
    });
  });
  return found;
}

/** A cut-out's address, marked with what the folder holds now (next.config.mjs). */
const cut = (file: string) => `/desktop/thaw/img/${file}?v=${process.env.DEMO_CUTS}`;

/** The font size a line of the given height is set in, in the app's type scale. */
function fontSize(height: number, heading = false) {
  const single: Record<number, number> = { 13: 10, 14: 11, 15: 12, 16: 13, 17: 14, 18: 15, 20: 17 };
  if (height <= 21) return single[Math.round(height)] ?? Math.round(height * 0.8);
  if (heading && height > 40 && height < 60) return 46; // the app's name on About
  // Several lines: the size whose line height divides the frame.
  for (const [size, line] of [
    [13, 16],
    [12, 15],
    [11, 14],
    [10, 13],
  ]) {
    if (Math.abs(height / line - Math.round(height / line)) < 0.04) return size;
  }
  return 13;
}

const lineHeight: Record<number, number> = { 10: 13, 11: 14, 12: 15, 13: 16 };

function frame(item: PaneItem, extra?: CSSProperties): CSSProperties {
  return { left: item.x, top: item.y, width: item.w, height: item.h, ...extra };
}

/** The frame for a ThawUI control, which is not placed until it is told to be. */
function place(item: PaneItem, extra?: CSSProperties): CSSProperties {
  return { position: 'absolute', ...frame(item, extra) };
}

/** A push button at the size the pane's are set in: a capsule, as Thaw's buttons are. */
const button = `${push} thaw-capsule text-[13px] whitespace-nowrap`;

/** The element's own colours, handed to CSS to pick between by appearance. */
function tint(item: PaneItem): CSSProperties {
  const own: Record<string, string | undefined> = {
    '--own-dark': item.dark,
    '--own-light': item.light,
    '--rim-dark': item.rimDark,
    '--rim-light': item.rimLight,
    '--ink-dark': item.inkDark,
    '--ink-light': item.inkLight,
  };
  return own as CSSProperties;
}

/** A symbol in the text's own ink, set in the flow of the control it belongs to. */
function Sign({ icon }: { icon: Glyph }) {
  return (
    // biome-ignore lint/performance/noImgElement: a symbol cut from the capture at its exact size
    <img
      src={cut(`${icon.src}.png`)}
      alt=""
      width={icon.w}
      height={icon.h}
      loading="lazy"
      className="thaw-sign"
    />
  );
}

function Captured({ item }: { item: PaneItem }) {
  return (
    <>
      {(['light', 'dark'] as const).map((mode) => (
        // biome-ignore lint/performance/noImgElement: a small cut-out at its exact size
        <img
          key={mode}
          src={cut(`${item.src}-${mode}.webp`)}
          // The appearance not showing is hidden, and a browser skips a lazy image it hides.
          loading="lazy"
          alt=""
          className={`thaw-shot thaw-pane-${mode}`}
        />
      ))}
    </>
  );
}

const thawRepo = repoUrl('thaw');

/**
 * Where the About pane's buttons lead, by the name on each. The app's What's New
 * and Credits are windows of its own; here they are the site's pages that hold the
 * same thing, the changelog and the people on the community page. The rest are the
 * app's own links (Constants.swift and its Info.plist).
 */
const aboutLinks: Record<string, string> = {
  'What’s New': '/changelog',
  'Report a Bug': `${thawRepo}/issues`,
  'Source Code': thawRepo,
  Credits: '/community',
  'Support Thaw': links.sponsors,
};

/** The menu under About's "more" button, in the app's order; null is a divider. */
const aboutMore: ({ label: string; href: string } | null)[] = [
  // The app opens this file on GitHub; the site has it as a page.
  { label: 'Frequent Issues', href: `${docsRoute}/thaw/frequent-issues` },
  null,
  { label: 'Join the Discord', href: links.discord },
  { label: 'Help Translate', href: links.crowdin },
  null,
  { label: 'Acknowledgements', href: '/community' },
];

/** A link drawn as one of the pane's controls: a page of this site, or a new tab for another. */
function Go({
  href,
  className,
  style,
  label,
  children,
}: {
  href: string;
  className: string;
  style: CSSProperties;
  label?: string;
  children: ReactNode;
}) {
  return href.startsWith('/') ? (
    <Link href={href} aria-label={label} className={className} style={style}>
      {children}
    </Link>
  ) : (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className={className}
      style={style}
    >
      {children}
    </a>
  );
}

interface PaneProps {
  pane: PaneDefinition;
  values: PaneValues;
  /** Called with the key the value is kept under, and the name the control is known by. */
  onChange: (key: number, value: PaneValue, item: PaneItem, name: string) => void;
  /**
   * Moves everything at or below `after` by `by` points: down to make room, or up to close a
   * gap, taking away the `gone` points of it that held what was closed.
   */
  shift?: { after: number; by: number; gone?: number };
  /** Called for a control that has nothing behind it here, with its name. */
  onInert: (name: string) => void;
  /** Says a line of its own in the same place. */
  onNotice: (message: string) => void;
  /** What the window draws live in the pane's slots, by the slot's name. */
  slots?: Record<string, (item: PaneItem) => ReactNode>;
  /** Opens another page, for a row that leads to one. */
  onGo: (pane: string) => void;
}

/** Draws a pane from its definition, with every control working. */
export function Pane({
  pane: page,
  values: pageValues,
  onChange: onPageChange,
  onInert,
  onNotice,
  shift,
  slots,
  onGo,
}: PaneProps) {
  const router = useRouter();
  // A page with tabs shows one at a time; each keeps what was changed in it.
  const [tab, setTab] = useState(0);
  const shown = page.tabs?.[tab];
  const pane = shown ? { ...page, height: shown.height, items: shown.items } : page;
  const head = page.tabs ? headOf(pane.items) : 0;
  const keyOf = (index: number) => (index < head ? index : tab * tabKey + index);
  const values: PaneValues = {};
  pane.items.forEach((_, index) => {
    const value = pageValues[keyOf(index)];
    if (value !== undefined) values[index] = value;
  });
  const onChange = (index: number, value: PaneValue, item: PaneItem) =>
    onPageChange(keyOf(index), value, item, nameOf(pane.items, index));
  // About: the copy button's tick, the check for updates, and the "more" menu.
  const about = pane.id === 'about';
  const [copied, setCopied] = useState(false);
  const [check, setCheck] = useState<'idle' | 'checking' | 'answered'>('idle');
  const [moreOpen, setMoreOpen] = useState(false);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (run: () => void, after: number) => {
    timers.current.push(setTimeout(run, after));
  };

  // The first two lines of what the app copies; its third names the Mac's macOS, which a
  // web page does not know. The page shows them as one line: version (build) · commit.
  async function copyVersion() {
    const line = pane.items.find((item) => item.mono)?.text ?? '';
    const [, version, build, commit] = line.match(/^(\S+) \((\d+)\) · (\S+)$/) ?? [];
    try {
      await navigator.clipboard.writeText(`Thaw ${version} (${build})\nCommit: ${commit}`);
      setCopied(true);
      later(() => setCopied(false), 1200);
    } catch {
      onNotice('The browser did not allow the copy.');
    }
  }

  // Nothing is asked of any server: the demo is not an updater, so a check only takes its
  // moment and notes the time on the row beside the button, and says nothing of versions.
  const checkedIndex = pane.items.findIndex(
    (item) => item.t === 'text' && /^(Last checked|Not checked yet)/.test(item.text ?? ''),
  );
  function checkNow() {
    setCheck('checking');
    later(() => {
      if (checkedIndex >= 0)
        onChange(checkedIndex, checkedAt(Date.now()), pane.items[checkedIndex]);
      setCheck('answered');
      later(() => setCheck('idle'), checkTiming.answer);
    }, checkTiming.checking);
  }

  // A shift up takes away the band it closes, as Layout's third bar goes with Always Hidden.
  const items = shift
    ? pane.items.map((item) =>
        item.y < shift.after
          ? item
          : item.y < shift.after + (shift.gone ?? 0)
            ? { ...item, t: 'gone' }
            : { ...item, y: item.y + shift.by },
      )
    : pane.items;
  const grown = shift?.by ?? 0;

  /** What a line says that tells another control's value: the number, or the state. */
  function told(item: PaneItem) {
    const owner = items[item.of ?? -1];
    if (!owner) return item.text;
    const value = values[item.of ?? -1] ?? owner.value ?? owner.on;
    if (typeof value === 'boolean') return value ? item.alt : item.text;
    if (typeof value !== 'number') return item.text;
    const shown = owner.reversed ? (owner.max ?? 0) - value : value;
    return (item.text ?? '').replace(/^-?[\d.,]+/, String(shown));
  }

  // A radio segment turns its neighbours in the same strip off.
  function choose(index: number, item: PaneItem) {
    if (item.multi) {
      onChange(index, !(values[index] ?? item.on), item);
      return;
    }
    items.forEach((other, at) => {
      // Screens differ in size, so they count as one strip wherever they sit, and pictures
      // are a strip by the name they share.
      const sameStrip =
        other.t === item.t &&
        (item.t === 'display' ||
          (item.t === 'picture' ? other.label === item.label : Math.abs(other.y - item.y) < 2));
      if (sameStrip) onChange(at, at === index, other);
    });
  }

  return (
    <div className="thaw-scroll thaw-pane-in" key={page.id}>
      <div className="thaw-scroll-body" style={{ height: pane.height + grown }}>
        {items.map((item, index) => {
          const key = `${item.t}-${index}`;
          const on = (values[index] ?? item.on) === true;

          switch (item.t) {
            case 'box':
              return (
                <div
                  key={key}
                  className={`${group} ${item.dark ? 'thaw-own-fill' : ''} ${item.rimDark ? 'thaw-own-rim' : ''}`}
                  style={place(item, { ...tint(item), borderRadius: item.round })}
                >
                  {item.seps?.map((top) => (
                    <i key={top} className="thaw-sep" style={{ top }} />
                  ))}
                </div>
              );
            case 'heading': {
              const size = fontSize(item.h, true);
              return (
                <h3
                  key={key}
                  className={`thaw-el thaw-h thaw-tone-${item.tone ?? 1}`}
                  style={frame(item, {
                    fontSize: size,
                    lineHeight: `${item.h}px`,
                    width: 'max-content',
                    fontWeight: size > 30 ? 700 : 600,
                  })}
                >
                  {item.text}
                </h3>
              );
            }
            case 'text': {
              if (item.text && /^(ALPHA|BETA|NEW)$/.test(item.text)) {
                return (
                  <span
                    key={key}
                    className="thaw-el thaw-beta"
                    style={{ left: item.x - 5, top: item.y - 2, margin: 0 }}
                  >
                    {item.text}
                  </span>
                );
              }
              const size = fontSize(item.h);
              const oneLine = item.h <= 21;
              // The row beside Check Now says how the check is going, then when it was made.
              const checking = about && index === checkedIndex;
              const text = !checking
                ? told(item)
                : check === 'checking'
                  ? 'Checking…'
                  : check === 'answered'
                    ? 'Up to date'
                    : typeof values[index] === 'string'
                      ? values[index]
                      : item.text;
              return (
                <p
                  key={key}
                  role={checking ? 'status' : undefined}
                  className={`thaw-el thaw-tone-${item.tone ?? (size >= 13 ? 1 : 2)} ${
                    item.dark ? 'thaw-own-ink' : ''
                  }`}
                  style={frame(item, {
                    ...tint(item),
                    fontSize: size,
                    lineHeight: `${oneLine ? item.h : (lineHeight[size] ?? 16)}px`,
                    whiteSpace: oneLine ? 'nowrap' : 'normal',
                    width: oneLine && item.align !== 'right' ? 'max-content' : item.w + 2,
                    textAlign: item.align === 'right' ? 'right' : undefined,
                    fontFamily: item.mono
                      ? 'ui-monospace, SFMono-Regular, Menlo, monospace'
                      : undefined,
                    fontWeight: item.bold ? 600 : undefined,
                  })}
                >
                  {item.lead && <b>{item.lead}</b>}
                  {text}
                </p>
              );
            }
            case 'badge':
              return (
                <span
                  key={key}
                  className={`thaw-el thaw-badge ${item.rimDark ? 'thaw-own-rim' : ''}`}
                  style={frame(item, { ...tint(item), fontSize: item.h > 16 ? 11 : 10 })}
                >
                  {item.text}
                </span>
              );
            case 'switch':
              return (
                <Switch
                  key={key}
                  on={on}
                  label={item.label || labelBefore(items, index)}
                  disabled={item.off}
                  onChange={() => onChange(index, !on, item)}
                  // A point taller than the frame the window reports, and centred on it.
                  style={{ position: 'absolute', left: item.x, top: item.y - 0.5 }}
                />
              );
            case 'check':
              // A box with its name after it is one control: the name is pressed too.
              if (item.text) {
                return (
                  <label key={key} className="thaw-el thaw-checkrow" style={frame(item)}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => onChange(index, !on, item)}
                      className="thaw-check"
                    />
                    {item.text}
                  </label>
                );
              }
              return (
                <input
                  key={key}
                  type="checkbox"
                  checked={on}
                  aria-label={item.label}
                  onChange={() => onChange(index, !on, item)}
                  className="thaw-el thaw-check"
                  style={frame(item)}
                />
              );
            case 'segments':
              return <div key={key} className="thaw-el thaw-segments" style={frame(item)} />;
            case 'segment':
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(index, item)}
                  className="thaw-el thaw-segment"
                  style={frame(item)}
                >
                  {item.text}
                </button>
              );
            case 'display':
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(index, item)}
                  className="thaw-el thaw-display"
                  style={frame(item)}
                >
                  <span>{item.text}</span>
                </button>
              );
            case 'picture':
              return (
                // biome-ignore lint/a11y/useSemanticElements: a picture to choose, drawn as the app draws it
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={item.text}
                  onClick={() => choose(index, item)}
                  className="thaw-el thaw-picture"
                  style={frame(item)}
                >
                  <Captured item={item} />
                  <span style={{ top: item.drop }}>{item.text}</span>
                </button>
              );
            case 'tile':
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={item.label}
                  onClick={() => onInert(item.label ?? '')}
                  className="thaw-el thaw-tile"
                  style={frame(item)}
                >
                  {item.icon && <Sign icon={item.icon} />}
                </button>
              );
            case 'joined':
              return (
                <div key={key} className="thaw-el thaw-joined" style={frame(item, tint(item))}>
                  {item.seps?.map((left) => (
                    <i key={left} style={{ left }} />
                  ))}
                </div>
              );
            case 'nav':
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => (item.to ? onGo(item.to) : onInert(item.text ?? ''))}
                  className="thaw-el thaw-nav"
                  style={frame(item)}
                >
                  {item.text}
                  {typeof item.value === 'string' && <span>{item.value}</span>}
                </button>
              );
            case 'stepper': {
              const amount = typeof values[index] === 'number' ? (values[index] as number) : 0;
              const name = item.label || labelBefore(items, index);
              const step = (by: number) => {
                const next = (typeof item.value === 'number' ? item.value : 0) + amount + by;
                if (next >= (item.min ?? 0) && next <= (item.max ?? next))
                  onChange(index, amount + by, item);
              };
              return (
                <span key={key} className="thaw-el thaw-stepper" style={frame(item)}>
                  <button type="button" aria-label={`More: ${name}`} onClick={() => step(1)} />
                  <button type="button" aria-label={`Less: ${name}`} onClick={() => step(-1)} />
                </span>
              );
            }
            case 'slot':
              return (
                <div key={key} className="thaw-el" style={frame(item, { height: undefined })}>
                  {slots?.[item.name ?? '']?.(item)}
                </div>
              );
            case 'choice': {
              const options = item.options ?? [];
              const chosen = item.page
                ? tab
                : typeof values[index] === 'number'
                  ? (values[index] as number)
                  : (item.chosen ?? 0);
              const pick = (at: number) => (item.page ? setTab(at) : onChange(index, at, item));
              // The arrows move along the row, as in the app's own segmented controls.
              const arrows = (event: KeyboardEvent<HTMLDivElement>) => {
                const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
                if (!by) return;
                event.preventDefault();
                const next = (chosen + by + options.length) % options.length;
                pick(next);
                event.currentTarget.querySelectorAll('button')[next]?.focus();
              };
              const face = (option: ChoiceOption) =>
                option.icon ? (
                  <span className="thaw-tab-face">
                    <Sign icon={option.icon} />
                    <span className="thaw-tab-name">{option.text}</span>
                  </span>
                ) : (
                  option.text
                );
              const className = `thaw-el thaw-choice thaw-choice-${item.kind} ${item.page ? 'thaw-choice-page' : ''}`;
              return item.page ? (
                <div
                  key={key}
                  role="tablist"
                  aria-label={`${pane.name} sections`}
                  tabIndex={-1}
                  onKeyDown={arrows}
                  className={className}
                  style={frame(item)}
                >
                  {options.map((option, at) => (
                    <button
                      key={option.text}
                      type="button"
                      role="tab"
                      aria-selected={at === chosen}
                      tabIndex={at === chosen ? 0 : -1}
                      onClick={() => pick(at)}
                      className={`thaw-choice-option ${at === chosen ? 'thaw-chosen' : ''}`}
                      style={{ left: option.x, width: option.w }}
                    >
                      {face(option)}
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  key={key}
                  role="radiogroup"
                  aria-label={item.label || labelBefore(items, index)}
                  tabIndex={-1}
                  onKeyDown={arrows}
                  className={className}
                  style={frame(item)}
                >
                  {options.map((option, at) => (
                    // biome-ignore lint/a11y/useSemanticElements: a pill of a segmented control, drawn as the app draws it
                    <button
                      key={option.text}
                      type="button"
                      role="radio"
                      aria-checked={at === chosen}
                      tabIndex={at === chosen ? 0 : -1}
                      onClick={() => pick(at)}
                      className={`thaw-choice-option ${at === chosen ? 'thaw-chosen' : ''}`}
                      style={{ left: option.x, width: option.w }}
                    >
                      {face(option)}
                    </button>
                  ))}
                </div>
              );
            }
            case 'popup':
            case 'menu': {
              // A menu at the end of a row holds that row's choice, and is named for the row.
              // One that stands alone is a list of things to do, and keeps its own name.
              const row = labelBefore(items, index);
              const acts = item.t === 'menu' && !row;
              const name = (item.t === 'menu' && row) || item.label || row;
              const chosen =
                typeof values[index] === 'string' ? (values[index] as string) : item.text;
              return (
                <PopUp
                  key={key}
                  label={name}
                  options={optionsFor(name)}
                  chosen={chosen}
                  // The symbol is the captured choice's own, and goes when another is made.
                  icon={item.icon && chosen === item.text && <Sign icon={item.icon} />}
                  pull={item.t === 'menu'}
                  onChoose={(option) =>
                    acts || option.endsWith('…')
                      ? onInert(option.replace('…', ''))
                      : onChange(index, option, item)
                  }
                  onPress={() => onInert(name)}
                  style={place(item)}
                />
              );
            }
            case 'button': {
              const face = item.flat ? 'thaw-el thaw-flat' : button;
              const style = item.flat ? frame(item) : place(item);
              const href = about ? aboutLinks[item.text ?? ''] : undefined;
              if (href) {
                return (
                  <Go
                    key={key}
                    href={href}
                    className={`${face} flex items-center justify-center`}
                    style={style}
                  >
                    {item.text}
                  </Go>
                );
              }
              const inside = (
                <>
                  {item.icon && !on && <Sign icon={item.icon} />}
                  {on ? item.alt : item.text}
                  {item.chevron && <i className="thaw-chevron" />}
                </>
              );
              if (about && item.label === 'More about Thaw') {
                return (
                  <span key={key}>
                    <button
                      type="button"
                      aria-label={item.label}
                      aria-haspopup="menu"
                      aria-expanded={moreOpen}
                      onClick={() => setMoreOpen(!moreOpen)}
                      className={face}
                      style={style}
                    >
                      {inside}
                    </button>
                    {moreOpen && (
                      <Menu
                        label={item.label}
                        align="left"
                        rows={aboutMore.map(
                          (row) =>
                            row && {
                              label: row.label,
                              onPick: () =>
                                row.href.startsWith('/')
                                  ? router.push(row.href)
                                  : window.open(row.href, '_blank', 'noopener'),
                            },
                        )}
                        // Just under the button, from its left edge, in the pane's own points.
                        style={{ left: item.x, top: item.y + item.h + 2, marginTop: 0 }}
                        onClose={closeMore}
                      />
                    )}
                  </span>
                );
              }
              const checks = about && item.text === 'Check Now';
              // A button with a second name turns on, and off again unless it is one that stays.
              const press = () => {
                if (checks) checkNow();
                else if (item.alt && !(on && item.once)) onChange(index, !on, item);
                else onInert((on ? item.alt : item.text) || item.label || '');
              };
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={item.text ? undefined : item.label}
                  aria-pressed={item.alt && !item.once ? on : undefined}
                  disabled={item.off || (checks && check === 'checking')}
                  onClick={press}
                  className={face}
                  style={style}
                >
                  {inside}
                </button>
              );
            }
            case 'iconbutton':
            case 'item': {
              const href = about ? aboutLinks[item.label ?? ''] : undefined;
              if (href) {
                return (
                  <Go
                    key={key}
                    href={href}
                    label={item.label}
                    className="thaw-el thaw-iconbutton"
                    style={frame(item)}
                  >
                    <Captured item={item} />
                  </Go>
                );
              }
              if (about && item.label === 'Copy version information') {
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={copied ? 'Copied' : item.label}
                    title={
                      copied ? 'Copied' : 'Copy the version, build and commit for a bug report'
                    }
                    onClick={copyVersion}
                    className={`thaw-el thaw-iconbutton ${copied ? 'thaw-copied' : ''}`}
                    style={frame(item)}
                  >
                    <Captured item={item} />
                  </button>
                );
              }
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={item.label}
                  title={item.t === 'item' ? item.label : undefined}
                  onClick={() => onInert(item.label ?? '')}
                  className={`thaw-el ${item.t === 'item' ? 'thaw-item' : 'thaw-iconbutton'}`}
                  style={frame(item)}
                >
                  <Captured item={item} />
                </button>
              );
            }
            case 'image':
              return (
                <div
                  key={key}
                  title={item.label || undefined}
                  className="thaw-el"
                  style={frame(item, { borderRadius: item.round, overflow: 'hidden' })}
                >
                  <Captured item={item} />
                </div>
              );
            case 'slider':
              return (
                <Slider
                  key={key}
                  item={item}
                  label={item.label || labelBefore(items, index)}
                  value={
                    typeof values[index] === 'number'
                      ? (values[index] as number)
                      : typeof item.value === 'number'
                        ? item.value
                        : 0
                  }
                  onChange={(value) => onChange(index, value, item)}
                />
              );
            case 'field':
              return (
                <span key={key}>
                  <input
                    aria-label={item.label || item.placeholder || labelBefore(items, index)}
                    placeholder={item.placeholder}
                    value={
                      typeof values[index] === 'string'
                        ? (values[index] as string)
                        : (item.text ?? '')
                    }
                    onChange={(event) => onChange(index, event.target.value, item)}
                    className="thaw-el thaw-field"
                    style={frame(item, { paddingLeft: item.icon ? item.icon.w + 14 : undefined })}
                  />
                  {item.icon && (
                    <span
                      className="thaw-el thaw-field-sign"
                      style={{ left: item.x + 8, top: item.y, height: item.h }}
                    >
                      <Sign icon={item.icon} />
                    </span>
                  )}
                </span>
              );
            case 'plain':
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onInert(item.text ?? '')}
                  className="thaw-el thaw-plain"
                  style={frame(item, {
                    fontSize: fontSize(Math.min(item.h, 16)),
                    lineHeight: `${item.h}px`,
                    width: 'max-content',
                  })}
                >
                  {item.icon && <Sign icon={item.icon} />}
                  {item.text}
                </button>
              );
            case 'symbol':
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={item.label}
                  onClick={() => onInert(item.label ?? '')}
                  className="thaw-el thaw-symbol"
                  style={frame(item)}
                >
                  {item.text}
                </button>
              );
            case 'link': {
              const href = about ? aboutLinks[item.text ?? ''] : undefined;
              const style = frame(item, {
                fontSize: fontSize(item.h),
                lineHeight: `${item.h}px`,
                width: 'max-content',
              });
              return href ? (
                <Go key={key} href={href} className="thaw-el thaw-link" style={style}>
                  {item.text}
                </Go>
              ) : (
                <button
                  key={key}
                  type="button"
                  onClick={() => onInert(item.text ?? '')}
                  className="thaw-el thaw-link"
                  style={style}
                >
                  {item.text}
                </button>
              );
            }
            case 'disclosure':
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onInert(item.text ?? '')}
                  className="thaw-el thaw-disclosure"
                  style={frame(item, { width: 'max-content' })}
                >
                  {item.text}
                </button>
              );
            case 'appicon':
              return (
                <Image
                  key={key}
                  src={products.thaw.icon}
                  alt=""
                  width={96}
                  className="thaw-el"
                  style={frame(item, { filter: 'none' })}
                />
              );
            default:
              return null;
          }
        })}
      </div>
    </div>
  );
}

/** A switch carries no name of its own: it takes the label of the row it ends. */
export function labelBefore(items: PaneItem[], index: number) {
  const item = items[index];
  const label = items.find(
    (other) => other.t === 'text' && Math.abs(other.y + other.h / 2 - (item.y + item.h / 2)) < 6,
  );
  return label?.text ?? '';
}

/** The knob's width, which the track keeps clear at each end. */
const knob = 20;

/** Thaw's slider: a thin track filled up to a white knob. Its value is written beside it. */
function Slider({
  item,
  label,
  value,
  onChange,
}: {
  item: PaneItem;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const min = item.min ?? 0;
  const max = item.max ?? 1;
  const whole = max - min > 2;

  function set(event: PointerEvent<HTMLDivElement>) {
    const box = trackRef.current?.getBoundingClientRect();
    if (!box) return;
    // The window is drawn scaled, so the knob's share of the track is taken from its width.
    const half = (knob / 2 / item.w) * box.width;
    const part = Math.min(
      1,
      Math.max(0, (event.clientX - box.left - half) / (box.width - 2 * half)),
    );
    const next = min + part * (max - min);
    onChange(whole ? Math.round(next) : Math.round(next * 100) / 100);
  }

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        set(event);
      }}
      onPointerMove={(event) => {
        if (event.buttons === 1) set(event);
      }}
      onKeyDown={(event) => {
        const step = whole ? 1 : (max - min) / 20;
        if (event.key === 'ArrowRight') onChange(Math.min(max, value + step));
        if (event.key === 'ArrowLeft') onChange(Math.max(min, value - step));
      }}
      className={`thaw-el thaw-slider ${item.reversed ? 'thaw-slider-reversed' : ''} ${
        item.bare ? 'thaw-slider-bare' : ''
      }`}
      style={frame(item, {
        '--part': (value - min) / (max - min || 1),
        '--ticks': item.ticks,
      } as CSSProperties)}
    >
      <i />
      {item.ticks && <u />}
      <b />
    </div>
  );
}
