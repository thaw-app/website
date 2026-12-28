'use client';

import { Search } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import '@/components/desktop/floe-window.css';
import { HotkeyRecorder, hotkeyText } from '@/components/desktop/floe-controls';
import { defaultFloeData, pages, type Row } from '@/components/desktop/floe-pages';
import { findCommands, groupCommands } from '@/components/desktop/launcher';
import { defaultFloeSettings, type FloeSettings, type Hotkey } from '@/components/desktop/model';
import { PopUp, Switch } from '@/components/desktop/thaw-ui';
import { Scene, type SceneFeature, useSeen } from './scene';
import './floe-scenes.css';

const names = ['search', 'extensions', 'basics', 'apps', 'ai', 'privacy', 'thaw'] as const;
type Name = (typeof names)[number];

/** What the scenes show, each with its name and what is said of it. */
export type FloeSceneFeatures = Record<Name, SceneFeature>;

// Long enough to see a piece as it was before it changes, as Thaw's scenes wait.
const looksFor = 1600;

/**
 * What Floe does, as scenes down the page, the way Thaw's page tells its own
 * (feature-scenes.tsx): where Thaw has a menu bar, Floe has its launcher and the rows of its
 * settings window. Nothing they say is written for this page: the launcher lists what the
 * demo's does, and every row of settings is one of the app's, by its own name (floe-pages.ts).
 */
export function FloeScenes({
  features,
  part,
}: {
  features: FloeSceneFeatures;
  /** One part of them in place of the six the page once had: the launcher and the extensions,
   * which a desktop shows by itself where it runs (floe-cover.tsx), or the ones it leaves out
   * that have a piece worth showing, Thaw's actions first. The basics are told under those in
   * words (floe-features.tsx). A part has no numbers: the desktop numbers its own steps. */
  part?: 'shown' | 'rest';
}) {
  return (
    <div className="home-scenes">
      {part !== 'rest' && <LauncherScene number={part ? undefined : 1} feature={features.search} />}
      {part !== 'rest' && (
        <Scene number={part ? undefined : 2} feature={features.extensions}>
          <ExtensionsPiece />
        </Scene>
      )}
      {part === 'rest' && <ThawScene feature={features.thaw} />}
      {part !== 'shown' && (
        <>
          {!part && (
            <Scene number={3} feature={features.basics}>
              <Settings
                groups={[
                  rows('snippets', 'Expansion', ['expansion'], 'page'),
                  rows('commands', 'Built-in Commands', ['Search Menu Bar Items', 'skin'], 'page'),
                ]}
              />
            </Scene>
          )}
          <div className="home-scenes-rest">
            <Scene feature={features.apps} kind="small">
              <Settings groups={[rows('privacy', 'Search Sources', ['SSH Hosts'])]} />
            </Scene>
            <Scene feature={features.ai} kind="small">
              <Settings groups={[rows('privacy', 'Network Access', ['localAI'])]} />
            </Scene>
            <Scene feature={features.privacy} kind="small">
              <Settings
                brief
                groups={[
                  rows('privacy', 'Search Sources', ['files', 'tabs']),
                  rows('privacy', 'Search History', ['history']),
                ]}
              />
            </Scene>
          </div>
        </>
      )}
    </div>
  );
}

// What the demo under the scenes asks a visitor to type, typed here once by itself.
const typed = 'settings';

// The shortcut that opens Floe, as its settings name it.
const [openFloe] = rows('general', 'Floe', ['open']).rows;

/** The launcher over what it finds, which answers to what is typed in it. */
function LauncherScene({ number, feature }: { number?: number; feature: SceneFeature }) {
  const piece = useRef<HTMLDivElement>(null);
  const seen = useSeen(piece);
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('');

  // It searches once and clears the field again, unless the visitor got there first.
  useEffect(() => {
    if (!seen || touched) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers = Array.from(typed, (_, index) =>
      setTimeout(() => setQuery(typed.slice(0, index + 1)), looksFor + index * 130),
    );
    timers.push(setTimeout(() => setQuery(''), looksFor * 3 + typed.length * 130));
    return () => timers.forEach(clearTimeout);
  }, [seen, touched]);

  return (
    <Scene number={number} feature={feature} kind="wide" piece={piece}>
      <LauncherPiece
        query={query}
        open={open}
        said={touched}
        onQuery={(next) => {
          setTouched(true);
          setQuery(next);
        }}
        onOpen={(next) => {
          setTouched(true);
          setOpen(next);
        }}
      />
    </Scene>
  );
}

// The app whose actions Floe lists, as a visitor would type it.
const thaw = 'thaw';

/** The launcher with Thaw in its field, over the actions Thaw 3 hands it. */
function ThawScene({ feature }: { feature: SceneFeature }) {
  const [touched, setTouched] = useState(false);
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState(thaw);

  return (
    <Scene feature={feature}>
      <LauncherPiece
        query={query}
        open={open}
        said={touched}
        onQuery={(next) => {
          setTouched(true);
          setQuery(next);
        }}
        onOpen={(next) => {
          setTouched(true);
          setOpen(next);
        }}
      />
    </Scene>
  );
}

/** The settings Floe has for extensions: whether Raycast's own count, and what runs them. */
export function ExtensionsPiece() {
  return <Settings groups={[rows('commands', 'Extensions', ['raycast', 'Runtime'])]} />;
}

/**
 * The launcher itself, with the shortcut that opens it under it: it lists what the demo's
 * finds for what is in its field (launcher.tsx). A scene types into it once, and Floe's cover
 * as the page is scrolled.
 */
export function LauncherPiece({
  query,
  open,
  said,
  onQuery,
  onOpen,
}: {
  query: string;
  open: boolean;
  /** Whether what it finds is read out: once a visitor types, and not while it types by itself. */
  said: boolean;
  onQuery: (query: string) => void;
  onOpen: (open: boolean) => void;
}) {
  const results = findCommands(query, defaultFloeData.quicklinks);
  // The first of each group, as the panel is not scrolled here.
  const groups = groupCommands(query, results).map((group) => ({
    ...group,
    rows: group.rows.slice(0, query ? 7 : 4),
  }));
  const first = groups[0]?.rows[0];
  // Opened by its button, the launcher takes the keyboard as Floe does. Opened by the page
  // as it scrolls, it leaves the keyboard where it was.
  const field = useRef<HTMLInputElement>(null);
  const byHand = useRef(false);
  useEffect(() => {
    if (open && byHand.current) field.current?.focus();
    byHand.current = false;
  }, [open]);

  return (
    <div className="floe-piece floe-piece-launcher">
      <div className="floe-launcher menu-glass" data-open={open} inert={!open}>
        <label className="floe-field">
          <Search aria-hidden className="size-[1.0625rem] flex-none opacity-60" />
          <input
            ref={field}
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search apps and commands…"
            aria-label="Search apps and commands"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <div aria-live={said ? 'polite' : undefined} className="floe-found">
          {groups.map((group) => (
            <div key={group.title || 'results'}>
              {group.title && <p className="floe-found-title">{group.title}</p>}
              <ul>
                {/* A quicklink and a command can have one name, as GitHub's do, so a row is
                    told apart by whose it is as well. */}
                {group.rows.map((command) => (
                  <li
                    key={`${command.section ?? ''}${command.owner}${command.title}`}
                    data-current={command === first || undefined}
                  >
                    <span className="floe-found-icon">
                      <command.icon aria-hidden className="size-[0.8125rem]" />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{command.title}</span>
                    <span className="floe-found-owner">{command.owner}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-pressed={open}
        onClick={() => {
          byHand.current = true;
          onOpen(!open);
        }}
        className="home-hint"
      >
        {open ? 'Close Floe' : 'label' in openFloe && openFloe.label}
        <kbd>{hotkeyText(defaultFloeData.hotkeys.open)}</kbd>
      </button>
    </div>
  );
}

interface Group {
  title: string;
  rows: Row[];
  footer?: string;
}

/**
 * Rows of one group of Floe's settings, by their ids or the names the window gives them. A
 * group that is the whole of its page here is headed by the page's name.
 */
function rows(
  pageId: string,
  title: string,
  wanted: string[],
  headed: 'group' | 'page' = 'group',
): Group {
  const page = pages.find((candidate) => candidate.id === pageId);
  const section = page?.sections?.find((candidate) => candidate.title === title);
  const found = wanted.map((name) =>
    section?.rows.find(
      (row) => ('id' in row && row.id === name) || ('label' in row && row.label === name),
    ),
  );
  if (!page || !section || found.some((row) => !row)) {
    throw new Error(`No "${title}" with ${wanted.join(', ')} in Floe's ${pageId} settings.`);
  }
  return {
    title: headed === 'page' ? page.name : title,
    rows: found as Row[],
    footer: section.footer,
  };
}

/** Groups of Floe's settings on glass, with the controls its window has (floe-window.tsx). */
function Settings({
  groups,
  brief = false,
}: {
  groups: Group[];
  /** Whether a row is its name alone, where there are several to read. */
  brief?: boolean;
}) {
  const [settings, setSettings] = useState<FloeSettings>(defaultFloeSettings);
  const [hotkeys, setHotkeys] = useState<Record<string, Hotkey | undefined>>(
    defaultFloeData.hotkeys,
  );

  function control(row: Row): ReactNode {
    switch (row.kind) {
      case 'toggle':
        return (
          <Switch
            on={settings[row.id] === true}
            label={row.label}
            onChange={() => setSettings({ ...settings, [row.id]: settings[row.id] !== true })}
          />
        );
      case 'picker':
        return (
          <PopUp
            label={row.label}
            options={row.options}
            chosen={String(settings[row.id])}
            onChoose={(option) => setSettings({ ...settings, [row.id]: option })}
          />
        );
      case 'hotkey':
        return (
          <HotkeyRecorder
            label={row.label}
            value={hotkeys[row.id]}
            onChange={(hotkey) => setHotkeys({ ...hotkeys, [row.id]: hotkey })}
          />
        );
      case 'value':
        return row.text ? <span className="floe-setting-value">{row.text}</span> : null;
      default:
        return null;
    }
  }

  return (
    <div className="floe-piece floe-settings floe-window">
      {groups.map((group) => (
        <section key={group.title}>
          <h4>{group.title}</h4>
          <div className="floe-group menu-glass">
            {group.rows.map(
              (row) =>
                row.kind !== 'note' && (
                  <div key={row.label} data-kind={row.kind} className="floe-setting">
                    <div className="min-w-0">
                      <p>{row.label}</p>
                      {!brief && 'detail' in row && row.detail && (
                        <p className="floe-setting-detail">{row.detail}</p>
                      )}
                    </div>
                    <div className="floe-setting-control">{control(row)}</div>
                  </div>
                ),
            )}
          </div>
          {!brief && group.footer && <p className="floe-group-foot">{group.footer}</p>}
        </section>
      ))}
    </div>
  );
}
