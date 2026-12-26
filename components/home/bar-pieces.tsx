'use client';

import { Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BarItemView } from '@/components/desktop/bar-item';
import {
  barItems,
  initialMenuBar,
  type MenuBarModel,
  type SectionId,
} from '@/components/desktop/menu-bar-model';
import { type Appearance, tints } from '@/components/desktop/model';
import { whole } from './moments';

type Sections = MenuBarModel['sections'];

// Long enough to see a bar as it was before it changes.
export const looksFor = 1600;

/** Whether the window is a phone's: its bar has no room beside the menus. */
export function useNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return narrow;
}

export const profiles: { name: string; sections: Sections; look: Appearance }[] = [
  {
    name: 'Work',
    sections: {
      visible: ['dockdoor', 'thaw-text-input', 'shottr', 'thaw', 'control-center', 'clock'],
      hidden: ['flux', 'thaw-time-machine', 'floe', 'droppy', 'wifi'],
      alwaysHidden: [],
    },
    look: { ...whole, tint: 'gradient', color: 1 },
  },
  {
    name: 'Personal',
    sections: {
      visible: ['flux', 'wifi', 'thaw', 'control-center', 'clock'],
      hidden: ['thaw-time-machine', 'dockdoor', 'thaw-text-input', 'shottr', 'floe', 'droppy'],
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
export function SearchPiece() {
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const found = searchable.filter(({ id }) => barItems[id].name.toLowerCase().includes(wanted));
  return (
    <div className="home-search">
      <label className="home-search-field home-beam">
        <Search aria-hidden className="size-4 flex-none opacity-70" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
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
