'use client';

import './floe-window.css';
import {
  Book,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Code,
  Copy,
  Ellipsis,
  FileSearch,
  Hand,
  Languages,
  type LucideIcon,
  MapIcon,
  MessageCircleQuestionMark,
  Minus,
  PanelLeft,
  Plus,
  Search,
  SquarePlay,
  SquareTerminal,
} from 'lucide-react';
import Image from 'next/image';
import {
  type HTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { IntentLink as Link } from '@/components/intent-link';
import { products, repoUrl, links as siteLinks } from '@/lib/shared';
import {
  ActionGroup,
  Badge,
  Checkbox,
  HotkeyRecorder,
  hotkeyText,
  Pills,
  Tabs,
} from './floe-controls';
import {
  actionKey,
  actionKinds,
  apps,
  automaticUpdates,
  build,
  defaultFloeData,
  directions,
  enabledKey,
  type FallbackChoice,
  fallbackChoices,
  fallbackOrder,
  isSubmenu,
  type Page,
  pages,
  type Row,
  type Section,
  type Value,
} from './floe-pages';
import {
  checkedAt,
  checkTiming,
  type FloeData,
  type FloeSettings,
  floeLook,
  type Hotkey,
  type Quicklink,
  type Snippet,
} from './model';
import { schemeMarks, schemeOf, themes } from './scheme';
import {
  Alert,
  type AlertButton,
  dim,
  divided,
  Field,
  glass,
  group,
  Menu,
  PopUp,
  pushDefault,
  push as pushFace,
  ring,
  Sheet,
  Switch,
  TrafficLights,
} from './thaw-ui';

const floeRepo = repoUrl('floe');
// Where the app's own links lead (FloeLinks in its Info.plist).
const links = {
  discord: siteLinks.discord,
  raycastExtensions: 'https://github.com/raycast/extensions',
  sponsor: 'https://github.com/sponsors/diazdesandi',
  thaw: repoUrl('thaw'),
  // The app opens its Acknowledgements window, which is this file drawn as a page.
  credits: `${floeRepo}/blob/${products.floe.branch}/CREDITS.md`,
  // What Floe can reach, which the app's Privacy page opens on this site.
  trust: '/floe/trust',
};

/** A push button at the size Floe's forms set theirs. */
const push = `${pushFace} px-2.5 py-[3px] text-[12px]`;
const mono = { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' };
const red = 'text-[#d92d20] dark:text-[#ff6961]';
/** The box an alias is typed in beside a command or an app: 90 points wide, as the app's. */
const aliasBox = `h-6 w-[90px] rounded-[6px] bg-(--push) px-1.5 select-text placeholder:text-(--dim) ${ring}`;

/** The heading over a group of settings. */
function GroupTitle({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 px-2.5 text-[13px] font-bold">{children}</h3>;
}

// Lucide's nearest to the SF Symbols the built-in quicklinks use. A symbol typed into the
// editor that is not one of these draws nothing, as a name SF Symbols does not have would.
const symbols: Record<string, LucideIcon> = {
  magnifyingglass: Search,
  'magnifyingglass.circle': Search,
  'chevron.left.forwardslash.chevron.right': Code,
  'play.rectangle': SquarePlay,
  book: Book,
  map: MapIcon,
  translate: Languages,
};

/** The orange tile a quicklink is shown on (QuicklinkTile). */
function QuicklinkTile({ symbol }: { symbol: string }) {
  const Icon = symbols[symbol];
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-linear-to-b from-[#ffad42] to-[#ff9500] text-white">
      {Icon && <Icon aria-hidden className="size-3" />}
    </span>
  );
}

// The symbols of Floe's own fallbacks, as their rows in the search have them.
const fallbackIcons: Record<string, LucideIcon> = {
  shell: SquareTerminal,
  'search-files': FileSearch,
  'ask-ai': MessageCircleQuestionMark,
};

/** A fallback as the Fallbacks page lists it: its row in the search over what kind it is. */
function FallbackLabel({ choice }: { choice: FallbackChoice }) {
  const Icon = fallbackIcons[choice.id];
  return (
    <>
      {choice.quicklink ? (
        <QuicklinkTile symbol={choice.quicklink.symbol} />
      ) : (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-(--push)">
          {Icon && <Icon aria-hidden className="size-3.5 opacity-70" />}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate">{choice.title}</p>
        <p className={`text-[10px] leading-[13px] ${dim}`}>{choice.kind}</p>
      </div>
    </>
  );
}

/** Why a quicklink cannot be saved yet, in the app's words; null when it can. */
function quicklinkProblem(draft: Quicklink, all: Quicklink[]) {
  const keyword = draft.keyword.trim();
  if (!draft.name.trim()) return 'Enter a name.';
  if (!keyword) return 'Enter a keyword.';
  if (/\s/.test(keyword)) return 'Keywords cannot contain spaces.';
  if (all.some((link) => link.id !== draft.id && link.keyword === keyword)) {
    return 'That keyword is already used.';
  }
  if (!/^[a-z][a-z0-9+.-]*:/i.test(draft.url)) return 'Enter a URL with a scheme, like https://.';
  return null;
}

/** Why a snippet's keyword cannot be used, in the app's words; null when it can. */
function keywordProblem(draft: Snippet, all: Snippet[]) {
  const keyword = draft.keyword.trim();
  if (keyword.length < 2) return 'Keywords need at least 2 characters.';
  if (/\s/.test(keyword)) return 'Keywords can’t contain spaces.';
  if (all.some((snippet) => snippet.id !== draft.id && snippet.keyword === keyword)) {
    return 'Another snippet uses that keyword.';
  }
  return null;
}

/** An object with its keys in order all the way down, as the app writes its export. */
function sorted(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sorted);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, inner]) => [key, sorted(inner)]),
    );
  }
  return value;
}

function isHotkey(value: unknown): value is Hotkey {
  const hotkey = value as Hotkey | null;
  return (
    !!hotkey &&
    typeof hotkey === 'object' &&
    typeof hotkey.code === 'string' &&
    typeof hotkey.label === 'string' &&
    [hotkey.control, hotkey.option, hotkey.shift, hotkey.command].every(
      (held) => typeof held === 'boolean',
    )
  );
}

const sameHotkey = (a: Hotkey | undefined, b: Hotkey | undefined) =>
  a === b || (!!a && !!b && hotkeyText(a) === hotkeyText(b) && a.code === b.code);

/** Every row of some sections, the folded ones among them. */
function allRows(sections: Section[]): Row[] {
  const unfold = (row: Row): Row[] => (row.kind === 'fold' ? row.rows.flatMap(unfold) : [row]);
  return sections.flatMap((section) => section.rows.flatMap(unfold));
}

// What the app keeps in the Keychain, and so leaves out of an export.
const secrets = allRows(pages.flatMap((page) => page.sections ?? [])).flatMap((row) =>
  row.kind === 'field' && row.secret ? [row.id] : [],
);

type OpenSheet =
  | { kind: 'quicklink'; draft: Quicklink; isNew: boolean }
  | { kind: 'snippet'; draft: Snippet; isNew: boolean };

interface OpenAlert {
  title: string;
  message?: string;
  buttons: AlertButton[];
}

interface FloeWindowProps {
  /** The whole window's size against its real one: less on a small desktop, more with larger text. */
  scale: number;
  /** The window's height in its own points, where the desktop has no room for all of it. */
  height: number;
  /** Spread on the strip the window is dragged by. */
  dragProps: HTMLAttributes<HTMLDivElement>;
  /** The page shown, which the desktop keeps so a closed window reopens where it was left. */
  pageId: string;
  onPage: (id: string) => void;
  settings: FloeSettings;
  onChange: (id: string, value: Value) => void;
  data: FloeData;
  onData: (change: (current: FloeData) => FloeData) => void;
  /** Called for a control that has nothing behind it here, with its name. */
  onInert: (name: string) => void;
  /** Says a line of its own in the same place. */
  onNotice: (message: string) => void;
  onClose: () => void;
  onMinimize: () => void;
}

/**
 * Floe's settings window, written from the source of Floe 0.8.0: 820 by 560 with a sidebar
 * of 220 that has the search field and the pages under their headings, the page's name
 * alone in the toolbar, the same grouped forms Thaw's settings use, and every page, tab,
 * name and line of help the app has. What Appearance sets is what the launcher on this
 * desktop wears, and the lists edited here are the ones the launcher searches.
 */
export function FloeWindow({
  scale,
  height,
  dragProps,
  pageId,
  onPage,
  settings,
  onChange,
  data,
  onData,
  onInert,
  onNotice,
  onClose,
  onMinimize,
}: FloeWindowProps) {
  const page = pages.find((entry) => entry.id === pageId) ?? pages[0];
  // The toolbar's first button slides the sidebar away and back, as a split view's does.
  const [sidebarShown, setSidebarShown] = useState(true);
  const [sheet, setSheet] = useState<OpenSheet | null>(null);
  const [alert, setAlert] = useState<OpenAlert | null>(null);
  const closeAlert = useCallback(() => setAlert(null), []);

  // The tab each page is on, and the folded rows that have been opened.
  const [tabs, setTabs] = useState<Record<string, string>>({});
  const [unfolded, setUnfolded] = useState<Record<string, boolean>>({});
  // Actions: the kind of result whose actions are shown.
  const [actionKind, setActionKind] = useState(actionKinds[0].name);
  // Applications: what is typed in its filter, and the app picked from its list.
  const [filter, setFilter] = useState('');
  const [selectedApp, setSelectedApp] = useState<string | null>(null);
  // Extension Store: what is typed, which extensions are listed, and how.
  const [storeSearch, setStoreSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('All');
  const [storeLayout, setStoreLayout] = useState('Icons');
  // Privacy: a Forget Them has done its work until the page is opened again.
  const [forgot, setForgot] = useState<Record<string, boolean>>({});
  // About: the copy button's tick, the check for updates, and the "more" menu.
  const [copied, setCopied] = useState(false);
  const [check, setCheck] = useState<'idle' | 'checking' | 'answered'>('idle');
  const [moreOpen, setMoreOpen] = useState(false);
  const closeMore = useCallback(() => setMoreOpen(false), []);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (run: () => void, after: number) => {
    timers.current.push(setTimeout(run, after));
  };
  const fileRef = useRef<HTMLInputElement>(null);

  function goTo(id: string) {
    setForgot({});
    onPage(id);
  }

  function setHotkey(id: string, hotkey: Hotkey | undefined) {
    // A direction left without keys brings the arrows back, as in the app.
    if (!hotkey && directions.includes(id)) onChange('arrows', true);
    onData((current) => {
      const hotkeys = { ...current.hotkeys };
      if (hotkey) hotkeys[id] = hotkey;
      else delete hotkeys[id];
      return { ...current, hotkeys };
    });
  }

  function setAlias(id: string, alias: string) {
    onData((current) => {
      const aliases = { ...current.aliases };
      if (alias) aliases[id] = alias;
      else delete aliases[id];
      return { ...current, aliases };
    });
  }

  function toggle(id: string) {
    const on = settings[id] !== true;
    onChange(id, on);
    // Switching the history off forgets what it held, as the app does.
    if (id === 'history' && !on) onData((current) => ({ ...current, searches: [] }));
  }

  /** A switch that is on until it is switched off, as a command and an action's place are. */
  const isOn = (key: string) => settings[key] !== false;

  // ---- Your Settings: the export is a file the browser saves, the import one it reads. ----

  function exportSettings() {
    const { open, ...commandHotkeys } = data.hotkeys;
    const kept = Object.fromEntries(
      Object.entries(settings).filter(([id]) => !secrets.includes(id)),
    );
    const archive = sorted({
      version: 1,
      exportedAt: new Date().toISOString(),
      settings: { ...kept, aliases: data.aliases, commandHotkeys, toggleHotkey: open ?? null },
      extensionPreferences: {},
      secretKeys: {},
    });
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' }),
    );
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Floe Settings.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importSettings(file: File) {
    const failed = (message: string) =>
      setAlert({ title: 'Couldn’t transfer settings', message, buttons: [{ label: 'OK' }] });
    let archive: Record<string, unknown> | null = null;
    try {
      archive = JSON.parse(await file.text());
    } catch {
      // Not JSON at all: said below, as any file that is not an export.
    }
    const incoming = archive?.settings;
    if (
      !archive ||
      typeof archive.version !== 'number' ||
      !incoming ||
      typeof incoming !== 'object'
    ) {
      failed('This file isn’t a Floe settings export.');
      return;
    }
    if (archive.version > 1) {
      failed('This file was exported by a newer version of Floe.');
      return;
    }
    const stored = incoming as Record<string, unknown>;
    const aliases = Object.fromEntries(
      Object.entries((stored.aliases as object | undefined) ?? {}).filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string',
      ),
    );
    const hotkeys = Object.fromEntries(
      Object.entries((stored.commandHotkeys as object | undefined) ?? {}).filter(
        (entry): entry is [string, Hotkey] => isHotkey(entry[1]),
      ),
    );
    if (isHotkey(stored.toggleHotkey)) hotkeys.open = stored.toggleHotkey;
    const favorites = Array.isArray(stored.favorites) ? stored.favorites.length : 0;
    const extensions = Object.keys((archive.extensionPreferences as object | undefined) ?? {});

    setAlert({
      title: 'Replace your settings?',
      message:
        'Aliases, hotkeys, favorites and appearance are replaced by the file’s. Passwords aren’t included in exports, and what you allowed on this Mac stays as it is.',
      buttons: [
        {
          label: 'Replace',
          kind: 'destructive',
          onPick() {
            // Only settings this window has, and only values of the kind they hold.
            for (const [id, value] of Object.entries(settings)) {
              const next = stored[id];
              if (typeof next === typeof value) onChange(id, next as Value);
            }
            onData((current) => ({ ...current, aliases, hotkeys }));
            // After this alert has closed, so the next one is not closed with it.
            later(
              () =>
                setAlert({
                  title: 'Settings imported',
                  message: `${Object.keys(aliases).length} aliases, ${Object.keys(hotkeys).length} hotkeys, ${favorites} favorites, preferences for ${extensions.length} extensions.`,
                  buttons: [{ label: 'OK', kind: 'default' }],
                }),
              0,
            );
          },
        },
        { label: 'Cancel' },
      ],
    });
  }

  type ButtonsRow = Row & { kind: 'buttons' };

  /** What a button in a form does, by the name on it. */
  function press(name: string, row: ButtonsRow) {
    if (name === 'Export…') exportSettings();
    else if (name === 'Import…') fileRef.current?.click();
    else if (name === 'Forget Them') {
      if (row.label === 'Remembered searches') {
        onData((current) => ({ ...current, searches: [] }));
      }
      setForgot((current) => ({ ...current, [row.label]: true }));
    } else if (name === 'Restore Defaults') {
      // Each shortcut goes back to the keys Floe gives it, or to none where it gives none,
      // and Floe gives the directions none, so restoring them is the arrows again.
      if (row.restores?.some((id) => directions.includes(id))) onChange('arrows', true);
      onData((current) => {
        const hotkeys = { ...current.hotkeys };
        for (const id of row.restores ?? []) {
          const standard = defaultFloeData.hotkeys[id];
          if (standard) hotkeys[id] = standard;
          else delete hotkeys[id];
        }
        return { ...current, hotkeys };
      });
    }
    // The rest reach into the Mac itself: Finder, a file on disk, a permission, iCloud.
    else if (name === 'Show in Finder') onInert(`Showing the ${row.label} in Finder`);
    else if (name === 'Show Log Files in Finder') onInert('Showing the log files in Finder');
    else if (name === 'New Script') onInert('Writing a script to the Scripts folder');
    else if (name === 'Grant Access') onInert(`Granting ${row.label}`);
    else if (name === 'Show Welcome') onInert('The welcome window');
    else onInert(name.replace('…', ''));
  }

  /** Whether a button has nothing to do yet, as the app works it out. */
  function idle(name: string, row: ButtonsRow) {
    if (name === 'Forget Them') {
      const kept = row.label === 'Remembered searches' ? settings.history : settings.receipts;
      return kept !== true || forgot[row.label] === true;
    }
    if (name === 'Restore Defaults') {
      return (row.restores ?? []).every((id) =>
        sameHotkey(data.hotkeys[id], defaultFloeData.hotkeys[id]),
      );
    }
    return false;
  }

  function control(row: Row): ReactNode {
    switch (row.kind) {
      case 'toggle':
        return (
          <Switch
            on={settings[row.id] === true}
            label={row.label}
            onChange={() => toggle(row.id)}
          />
        );
      case 'picker':
        return (
          <PopUp
            label={row.label}
            options={row.more ? [...row.options, null, ...row.more] : row.options}
            chosen={String(settings[row.id])}
            onChoose={(option) => {
              // What is under the divider would open a panel of the Mac's.
              if (row.more?.includes(option)) {
                onInert(`Choosing another ${row.label.toLowerCase()}`);
              } else onChange(row.id, option);
            }}
          />
        );
      case 'segmented':
        return (
          <Pills
            label={row.label}
            options={row.options}
            chosen={String(settings[row.id])}
            onChoose={(option) => onChange(row.id, option)}
          />
        );
      case 'hotkey':
        return (
          <HotkeyRecorder
            label={row.label}
            value={data.hotkeys[row.id]}
            onChange={(hotkey) => setHotkey(row.id, hotkey)}
          />
        );
      case 'buttons':
        return (
          <span className="flex gap-2">
            {row.buttons.map((name) => (
              <button
                key={name}
                type="button"
                disabled={idle(name, row)}
                onClick={() => press(name, row)}
                className={push}
              >
                {name}
              </button>
            ))}
          </span>
        );
      case 'value':
        if (row.badge) return <Badge green>{row.badge}</Badge>;
        return row.text ? <span className={dim}>{row.text}</span> : null;
      case 'field':
        return (
          <input
            aria-label={row.label}
            type={row.secret ? 'password' : 'text'}
            value={String(settings[row.id] ?? '')}
            placeholder={row.placeholder}
            onChange={(event) => onChange(row.id, event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className={`w-[270px] rounded-[5px] bg-transparent px-1.5 py-0.5 text-right select-text placeholder:text-black/55 dark:placeholder:text-white/50 ${ring}`}
          />
        );
      case 'slider': {
        const value = Number(settings[row.id] ?? row.min);
        return (
          <span className={`flex items-center gap-2 text-[11px] ${dim}`}>
            {row.from}
            <input
              type="range"
              min={row.min}
              max={row.max}
              step={row.step}
              aria-label={row.label}
              aria-valuetext={row.from ? `${Math.round(value * 100)}%` : row.says(value)}
              value={value}
              onChange={(event) => onChange(row.id, Number(event.target.value))}
              className="w-40 accent-(--accent)"
            />
            <span className="min-w-9 tabular-nums">{row.says(value)}</span>
          </span>
        );
      }
      default:
        return null;
    }
  }

  /** One of Floe's own commands: its name, its alias, its hotkey, and whether it is enabled. */
  function commandLine(row: Row & { kind: 'command' }) {
    const enabled = isOn(enabledKey(row.id));
    return (
      <div key={row.id} className="flex min-h-[37px] items-center gap-2 py-1.5">
        <p className={`min-w-0 flex-1 truncate ${enabled ? '' : dim}`}>{row.label}</p>
        <input
          aria-label={`Alias for ${row.label}`}
          value={data.aliases[row.id] ?? ''}
          placeholder="Alias"
          onChange={(event) => setAlias(row.id, event.target.value)}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className={aliasBox}
        />
        <HotkeyRecorder
          label={`Hotkey for ${row.label}`}
          value={data.hotkeys[row.id]}
          onChange={(hotkey) => setHotkey(row.id, hotkey)}
        />
        <Checkbox
          on={enabled}
          label={`${row.label}, Enabled`}
          title={
            row.label === 'Clipboard History'
              ? 'Off, Clipboard History is left out of the launcher with its keyword and hotkey, and Floe stops recording what you copy.'
              : 'A command that is off is left out of the launcher with its keyword and hotkey.'
          }
          onChange={() => onChange(enabledKey(row.id), !enabled)}
        />
      </div>
    );
  }

  function line(row: Row): ReactNode {
    if (row.kind === 'note') {
      return (
        <p key={row.text} className={`py-2 leading-[16px] ${dim}`}>
          {row.text}
        </p>
      );
    }
    if (row.kind === 'command') return commandLine(row);
    if (row.kind === 'fold') {
      const open = unfolded[row.label] === true;
      return (
        <div key={row.label} className={open ? divided : ''}>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setUnfolded((current) => ({ ...current, [row.label]: !open }))}
            className={`flex min-h-[37px] w-full items-center gap-1.5 rounded-[5px] text-left ${ring}`}
          >
            <ChevronRight
              aria-hidden
              className={`size-3.5 opacity-60 transition-transform duration-150 motion-reduce:transition-none ${
                open ? 'rotate-90' : ''
              }`}
            />
            {row.label}
          </button>
          {open && row.rows.map(line)}
        </div>
      );
    }
    const off = row.off?.(settings, data) === true;
    const told = row.kind === 'value' ? row.told?.(settings) : undefined;
    const detail = told ?? ('detail' in row ? row.detail : undefined);
    const bare = row.kind === 'buttons' && !row.label;
    return (
      <div
        key={row.label + row.kind}
        inert={off}
        className={`flex min-h-[37px] items-center gap-6 py-2 ${bare ? '' : 'justify-between'} ${
          off ? 'opacity-(--dimmed)' : ''
        }`}
      >
        {!bare && (
          <div className="min-w-0">
            <p className="flex items-center gap-1.5">
              {row.label}
              {row.kind === 'buttons' && row.tag && <Badge>{row.tag}</Badge>}
            </p>
            {row.kind === 'buttons' && row.path && (
              <p className="mt-0.5 text-[12px]" style={mono}>
                {row.path}
              </p>
            )}
            {detail && <p className={`mt-0.5 text-[11px] leading-[14px] ${dim}`}>{detail}</p>}
          </div>
        )}
        <div className="shrink-0">{control(row)}</div>
      </div>
    );
  }

  function form(sections: Section[]) {
    return sections.map((section) => (
      <section key={section.title ?? 'untitled'} className="mb-5">
        {section.title && <GroupTitle>{section.title}</GroupTitle>}
        <div className={`${group} ${divided} px-2.5`}>
          {section.rows.filter((row) => !row.when || row.when(settings)).map(line)}
        </div>
        {section.footer && (
          <p className={`mt-1.5 px-2.5 text-[11px] leading-[14px] ${dim}`}>{section.footer}</p>
        )}
      </section>
    ));
  }

  /**
   * A page's groups: those that are on no tab, then its tabs and the groups of the one
   * chosen. `between` is what a page has of its own over the tabs.
   */
  function pane(shown: Page, between?: ReactNode) {
    const sections = shown.sections ?? [];
    if (!shown.tabs) return form(sections);
    const tab = tabs[shown.id] ?? shown.tabs[0].name;
    return (
      <>
        {between}
        {form(sections.filter((section) => !section.tab))}
        <Tabs
          label={`${shown.name} sections`}
          tabs={shown.tabs}
          chosen={tab}
          onChoose={(next) => setTabs((current) => ({ ...current, [shown.id]: next }))}
        />
        {form(sections.filter((section) => section.tab === tab))}
      </>
    );
  }

  // What the toolbar has at its far end on the pages that put a control there.
  let tools: ReactNode = null;
  // The pages that are not plain forms.
  let body: ReactNode;
  if (page.id === 'actions') {
    const kind = actionKinds.find((entry) => entry.name === actionKind) ?? actionKinds[0];
    const order = data.actionOrder[kind.name] ?? kind.actions;
    const primaryKey = `primary:${kind.name}`;
    // One place up or down in the menu's order.
    const move = (action: string, by: number) =>
      onData((current) => {
        const next = [...(current.actionOrder[kind.name] ?? kind.actions)];
        const from = next.indexOf(action);
        if (from < 0 || !next[from + by]) return current;
        [next[from], next[from + by]] = [next[from + by], next[from]];
        return { ...current, actionOrder: { ...current.actionOrder, [kind.name]: next } };
      });
    body = (
      <>
        <section className="mb-5">
          <GroupTitle>Actions on Results</GroupTitle>
          <div className={`${group} ${divided} px-2.5`}>
            <div className="flex min-h-[37px] items-center justify-between gap-6 py-2">
              <p>Results</p>
              <Pills
                label="Results"
                options={actionKinds.map((entry) => entry.name)}
                chosen={kind.name}
                onChoose={setActionKind}
              />
            </div>
            <div className="flex min-h-[37px] items-center justify-between gap-6 py-2">
              <div className="min-w-0">
                <p>Primary Action</p>
                <p className={`mt-0.5 text-[11px] leading-[14px] ${dim}`}>
                  {kind.name === 'Apps'
                    ? 'Return and an app’s hotkey run it. Where it can’t run, such as Quit on an app that isn’t running, Return opens the app, and its hotkey opens it, or hides it if it’s in front.'
                    : 'Return runs it. Where it can’t, Return opens the result instead.'}
                </p>
              </div>
              <PopUp
                label="Primary Action"
                options={[kind.primary, ...order.filter((action) => !isSubmenu(action))]}
                chosen={String(settings[primaryKey] ?? kind.primary)}
                onChoose={(option) => onChange(primaryKey, option)}
                className="shrink-0"
              />
            </div>
          </div>
        </section>
        <section className="mb-5">
          <GroupTitle>Actions Menu</GroupTitle>
          <div className={`${group} ${divided} px-2.5`}>
            <p className={`py-2 leading-[16px] ${dim}`}>
              The menu lists actions in this order. Keys run an action while a result of this kind
              is selected. Floe gives some actions keys, which you can change or clear; keys you
              choose need Command. An action left out of the menu keeps its keys.
            </p>
            {order.map((action, index) => {
              const key = actionKey(kind.name, action);
              return (
                <div key={key} className="flex min-h-[37px] items-center gap-2 py-1.5">
                  <p className="min-w-0 flex-1 truncate">{action}</p>
                  {/* A submenu does nothing itself, so there is nothing for keys to run. */}
                  {!isSubmenu(action) && (
                    <HotkeyRecorder
                      label={`Keys for ${action}`}
                      value={data.hotkeys[key]}
                      onChange={(hotkey) => setHotkey(key, hotkey)}
                    />
                  )}
                  <Switch
                    on={isOn(key)}
                    label={`${action}, Show in the Actions menu`}
                    onChange={() => onChange(key, !isOn(key))}
                  />
                  <ActionGroup
                    actions={[
                      {
                        label: `Move ${action} Up`,
                        icon: ChevronUp,
                        disabled: index === 0,
                        onPress: () => move(action, -1),
                      },
                      {
                        label: `Move ${action} Down`,
                        icon: ChevronDown,
                        disabled: index === order.length - 1,
                        onPress: () => move(action, 1),
                      },
                    ]}
                  />
                </div>
              );
            })}
          </div>
        </section>
      </>
    );
  } else if (page.id === 'applications') {
    const shown = apps.filter((name) => name.toLowerCase().includes(filter.trim().toLowerCase()));
    const icon = (name: string) =>
      name === 'Thaw' || name === 'Floe' ? (
        <Image
          src={name === 'Thaw' ? products.thaw.icon : products.floe.icon}
          alt=""
          width={96}
          className="size-5"
        />
      ) : (
        <span className="size-5 shrink-0 rounded-[5px] bg-black/[0.12] dark:bg-white/[0.16]" />
      );
    body = (
      <>
        {pane(page)}
        <section className="mb-5">
          <label className={`${group} flex h-[37px] items-center gap-2 px-2.5`}>
            <Search aria-hidden className={`size-3.5 shrink-0 ${dim}`} />
            <input
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter applications"
              aria-label="Filter applications"
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent outline-none select-text placeholder:text-(--dim)"
            />
          </label>
          <p className={`mt-1.5 px-2.5 text-[11px] leading-[14px] ${dim}`}>
            Click an app to give it an alias or a hotkey. A hotkey runs the Primary Action chosen
            for apps in Settings › Actions. With none chosen, or one that can’t run, it opens the
            app, or hides it if it’s already in front.
          </p>
        </section>
        <section className="mb-5">
          <ul className={`${group} ${divided} px-1`}>
            {shown.map((name) =>
              name === selectedApp ? (
                // The row that was clicked is the editor: its alias and its hotkey, in place.
                <li
                  key={name}
                  className="flex min-h-[37px] items-center gap-2 rounded-[6px] bg-(--selected) px-1.5 py-1.5"
                >
                  {icon(name)}
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  <input
                    aria-label={`Alias for ${name}`}
                    value={data.aliases[name] ?? ''}
                    placeholder="Alias"
                    onChange={(event) => setAlias(name, event.target.value)}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className={aliasBox}
                  />
                  <HotkeyRecorder
                    label={`Hotkey for ${name}`}
                    value={data.hotkeys[name]}
                    onChange={(hotkey) => setHotkey(name, hotkey)}
                  />
                </li>
              ) : (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => setSelectedApp(name)}
                    className={`flex min-h-[37px] w-full items-center gap-2 rounded-[6px] px-1.5 text-left ${ring}`}
                  >
                    {icon(name)}
                    <span className="min-w-0 flex-1 truncate">{name}</span>
                    {data.aliases[name] && (
                      <kbd className="rounded-[5px] bg-black/[0.08] px-1.5 py-[2px] font-sans text-[11px] dark:bg-white/[0.12]">
                        {data.aliases[name]}
                      </kbd>
                    )}
                    {data.hotkeys[name] && (
                      <span className={`tabular-nums ${dim}`}>
                        {hotkeyText(data.hotkeys[name])}
                      </span>
                    )}
                  </button>
                </li>
              ),
            )}
            {shown.length === 0 && (
              <li className="flex flex-col items-center gap-1 px-6 py-10 text-center">
                <Search aria-hidden className={`mb-1 size-8 ${dim}`} />
                <p className="text-[15px] font-bold">No Results for “{filter.trim()}”</p>
                <p className={`text-[11px] ${dim}`}>Check the spelling or try a new search.</p>
              </li>
            )}
          </ul>
        </section>
      </>
    );
  } else if (page.id === 'quicklinks') {
    body = (
      <section className="mb-5">
        <GroupTitle>Quicklinks</GroupTitle>
        <div className={`${group} ${divided} px-2.5`}>
          {data.quicklinks.length === 0 && (
            <p className={`flex h-[37px] items-center ${dim}`}>No quicklinks yet.</p>
          )}
          {data.quicklinks.map((link) => (
            <div key={link.id} className="flex items-center gap-2.5 py-2">
              <QuicklinkTile symbol={link.symbol} />
              <div className="min-w-0 flex-1">
                <p>{link.name}</p>
                <p className={`text-[10px] leading-[13px] ${dim}`}>{link.keyword}</p>
                <p className={`truncate text-[10px] leading-[13px] ${dim}`}>{link.url}</p>
              </div>
              <button
                type="button"
                aria-label={`Edit ${link.name}`}
                onClick={() => setSheet({ kind: 'quicklink', draft: link, isNew: false })}
                className={push}
              >
                Edit
              </button>
            </div>
          ))}
          <div className="flex h-[37px] items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setSheet({
                  kind: 'quicklink',
                  isNew: true,
                  draft: {
                    id: Date.now(),
                    name: '',
                    keyword: '',
                    url: 'https://',
                    isFallback: false,
                    symbol: 'magnifyingglass',
                  },
                })
              }
              className={push}
            >
              New Quicklink
            </button>
            <button
              type="button"
              onClick={() => onInert('Importing from Raycast')}
              className={push}
            >
              Import from Raycast…
            </button>
          </div>
        </div>
      </section>
    );
  } else if (page.id === 'fallbacks') {
    const choices = fallbackChoices(data.quicklinks);
    const ids = fallbackOrder(data.fallbacks, data.quicklinks);
    // One that is chosen and no longer on offer, as a quicklink since deleted, keeps its
    // place unlisted.
    const chosen = ids.flatMap((id) => choices.find((choice) => choice.id === id) ?? []);
    const available = choices.filter((choice) => !ids.includes(choice.id));
    const reorder = (change: (ids: string[]) => string[]) =>
      onData((current) => ({
        ...current,
        fallbacks: change(fallbackOrder(current.fallbacks, current.quicklinks)),
      }));
    // Swapped with the listed row before or after it, wherever that one is kept.
    const move = (id: string, by: number) => {
      const other = chosen[chosen.findIndex((choice) => choice.id === id) + by]?.id;
      if (!other) return;
      reorder((order) =>
        order.map((entry) => (entry === id ? other : entry === other ? id : entry)),
      );
    };
    body = (
      <>
        <section className="mb-5">
          <GroupTitle>Fallbacks</GroupTitle>
          <div className={`${group} ${divided} px-2.5`}>
            {chosen.length === 0 && (
              <p className={`flex h-[37px] items-center ${dim}`}>
                No fallbacks. Searches end with what they found.
              </p>
            )}
            {chosen.map((choice, index) => (
              <div key={choice.id} className="flex items-center gap-2.5 py-2">
                <FallbackLabel choice={choice} />
                <ActionGroup
                  actions={[
                    {
                      label: `Move ${choice.title} Up`,
                      icon: ChevronUp,
                      disabled: index === 0,
                      onPress: () => move(choice.id, -1),
                    },
                    {
                      label: `Move ${choice.title} Down`,
                      icon: ChevronDown,
                      disabled: index === chosen.length - 1,
                      onPress: () => move(choice.id, 1),
                    },
                    {
                      label: `Remove ${choice.title}`,
                      icon: Minus,
                      onPress: () => reorder((order) => order.filter((id) => id !== choice.id)),
                    },
                  ]}
                />
              </div>
            ))}
          </div>
          <p className={`mt-1.5 px-2.5 text-[11px] leading-[14px] ${dim}`}>
            Offered under your results, in this order, with what you typed. Return opens the first
            when nothing else matches.
          </p>
        </section>
        {available.length > 0 && (
          <section className="mb-5">
            <GroupTitle>Add</GroupTitle>
            <div className={`${group} ${divided} px-2.5`}>
              {available.map((choice) => (
                <div key={choice.id} className="flex items-center gap-2.5 py-2">
                  <FallbackLabel choice={choice} />
                  <button
                    type="button"
                    aria-label={`Add ${choice.title}`}
                    title="Add"
                    onClick={() => reorder((order) => [...order, choice.id])}
                    className={`${pushFace} flex h-6 w-7 items-center justify-center`}
                  >
                    <Plus aria-hidden className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </>
    );
  } else if (page.id === 'snippets') {
    body = (
      <>
        {pane(page)}
        <section className="mb-5">
          <GroupTitle>Snippets</GroupTitle>
          <div className={`${group} ${divided} px-2.5`}>
            {data.snippets.length === 0 && (
              <p className={`flex h-[37px] items-center ${dim}`}>No snippets yet.</p>
            )}
            {data.snippets.map((snippet) => (
              <button
                key={snippet.id}
                type="button"
                onClick={() => setSheet({ kind: 'snippet', draft: snippet, isNew: false })}
                className={`flex min-h-[37px] w-full items-center justify-between gap-6 rounded-[5px] py-2 text-left ${ring}`}
              >
                <span className="min-w-0">
                  <span className="block">{snippet.name}</span>
                  <span className={`mt-0.5 block truncate text-[11px] leading-[14px] ${dim}`}>
                    {snippet.text.split('\n')[0]}
                  </span>
                </span>
                <span className={`shrink-0 ${dim}`} style={mono}>
                  {snippet.keyword}
                </span>
              </button>
            ))}
            <div className="flex h-[37px] items-center">
              <button
                type="button"
                onClick={() =>
                  setSheet({
                    kind: 'snippet',
                    isNew: true,
                    draft: { id: Date.now(), name: '', keyword: '', text: '' },
                  })
                }
                className={push}
              >
                New Snippet
              </button>
            </div>
          </div>
        </section>
      </>
    );
  } else if (page.id === 'store') {
    tools = (
      <Pills
        label="Show extensions as a list or as icons"
        options={['List', 'Icons']}
        chosen={storeLayout}
        onChoose={setStoreLayout}
      />
    );
    body = (
      <div className="flex min-h-full flex-col">
        <div className="mb-4 flex items-center gap-2">
          <label className={`${group} flex h-7 min-w-0 flex-1 items-center gap-2 px-2.5`}>
            <Search aria-hidden className={`size-3.5 shrink-0 ${dim}`} />
            <input
              value={storeSearch}
              onChange={(event) => setStoreSearch(event.target.value)}
              placeholder="Search Raycast extensions"
              aria-label="Search Raycast extensions"
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-transparent outline-none select-text placeholder:text-(--dim)"
            />
          </label>
          <Pills
            label="Extensions listed"
            options={['All', 'Installed', 'Updates']}
            chosen={storeFilter}
            onChoose={setStoreFilter}
          />
        </div>
        <div className={`${group} flex flex-1 flex-col items-center justify-center gap-3 px-6`}>
          {storeFilter === 'All' ? (
            <>
              <p className={`text-center ${dim}`}>The store is not loaded in this demo.</p>
              <a href={floeRepo} target="_blank" rel="noreferrer" className={push}>
                See Floe on GitHub
              </a>
            </>
          ) : (
            // What the app says of a Floe with nothing installed from the store.
            <p className={`text-center ${dim}`}>
              {storeFilter === 'Installed'
                ? 'No extensions installed from the store yet.'
                : 'Your extensions are up to date.'}
            </p>
          )}
        </div>
        <p className={`mt-3 text-center text-[11px] leading-[14px] ${dim}`}>
          Extensions come from Raycast’s open source repository. Some need Raycast features Floe
          doesn’t have yet.
        </p>
      </div>
    );
  } else if (page.id === 'about') {
    // The same page as Thaw's About, which both apps draw with one view (ThawUI's
    // AboutSettingsPane): the name beside the icon, the build on one line, one card for
    // updates, the actions, then a quiet footer. Checking and downloading are one choice
    // here, and the first of them is the switch General also shows.
    const mode = settings.updates !== true ? 0 : settings.downloads === true ? 2 : 1;
    const link = `rounded-[3px] underline underline-offset-2 ${ring}`;
    const row = 'flex items-center justify-between gap-3 px-3';
    const action = `${pushFace} flex h-6 items-center px-2.5 text-[13px]`;

    // The first two lines of what the app copies; its third names the Mac's macOS, which a
    // web page does not know.
    const copyVersion = async () => {
      try {
        await navigator.clipboard.writeText(
          `Floe ${build.version} (${build.number})\nCommit: ${build.commit}`,
        );
        setCopied(true);
        later(() => setCopied(false), 1200);
      } catch {
        onNotice('The browser did not allow the copy.');
      }
    };

    // Nothing is asked of any server: the demo is not an updater, so a check only takes
    // its moment and notes the time, and says nothing of versions.
    const checkNow = () => {
      setCheck('checking');
      later(() => {
        onData((current) => ({ ...current, lastChecked: Date.now() }));
        setCheck('answered');
        later(() => setCheck('idle'), checkTiming.answer);
      }, checkTiming.checking);
    };

    const open = (url: string) => () => {
      window.open(url, '_blank', 'noopener');
    };
    const finder = (name: string) => () => onInert(`Showing the ${name} in Finder`);
    body = (
      <div className="flex min-h-full flex-col items-center justify-center">
        <div className="flex items-center gap-3">
          <h3 className="text-[48px] leading-[58px] font-semibold">Floe</h3>
          <Image src={products.floe.icon} alt="" width={96} className="size-[88px]" />
        </div>
        <p className={`mt-3 text-[12px] leading-[15px] ${dim}`}>
          The open source launcher for macOS
        </p>

        <div className="mt-4 flex items-center gap-2">
          <p className={`text-[12px] select-text ${dim}`} style={mono}>
            {build.version} ({build.number}) · {build.commit}
          </p>
          <button
            type="button"
            aria-label={copied ? 'Copied' : 'Copy version information'}
            title={copied ? 'Copied' : 'Copy the version, build and commit for a bug report'}
            onClick={copyVersion}
            className={`${pushFace} flex size-[22px] items-center justify-center`}
          >
            {copied ? (
              <Check aria-hidden className="size-3" />
            ) : (
              <Copy aria-hidden className="size-3" />
            )}
          </button>
        </div>

        <div className={`${group} ${divided} mt-5 w-[440px] bg-(--push) text-[12px]`}>
          <div className={`${row} h-[37px]`}>
            Update channel
            <Pills
              label="Update channel"
              options={['Stable', 'Beta']}
              chosen={String(settings.channel)}
              onChoose={(option) => onChange('channel', option)}
            />
          </div>
          <div className={`${row} h-[37px]`}>
            Automatic updates
            <Pills
              label="Automatic updates"
              options={automaticUpdates.map(({ name, full }) => ({ name, title: full }))}
              chosen={automaticUpdates[mode].name}
              onChoose={(option) => {
                const next = automaticUpdates.findIndex((entry) => entry.name === option);
                onChange('updates', next > 0);
                onChange('downloads', next === 2);
              }}
            />
          </div>
          <div className={`${row} h-[39px]`}>
            <span role="status" className={dim}>
              {check === 'checking'
                ? 'Checking…'
                : check === 'answered'
                  ? 'Up to date'
                  : data.lastChecked
                    ? checkedAt(data.lastChecked)
                    : 'Not checked yet'}
            </span>
            <button
              type="button"
              disabled={check === 'checking'}
              onClick={checkNow}
              className={`${pushFace} px-2.5 py-[3px] text-[13px]`}
            >
              Check Now
            </button>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          {/* The app reads its changelog into a window of its own; the site has it as a page. */}
          <Link href={'/changelog/floe'} className={action}>
            What’s New
          </Link>
          <a href={`${floeRepo}/issues`} target="_blank" rel="noreferrer" className={action}>
            Report a Bug
          </a>
          <span className="relative flex">
            <button
              type="button"
              aria-label="More about Floe"
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen(!moreOpen)}
              className={action}
            >
              <Ellipsis aria-hidden className="size-4" />
            </button>
            {moreOpen && (
              <Menu
                label="More about Floe"
                align="left"
                rows={[
                  { label: 'Extensions Folder', onPick: finder('Extensions folder') },
                  { label: 'Data Folder', onPick: finder('Data folder') },
                  {
                    label: 'Raycast Extensions Folder',
                    onPick: finder('Raycast Extensions folder'),
                  },
                  null,
                  { label: 'Join the Discord', onPick: open(links.discord) },
                  { label: 'Raycast Extension Store', onPick: open(links.raycastExtensions) },
                  null,
                  { label: 'Thaw', onPick: open(links.thaw) },
                ]}
                onClose={closeMore}
              />
            )}
          </span>
        </div>

        <p className={`mt-5 flex gap-3 text-[10px] leading-[13px] ${dim}`}>
          <a href={floeRepo} target="_blank" rel="noreferrer" className={link}>
            Source Code
          </a>
          <span aria-hidden>·</span>
          <a href={links.credits} target="_blank" rel="noreferrer" className={link}>
            Credits
          </a>
          <span aria-hidden>·</span>
          <a href={links.sponsor} target="_blank" rel="noreferrer" className={link}>
            Support Floe
          </a>
        </p>
        <p className={`mt-3 text-center text-[10px] leading-[13px] ${dim}`}>
          Copyright © 2026 René Jiménez et al.
          <br />
          <span className="mt-1 inline-block">© 2026 Thaw-app</span>
        </p>
      </div>
    );
  } else if (page.id === 'privacy') {
    body = pane(
      page,
      <div className="mb-5 flex gap-3 rounded-[10px] bg-[#2f9e6b]/15 p-3">
        <Hand aria-hidden className="mt-0.5 size-4 shrink-0 text-[#2f9e6b]" />
        <div>
          <p className="font-semibold">No analytics</p>
          <p className={`mt-0.5 text-[11px] leading-[14px] ${dim}`}>
            Floe collects no analytics or usage data. What you open, and how often, stays in a file
            on this Mac. The network calls it makes are listed under Network.
          </p>
          <Link
            href={links.trust}
            className={`mt-1.5 inline-block rounded-[3px] text-[11px] leading-[14px] font-medium text-[#1f7a50] underline underline-offset-2 dark:text-[#5fd6a0] ${ring}`}
          >
            See what Floe can reach
          </Link>
        </div>
      </div>,
    );
  } else if (page.id === 'appearance') {
    // The search field's corners as the launcher's are, at this field's size.
    const roundness = Number(settings.corners);
    const fieldHeight = 30;
    const fieldRadius =
      roundness > 0.5 ? 8 + (fieldHeight / 2 - 8) * (roundness - 0.5) * 2 : 8 * roundness * 2;
    body = pane(
      page,
      <section className="mb-5">
        <GroupTitle>Preview</GroupTitle>
        <div className={`${group} flex justify-center p-4`}>
          <div
            className={`w-72 bg-black/[0.05] p-3 dark:bg-white/[0.07] ${
              settings.border ? 'ring-1 ring-black/30 dark:ring-white/40' : ''
            } ${settings.shadow ? 'shadow-lg' : ''} rounded-[16px]`}
          >
            <div
              style={{ height: fieldHeight, borderRadius: fieldRadius }}
              className={`flex items-center gap-2 bg-black/[0.06] px-3 dark:bg-white/[0.09] ${dim}`}
            >
              <Search aria-hidden className="size-3.5" />
              Search
            </div>
            {settings.layout === 'Extended' && (
              <div className="mt-2.5 flex flex-col gap-1.5">
                <span className="h-4 rounded-[5px] bg-black/[0.09] dark:bg-white/[0.13]" />
                <span className="h-4 w-4/5 rounded-[5px] bg-black/[0.05] dark:bg-white/[0.07]" />
                <span className="h-4 w-3/5 rounded-[5px] bg-black/[0.05] dark:bg-white/[0.07]" />
              </div>
            )}
          </div>
        </div>
      </section>,
    );
  } else {
    if (page.id === 'ai') {
      tools = (
        <span
          title="Off, Ask AI leaves the search and extensions that ask AI are told it’s off. Nothing is asked of any AI."
          className="flex items-center gap-2"
        >
          <span aria-hidden>Use AI</span>
          <Switch
            on={settings.aiEnabled === true}
            label="Use AI"
            onChange={() => toggle('aiEnabled')}
          />
        </span>
      );
    }
    body = pane(page);
  }

  // About is drawn on the sidebar's own grey, from one edge of the window to the other.
  const sidebarFill = 'bg-[#ededed] dark:bg-[#272728]';
  const theme = themes[floeLook(settings).theme];
  const marks = schemeMarks(schemeOf(theme));
  return (
    <div
      data-scheme={marks['data-scheme']}
      data-theme={theme}
      // The system font, as in the app; the site's own face would not read as macOS.
      style={{
        zoom: scale,
        height,
        fontFamily: '-apple-system, BlinkMacSystemFont, system-ui, sans-serif',
      }}
      className={`${marks.className} floe-window relative w-[820px] overflow-hidden rounded-[17px] bg-white text-[13px] leading-[16px] text-black/85 shadow-[0_24px_60px_rgb(0_0_0/0.45)] ring-[0.5px] ring-black/10 select-none ring-inset dark:bg-[#212122] dark:text-white/[0.87] dark:ring-white/15`}
    >
      {/* Out of reach while a sheet is up, as a window is behind one. */}
      <div className="flex size-full" inert={sheet !== null || alert !== null}>
        <div className="absolute inset-x-0 top-0 z-10 h-[52px] cursor-grab" {...dragProps} />

        <TrafficLights
          name="Floe Settings"
          onClose={onClose}
          onMinimize={onMinimize}
          className="absolute top-[19px] left-[19px] z-20"
        />
        <button
          type="button"
          aria-label={sidebarShown ? 'Hide Sidebar' : 'Show Sidebar'}
          onClick={() => setSidebarShown(!sidebarShown)}
          className={`absolute top-2 z-20 flex size-9 items-center justify-center transition-[left] duration-300 hover:bg-black/[0.07] ring-inset motion-reduce:transition-none dark:hover:bg-white/[0.14] ${glass} ${ring} ${
            sidebarShown ? 'left-[176px]' : 'left-[88px]'
          }`}
        >
          <PanelLeft aria-hidden className="size-4 opacity-70" />
        </button>

        {/* Out of reach while it is hidden, so Tab does not land on rows nobody can see. */}
        <aside
          inert={!sidebarShown}
          className={`flex shrink-0 flex-col overflow-hidden pt-12 transition-[width] duration-300 motion-reduce:transition-none ${sidebarFill} ${
            sidebarShown ? 'w-[220px]' : 'w-0'
          }`}
        >
          <nav
            aria-label="Floe Settings"
            // It scrolls under the title bar's edge, not under the window's buttons.
            className="flex min-h-0 w-[220px] flex-1 flex-col gap-0.5 overflow-y-auto px-2.5 pt-1 pb-2"
          >
            {/* The search finds a setting by its name in the app. Here it is a button: the
                pages are few enough to read down. */}
            <button
              type="button"
              aria-label="Search settings"
              onClick={() => onInert('Search')}
              className={`mb-1.5 flex h-7 shrink-0 items-center gap-1.5 rounded-[8px] bg-(--push) px-2 text-left ${dim} ${ring}`}
            >
              <Search aria-hidden className="size-3.5" />
              Search settings
            </button>
            {pages.map((entry) => (
              <SidebarLine
                key={entry.id}
                page={entry}
                current={entry.id === page.id}
                onClick={() => goTo(entry.id)}
              />
            ))}
          </nav>
        </aside>

        <div className={`flex min-w-0 flex-1 flex-col ${page.id === 'about' ? sidebarFill : ''}`}>
          <header
            className={`flex h-[52px] shrink-0 items-center justify-between gap-4 pr-4 transition-[padding] duration-300 motion-reduce:transition-none ${
              sidebarShown ? 'pl-5' : 'pl-[138px]'
            }`}
          >
            <h2 className="text-[15px] font-bold">{page.name}</h2>
            <div className="relative z-20">{tools}</div>
          </header>
          <div
            key={page.id}
            data-menu-room
            className="thaw-pane-in min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-6"
          >
            {body}
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          tabIndex={-1}
          aria-label="A Floe settings file to import"
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Emptied, so choosing the same file again is still a change.
            event.target.value = '';
            if (file) importSettings(file);
          }}
        />
      </div>

      {sheet?.kind === 'quicklink' && (
        <QuicklinkEditor
          // Keyed, so a copy that takes the editor over starts it afresh.
          key={sheet.draft.id}
          initial={sheet.draft}
          isNew={sheet.isNew}
          all={data.quicklinks}
          onCancel={() => setSheet(null)}
          onInert={onInert}
          onSave={(saved) => {
            onData((current) => ({
              ...current,
              quicklinks: sheet.isNew
                ? [...current.quicklinks, saved]
                : current.quicklinks.map((link) => (link.id === saved.id ? saved : link)),
            }));
            setSheet(null);
          }}
          onDuplicate={(copy) => setSheet({ kind: 'quicklink', draft: copy, isNew: true })}
          onDelete={() => {
            // The editor closes first, and the question is asked over the page.
            const { draft } = sheet;
            setSheet(null);
            setAlert({
              title: 'Delete this quicklink?',
              buttons: [
                {
                  label: 'Delete',
                  kind: 'destructive',
                  onPick: () =>
                    onData((current) => ({
                      ...current,
                      quicklinks: current.quicklinks.filter((link) => link.id !== draft.id),
                    })),
                },
                { label: 'Cancel' },
              ],
            });
          }}
        />
      )}
      {sheet?.kind === 'snippet' && (
        <SnippetEditor
          key={sheet.draft.id}
          initial={sheet.draft}
          isNew={sheet.isNew}
          all={data.snippets}
          onCancel={() => setSheet(null)}
          onSave={(saved) => {
            onData((current) => ({
              ...current,
              snippets: sheet.isNew
                ? [...current.snippets, saved]
                : current.snippets.map((snippet) => (snippet.id === saved.id ? saved : snippet)),
            }));
            setSheet(null);
          }}
          onDuplicate={(copy) => setSheet({ kind: 'snippet', draft: copy, isNew: true })}
          onDelete={(name) =>
            setAlert({
              title: `Delete “${name}”?`,
              buttons: [
                {
                  label: 'Delete',
                  kind: 'destructive',
                  onPick() {
                    onData((current) => ({
                      ...current,
                      snippets: current.snippets.filter((snippet) => snippet.id !== sheet.draft.id),
                    }));
                    setSheet(null);
                  },
                },
                { label: 'Cancel' },
              ],
            })
          }
        />
      )}
      {/* Keyed, so one alert following another is a new sheet that takes the keyboard afresh. */}
      {alert && (
        <Alert key={alert.title} icon={products.floe.icon} {...alert} onClose={closeAlert} />
      )}
    </div>
  );
}

/**
 * One page's row in the sidebar, under the heading of its group where it is the first of
 * one (ThawSidebar): 28 points high, and the chosen one on a flat grey in place of the
 * accent, as Floe's theme has it.
 */
function SidebarLine({
  page,
  current,
  onClick,
}: {
  page: Page;
  current: boolean;
  onClick: () => void;
}) {
  return (
    <>
      {page.heading && (
        <p className={`px-2.5 pt-3.5 pb-1 text-[11px] font-semibold uppercase ${dim}`}>
          {page.heading}
        </p>
      )}
      <button
        type="button"
        onClick={onClick}
        aria-current={current ? 'page' : undefined}
        className={`flex h-7 shrink-0 items-center gap-2 rounded-[8px] px-2 text-left transition-colors duration-[120ms] motion-reduce:transition-none ${ring} ${
          current ? 'bg-(--selected) [box-shadow:var(--selected-rim)]' : 'hover:bg-(--push)'
        }`}
      >
        <span className="flex w-[18px] justify-center">
          <page.icon aria-hidden className="size-4 opacity-70" />
        </span>
        {page.name}
      </button>
    </>
  );
}

const sheetButton = `${pushFace} h-6 min-w-[68px] px-2.5 text-[13px]`;
const sheetDefault = `${pushDefault} h-6 min-w-[68px] px-2.5 text-[13px]`;
const sheetGroup = `${group} ${divided} px-2.5`;

/** The sheet a quicklink is made and edited in, with the app's own fields and wording. */
function QuicklinkEditor({
  initial,
  isNew,
  all,
  onCancel,
  onInert,
  onSave,
  onDuplicate,
  onDelete,
}: {
  initial: Quicklink;
  isNew: boolean;
  all: Quicklink[];
  onCancel: () => void;
  onInert: (name: string) => void;
  onSave: (link: Quicklink) => void;
  /** Takes the editor over with a copy, as a new quicklink; the one it was made from stays as saved. */
  onDuplicate: (copy: Quicklink) => void;
  onDelete: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const edit = (change: Partial<Quicklink>) => setDraft((current) => ({ ...current, ...change }));
  const problem = quicklinkProblem(draft, all);

  return (
    <Sheet
      label={isNew ? 'New Quicklink' : `Edit ${initial.name}`}
      onCancel={onCancel}
      className="w-[412px]"
    >
      <form
        className="flex min-h-0 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (!problem)
            onSave({ ...draft, name: draft.name.trim(), keyword: draft.keyword.trim() });
        }}
      >
        <div className="min-h-0 overflow-y-auto p-4">
          <div className={sheetGroup}>
            <Field label="Name" value={draft.name} first onChange={(name) => edit({ name })} />
            <Field
              label="Keyword"
              value={draft.keyword}
              onChange={(keyword) => edit({ keyword })}
            />
            <Field label="URL" value={draft.url} onChange={(url) => edit({ url })} />
            <Field
              label="Symbol"
              value={draft.symbol}
              placeholder="SF Symbol name"
              onChange={(symbol) => edit({ symbol })}
            />
            <div className="flex h-[37px] items-center justify-between gap-3">
              Open with
              <span className="flex items-center gap-2">
                <span className={dim}>Default App</span>
                <button type="button" onClick={() => onInert('Choosing an app')} className={push}>
                  Choose…
                </button>
              </span>
            </div>
          </div>
          <p className={`mt-1.5 px-2.5 text-[11px] leading-[14px] ${dim}`}>
            Use {'{query}'} where the search text goes, {'{selection}'} for the selected text and{' '}
            {'{clipboard}'} for the copied text.
          </p>
          {/* Said once there is something to be wrong about. */}
          {problem && (draft.name !== '' || draft.keyword !== '') && (
            <p role="alert" className={`mt-1 px-2.5 text-[11px] leading-[14px] ${red}`}>
              {problem}
            </p>
          )}
          {!isNew && (
            <div className={`${sheetGroup} mt-5 flex h-[37px] items-center gap-2`}>
              <button
                type="button"
                onClick={() =>
                  onDuplicate({
                    ...draft,
                    id: Date.now(),
                    name: `${draft.name} copy`,
                    keyword: '',
                    isFallback: false,
                  })
                }
                className={push}
              >
                Duplicate
              </button>
              <button type="button" onClick={onDelete} className={`${push} ${red}`}>
                Delete Quicklink…
              </button>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 px-4 pb-4">
          <button type="button" onClick={onCancel} className={sheetButton}>
            Cancel
          </button>
          <button type="submit" disabled={problem !== null} className={sheetDefault}>
            Save
          </button>
        </div>
      </form>
    </Sheet>
  );
}

/** The sheet a snippet is made and edited in: 460 by 440, as the app's. */
function SnippetEditor({
  initial,
  isNew,
  all,
  onCancel,
  onSave,
  onDuplicate,
  onDelete,
}: {
  initial: Snippet;
  isNew: boolean;
  all: Snippet[];
  onCancel: () => void;
  onSave: (snippet: Snippet) => void;
  /** Opens a copy of what is in the editor as a new snippet, and leaves this one as it was saved. */
  onDuplicate: (copy: Snippet) => void;
  /** Asks first, with the snippet's name as it stands in the editor. */
  onDelete: (name: string) => void;
}) {
  const [draft, setDraft] = useState(initial);
  const edit = (change: Partial<Snippet>) => setDraft((current) => ({ ...current, ...change }));
  const problem = keywordProblem(draft, all);
  const valid = draft.name.trim() !== '' && problem === null;

  return (
    <Sheet
      label={isNew ? 'New Snippet' : `Edit ${initial.name}`}
      onCancel={onCancel}
      className="h-[440px] w-[460px]"
    >
      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) onSave({ ...draft, keyword: draft.keyword.trim() });
        }}
      >
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <div className={sheetGroup}>
            <Field label="Name" value={draft.name} first onChange={(name) => edit({ name })} />
            <Field
              label="Keyword"
              value={draft.keyword}
              placeholder=";sig"
              onChange={(keyword) => edit({ keyword })}
            />
            {problem && draft.keyword !== '' && (
              <p role="alert" className={`py-2 ${red}`}>
                {problem}
              </p>
            )}
          </div>
          <p className={`mt-1.5 px-2.5 text-[11px] leading-[14px] ${dim}`}>
            Placeholders: {'{clipboard} {date} {time} {datetime} {uuid} {day} {cursor}'}
          </p>
          <h3 className="mt-5 mb-2 px-2.5 text-[13px] font-bold">Text</h3>
          <div className={`${group} p-2.5`}>
            <textarea
              aria-label="Text"
              value={draft.text}
              onChange={(event) => edit({ text: event.target.value })}
              spellCheck={false}
              style={mono}
              className={`block h-[140px] w-full resize-none rounded-[5px] bg-transparent select-text ${ring}`}
            />
          </div>
        </div>
        <div className="flex gap-2 px-4 pb-4">
          {!isNew && (
            <>
              <button
                type="button"
                onClick={() => onDelete(draft.name)}
                className={`${sheetButton} ${red}`}
              >
                Delete…
              </button>
              <button
                type="button"
                onClick={() =>
                  onDuplicate({
                    ...draft,
                    id: Date.now(),
                    name: `${draft.name} copy`,
                    keyword: '',
                  })
                }
                className={sheetButton}
              >
                Duplicate
              </button>
            </>
          )}
          <span className="flex-1" />
          <button type="button" onClick={onCancel} className={sheetButton}>
            Cancel
          </button>
          <button type="submit" disabled={!valid} className={sheetDefault}>
            Save
          </button>
        </div>
      </form>
    </Sheet>
  );
}
