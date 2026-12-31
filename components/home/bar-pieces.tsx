'use client';

import { Search } from 'lucide-react';
import { useEffect, useReducer, useState } from 'react';
import { BarItemView } from '@/components/desktop/bar-item';
import { type Badges, MenuBar, ThawBar } from '@/components/desktop/menu-bar';
import {
  barItems,
  initialMenuBar,
  type MenuBarAction,
  type MenuBarModel,
  menuBarReducer,
  type SectionId,
} from '@/components/desktop/menu-bar-model';
import { type Appearance, tints } from '@/components/desktop/model';
import { IntentLink as Link } from '@/components/intent-link';
import { whole } from './moments';

type Sections = MenuBarModel['sections'];

// Long enough to see a bar as it was before it changes.
export const looksFor = 1600;

// One turn of the light round the search field, as home.css times it.
const beamTurn = 3200;

/** Whether the window is no wider than this many pixels. */
function useWithin(width: number) {
  const [within, setWithin] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${width}px)`);
    const update = () => setWithin(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, [width]);
  return within;
}

/** Whether the window is a phone's: its bar has no room beside the menus. */
export const useNarrow = () => useWithin(639);

/**
 * Whether the window is narrower than a desktop's. A bar that wide cannot hold an app's menus
 * and every item it has, words and all, so what is hidden opens in the Thaw Bar.
 */
export const useTight = () => useWithin(1023);

/** A scene's own menu bar: the phone's opens its hidden items in the Thaw Bar. */
export function useBar(start: Partial<MenuBarModel>, tight = false) {
  const narrow = useNarrow();
  const [model, dispatch] = useReducer(menuBarReducer, { ...initialMenuBar, ...start });
  const thawBar = start.thawBar || narrow || tight;
  return { model: { ...model, thawBar }, dispatch, narrow };
}

export function Bar({
  model,
  act,
  appearance = whole,
  quiet = false,
  menus = false,
  long = false,
  inNotch = false,
  badges,
  keptLeft = false,
}: {
  model: MenuBarModel;
  act: (action: MenuBarAction) => void;
  appearance?: Appearance;
  /** Whether the app menus step aside for what the bar says. */
  quiet?: boolean;
  /** Whether the bar has an app's menus, and not only its name. */
  menus?: boolean;
  /** Whether its items are words, which a phone has to draw smaller to fit. */
  long?: boolean;
  /** Whether Droppy shows the hidden items in the notch, in place of the Thaw Bar. */
  inNotch?: boolean;
  /** The Dock badges of some items' apps. */
  badges?: Badges;
  /** Whether the hidden items are in the menu bar itself, on the left, in place of the Thaw Bar. */
  keptLeft?: boolean;
}) {
  return (
    <div
      className="home-scene-bar"
      data-menus={menus || undefined}
      data-long={long || undefined}
      data-shown={model.hiddenShown}
      data-notch={appearance.shape === 'notch'}
    >
      <MenuBar
        model={model}
        dispatch={act}
        appearance={appearance}
        showIcon
        hideMenus={quiet}
        settingsOpen={false}
        onMenu={() => act({ type: 'toggle-hidden' })}
        inNotch={inNotch}
        badges={badges}
        keptLeft={keptLeft}
      />
      <ThawBar
        model={inNotch || keptLeft ? { ...model, hiddenShown: false } : model}
        badges={badges}
      />
    </div>
  );
}

export const profiles: { name: string; sections: Sections; look: Appearance }[] = [
  {
    name: 'Work',
    sections: {
      visible: ['dockdoor', 'ollama', 'omniwm', 'thaw', 'control-center', 'clock'],
      hidden: ['github', 'claude', 'floe', 'droppy', 'wifi'],
      alwaysHidden: [],
    },
    look: { ...whole, tint: 'gradient', color: 1 },
  },
  {
    name: 'Personal',
    sections: {
      visible: ['github', 'wifi', 'thaw', 'control-center', 'clock'],
      hidden: ['claude', 'dockdoor', 'ollama', 'omniwm', 'floe', 'droppy'],
      alwaysHidden: [],
    },
    look: { ...whole, tint: 'gradient', color: 3 },
  },
];

/** The way to the page on calls, in the feature about them. */
export function CallsLink() {
  return (
    <Link href="/for/calls" className="tap font-medium link">
      Thaw on a call
    </Link>
  );
}

export const sectionNames: Record<SectionId, string> = {
  visible: 'Visible',
  hidden: 'Hidden',
  alwaysHidden: 'Always Hidden',
};

const searchable = (Object.keys(sectionNames) as SectionId[])
  .flatMap((section) => initialMenuBar.sections[section].map((id) => ({ id, section })))
  .filter(({ id }) => barItems[id] && barItems[id].kind !== 'marker')
  // Hidden items first: they are the ones a person has to look for.
  .sort((a, b) => Number(a.section === 'visible') - Number(b.section === 'visible'));

/** Thaw's search over the items of the bar, with the light that circles its field. */
export function SearchPiece({
  typed,
}: {
  /** What the page types into the field for the visitor, who can type over it. */
  typed?: string;
}) {
  const [query, setQuery] = useState(typed ?? '');
  // The page's own typing takes the field when it changes. Once the visitor has typed, the
  // field is theirs until the page has nothing left in it, which is where the scene ends.
  const [own, setOwn] = useState(false);
  const [last, setLast] = useState(typed);
  if (typed !== last) {
    setLast(typed);
    if (!typed) setOwn(false);
    if (!own) setQuery(typed ?? '');
  }
  // The light goes round while the page types, and for one turn after.
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (!typed || own) {
      setTyping(false);
      return;
    }
    setTyping(true);
    const timer = setTimeout(() => setTyping(false), beamTurn);
    return () => clearTimeout(timer);
  }, [typed, own]);
  const wanted = query.trim().toLowerCase();
  const found = searchable.filter(({ id }) => barItems[id].name.toLowerCase().includes(wanted));
  return (
    <div className="home-search">
      <label className="home-search-field home-beam" data-live={typing || undefined}>
        <Search aria-hidden className="size-4 flex-none opacity-70" />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setOwn(true);
            setQuery(event.target.value);
          }}
          placeholder="Search menu bar items…"
          aria-label="Search menu bar items"
          autoComplete="off"
          spellCheck={false}
        />
      </label>
      <ul aria-live="polite" className="menu-glass">
        {found.slice(0, 5).map(({ id, section }) => (
          <li key={id}>
            <span className="grid w-7 flex-none place-items-center">
              {barItems[id].kind === 'clock' ? null : <BarItemView id={id} />}
            </span>
            <span className="min-w-0 flex-1 truncate">{barItems[id].name}</span>
            <span className="text-white/65">{sectionNames[section]}</span>
          </li>
        ))}
        {found.length === 0 && <li>No results</li>}
      </ul>
    </div>
  );
}

export const shapes = [
  { id: 'none', label: 'None' },
  { id: 'full', label: 'Full' },
  { id: 'split', label: 'Split' },
  { id: 'notch', label: 'Notch' },
] as const;

export function Segments({
  name,
  options,
}: {
  name: string;
  options: { label: string; on: boolean; choose: () => void }[];
}) {
  return (
    <fieldset className="home-segments menu-glass">
      <legend className="sr-only">{name}</legend>
      {options.map(({ label, on, choose }) => (
        <button key={label} type="button" aria-pressed={on} onClick={choose}>
          {label}
        </button>
      ))}
    </fieldset>
  );
}

/** The bar's tint, changed as the Appearance pane changes it. */
export function TintPiece({
  look,
  onLook,
}: {
  look: Appearance;
  onLook: (look: Appearance) => void;
}) {
  return (
    <fieldset className="home-segments menu-glass">
      <legend className="sr-only">Tint</legend>
      <button
        type="button"
        aria-pressed={look.tint === 'none'}
        onClick={() => onLook({ ...look, tint: 'none' })}
      >
        Glass
      </button>
      {tints.map((tint, index) => (
        <button
          key={tint.name}
          type="button"
          aria-label={tint.name}
          title={tint.name}
          aria-pressed={look.tint !== 'none' && look.color === index}
          onClick={() => onLook({ ...look, tint: 'gradient', color: index })}
          className="home-swatch"
        >
          <span style={{ background: `linear-gradient(90deg, ${tint.from}, ${tint.to})` }} />
        </button>
      ))}
    </fieldset>
  );
}
