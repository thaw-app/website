'use client';

import { Search } from 'lucide-react';
import Image from 'next/image';
import { type ReactNode, useEffect, useReducer, useRef, useState } from 'react';
import glacier from '@/assets/glacier.jpg';
import cave from '@/assets/ice-cave.jpg';
import iceberg from '@/assets/iceberg.jpg';
import { BarItemView } from '@/components/desktop/bar-item';
import '@/components/desktop/thaw-window.css';
import { LayoutBars } from '@/components/desktop/layout-bars';
import { MenuBar, ThawBar } from '@/components/desktop/menu-bar';
import {
  barItems,
  initialMenuBar,
  type MenuBarAction,
  menuBarReducer,
  type SectionId,
} from '@/components/desktop/menu-bar-model';
import { type Appearance, defaultAppearance, tints } from '@/components/desktop/model';

// The glacier (Glacier du Tour) and the ice cave (in Iceland) are by René Reichelt and Davide
// Cantelli, both CC0, from Wikimedia Commons.
const wallpapers = { ice: iceberg, glacier, cave };

/** A piece of a Mac's desktop, on one of three wallpapers. What is on it is drawn for dark. */
function Scene({
  on,
  className = '',
  children,
}: {
  on: keyof typeof wallpapers;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`home-stage dark ${className}`}>
      <Image
        src={wallpapers[on]}
        alt=""
        fill
        sizes="100vw"
        placeholder="blur"
        className="-z-10 object-cover"
      />
      {children}
    </div>
  );
}

// Long enough to see the bar full before Thaw tidies it.
const crowdedFor = 2400;

/** A crowded menu bar that Thaw tidies once by itself, and the visitor's click after that. */
export function HideScene() {
  const [model, dispatch] = useReducer(menuBarReducer, { ...initialMenuBar, hiddenShown: true });
  const [touched, setTouched] = useState(false);
  const act = (action: MenuBarAction) => {
    setTouched(true);
    dispatch(action);
  };

  // A phone's bar has no room beside the menus, so there the hidden items open in the Thaw Bar.
  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 639px)');
    const update = () => dispatch({ type: 'set', change: { thawBar: narrow.matches } });
    update();
    narrow.addEventListener('change', update);
    return () => narrow.removeEventListener('change', update);
  }, []);

  // It waits to be on screen, or it would be tidy before anyone had seen it.
  const scene = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!scene.current) return;
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), {
      threshold: 0.6,
    });
    watcher.observe(scene.current);
    return () => watcher.disconnect();
  }, []);

  const { hiddenShown, rehideSeconds } = model;
  useEffect(() => {
    if (!hiddenShown || !seen) return;
    const wait = touched ? rehideSeconds * 1000 : crowdedFor;
    const timer = setTimeout(() => dispatch({ type: 'hide-hidden' }), wait);
    return () => clearTimeout(timer);
  }, [hiddenShown, rehideSeconds, seen, touched]);

  return (
    <Scene on="ice">
      <div ref={scene} className="home-hero-bar" data-shown={hiddenShown}>
        <MenuBar
          model={model}
          dispatch={act}
          appearance={defaultAppearance}
          showIcon
          hideMenus
          settingsOpen={false}
          onMenu={() => act({ type: 'toggle-hidden' })}
        />
        <ThawBar model={model} />
      </div>
      <button
        type="button"
        aria-pressed={hiddenShown}
        onClick={() => act({ type: 'toggle-hidden' })}
        className="home-hint"
      >
        Click the dot in the menu bar
      </button>
    </Scene>
  );
}

/** The Thaw Bar under a notch. The scene crops a whole menu bar to the half that matters. */
export function NotchScene() {
  const [model, dispatch] = useReducer(menuBarReducer, {
    ...initialMenuBar,
    thawBar: true,
    hiddenShown: true,
  });
  return (
    <Scene on="glacier">
      <div className="home-crop" data-shown={model.hiddenShown}>
        <MenuBar
          model={model}
          dispatch={dispatch}
          appearance={{ ...defaultAppearance, shape: 'none' }}
          showIcon
          hideMenus={false}
          settingsOpen={false}
          onMenu={() => dispatch({ type: 'toggle-hidden' })}
        />
        <ThawBar model={model} />
      </div>
    </Scene>
  );
}

const sectionNames: Record<SectionId, string> = {
  visible: 'Visible',
  hidden: 'Hidden',
  alwaysHidden: 'Always Hidden',
};

const searchable = (Object.keys(sectionNames) as SectionId[])
  .flatMap((section) => initialMenuBar.sections[section].map((id) => ({ id, section })))
  .filter(({ id }) => barItems[id] && barItems[id].kind !== 'marker')
  // Hidden items first: they are the ones a person has to look for.
  .sort((a, b) => Number(a.section === 'visible') - Number(b.section === 'visible'));

/** Thaw's search over the items of the bar above, with the light that circles its field. */
export function SearchScene() {
  const [query, setQuery] = useState('');
  const wanted = query.trim().toLowerCase();
  const found = searchable.filter(({ id }) => barItems[id].name.toLowerCase().includes(wanted));
  return (
    <Scene on="cave" className="flex justify-center px-5 py-8 sm:py-12">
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
          {found.map(({ id, section }) => (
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
    </Scene>
  );
}

/** The Layout editor, and the menu bar it edits. */
export function LayoutScene() {
  const [model, dispatch] = useReducer(menuBarReducer, { ...initialMenuBar, hiddenShown: true });
  return (
    <Scene on="ice">
      <div className="home-crop" data-shown={model.hiddenShown}>
        <MenuBar
          model={model}
          dispatch={dispatch}
          appearance={defaultAppearance}
          showIcon
          hideMenus={false}
          settingsOpen
          onMenu={() => dispatch({ type: 'toggle-hidden' })}
        />
      </div>
      <div className="home-layout">
        <LayoutBars model={model} dispatch={dispatch} folded />
      </div>
    </Scene>
  );
}

const shapes = [
  { id: 'none', label: 'None' },
  { id: 'full', label: 'Full' },
  { id: 'split', label: 'Split' },
  { id: 'notch', label: 'Notch' },
] as const;

/** The bar's shape and tint, changed as the Appearance pane changes them. */
export function StyleScene() {
  const [model, dispatch] = useReducer(menuBarReducer, initialMenuBar);
  const [look, setLook] = useState<Appearance>({ ...defaultAppearance, tint: 'gradient' });
  return (
    <Scene on="glacier">
      <div className="home-crop">
        <MenuBar
          model={model}
          dispatch={dispatch}
          appearance={look}
          showIcon
          hideMenus={false}
          settingsOpen={false}
          onMenu={() => dispatch({ type: 'toggle-hidden' })}
        />
      </div>
      <div className="home-controls">
        <fieldset className="home-segments menu-glass">
          <legend className="sr-only">Shape</legend>
          {shapes.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={look.shape === id}
              onClick={() => setLook((current) => ({ ...current, shape: id }))}
            >
              {label}
            </button>
          ))}
        </fieldset>
        <fieldset className="home-segments menu-glass">
          <legend className="sr-only">Tint</legend>
          <button
            type="button"
            aria-pressed={look.tint === 'none'}
            onClick={() => setLook((current) => ({ ...current, tint: 'none' }))}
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
              onClick={() => setLook((current) => ({ ...current, tint: 'gradient', color: index }))}
              className="home-swatch"
            >
              <span style={{ background: `linear-gradient(90deg, ${tint.from}, ${tint.to})` }} />
            </button>
          ))}
        </fieldset>
      </div>
    </Scene>
  );
}
