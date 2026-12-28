'use client';

import { Moon } from 'lucide-react';
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react';
import '@/components/desktop/thaw-window.css';
import { LayoutBars } from '@/components/desktop/layout-bars';
import { barItems, type MenuBarAction } from '@/components/desktop/menu-bar-model';
import { forPages } from '@/lib/for-pages';
import { Bar, profiles, SearchPiece, useBar } from './bar-pieces';
import { lasts, MomentList, whole } from './moments';
import { useSeen } from './scene';
import { ThawBarPiece, type ThawBarPlace } from './thaw-bar-scene';
import './for-pages.css';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Three moments that play through once when their piece is first seen, as a call's do
 * (moments.tsx), and stop when the visitor chooses one.
 */
function useMoments(piece: RefObject<HTMLDivElement | null>) {
  const seen = useSeen(piece);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (seen && !calm()) setPlaying(true);
  }, [seen]);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (at === 2) setPlaying(false);
      else setAt(at + 1);
    }, lasts);
    return () => clearTimeout(timer);
  }, [at, playing]);

  const choose = (index: number) => {
    setPlaying(false);
    setAt(index);
  };
  return { seen, at, playing, choose };
}

/** A page's three moments under the piece that shows them, as the page on calls has its own. */
function Moments({
  page,
  piece,
  at,
  playing,
  choose,
  children,
}: {
  page: keyof typeof forPages;
  piece: RefObject<HTMLDivElement | null>;
  at: number;
  playing: boolean;
  choose: (index: number) => void;
  children: ReactNode;
}) {
  const { heading, moments } = forPages[page];
  const id = `${page}-moments`;
  return (
    <section className="home-section" aria-labelledby={id}>
      <h2 id={id} className="home-heading font-display">
        {heading}
      </h2>
      <div className="flex flex-col gap-8">
        <div ref={piece} data-ui data-page={page} className="home-scene-piece for-piece dark">
          {children}
        </div>
        <MomentList moments={moments} at={at} playing={playing} onChoose={choose} />
      </div>
    </section>
  );
}

const notched = { ...whole, shape: 'notch' } as const;
const places: ThawBarPlace[] = ['bar', 'left', 'notch'];

/**
 * The items a notch would cover, in each of the three places they can show: the Thaw Bar under
 * the menu bar, in its layouts, then the menu bar's left, then the notch, as Droppy shows them.
 */
export function NotchMoments() {
  const piece = useRef<HTMLDivElement>(null);
  const { seen, at, playing, choose } = useMoments(piece);
  return (
    <Moments page="notch" piece={piece} at={at} playing={playing} choose={choose}>
      <ThawBarPiece
        seen={seen}
        appearance={notched}
        place={places[at]}
        names={false}
        onLayout={() => choose(0)}
      />
    </Moments>
  );
}

// What the page types into the search: an item that is hidden in the demo's bar.
const sought = 'git';
const typeAfter = 500;
const typeEvery = 160;

/** How much of the word the page has typed so far, while it is typing. */
function useTyped(typing: boolean) {
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (!typing) return setTyped(0);
    if (calm()) return setTyped(sought.length);
    const timers = Array.from(sought, (_, index) =>
      setTimeout(() => setTyped(index + 1), typeAfter + typeEvery * index),
    );
    return () => timers.forEach(clearTimeout);
  }, [typing]);
  return sought.slice(0, typed);
}

// ItemHints.swift letters the items the bar is showing from left to right, home row first, and
// leaves Thaw's own icon out.
const homeRow = 'asdfghjkl';
const lettered = (ids: string[]) =>
  ids.filter((id) => barItems[id] && !['thaw', 'marker'].includes(barItems[id].kind ?? ''));

/** An item that has a letter, and how far along the bar its middle is, in hundredths. */
type Mark = { id: string; left: number };

/** Where the bar's items are, for the ones a window this wide draws. */
function marksOf(room: HTMLElement, ids: string[]): Mark[] {
  const box = room.getBoundingClientRect();
  const marks: Mark[] = [];
  for (const id of ids) {
    const item = room.querySelector(`[data-section="visible"] [data-id="${id}"]`);
    const place = item?.getBoundingClientRect();
    if (!place?.width) continue;
    marks.push({ id, left: ((place.left + place.width / 2 - box.left) / box.width) * 100 });
  }
  return marks.slice(0, homeRow.length);
}

/** The menu bar from the keyboard: search by name, a letter for each item, and Layout's arrows. */
export function KeyboardMoments() {
  const piece = useRef<HTMLDivElement>(null);
  const { seen, at, playing, choose } = useMoments(piece);
  const { model, dispatch } = useBar({}, true);
  const typed = useTyped(seen && at === 0);

  // The letters are out while their moment is, until one is typed.
  const row = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [hinting, setHinting] = useState(false);
  const [clicked, setClicked] = useState<string>();
  const [was, setWas] = useState(at);
  if (at !== was) {
    setWas(at);
    setHinting(at === 1);
    setClicked(undefined);
  }
  const order = lettered(model.sections.visible).join();
  useEffect(() => {
    const room = row.current;
    if (!room || !hinting) return setMarks([]);
    // The letters and the Thaw Bar open in the same place, so one puts the other away.
    dispatch({ type: 'hide-hidden' });
    const measure = () => setMarks(marksOf(room, order.split(',')));
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(room);
    return () => watcher.disconnect();
  }, [hinting, order, dispatch]);

  const act = (action: MenuBarAction) => {
    setHinting(false);
    dispatch(action);
  };

  // A letter clicks its item and any other puts the letters away, as in the app. Keys meant
  // for a field or a shortcut of the browser's are left alone.
  useEffect(() => {
    if (!hinting) return;
    const type = (event: KeyboardEvent) => {
      const field = event.target instanceof HTMLElement && event.target.closest('input, textarea');
      if (field || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== 'Escape' && !/^[a-z]$/i.test(event.key)) return;
      const index = homeRow.indexOf(event.key.toLowerCase());
      setClicked(marks[index]?.id);
      setHinting(false);
    };
    window.addEventListener('keydown', type);
    return () => window.removeEventListener('keydown', type);
  }, [hinting, marks]);

  return (
    <Moments page="keyboard" piece={piece} at={at} playing={playing} choose={choose}>
      <div ref={row} className="for-letters">
        <Bar model={model} act={act} />
        {marks.map(({ id, left }, index) => (
          <span key={id} className="for-letter" style={{ left: `${left}%` }}>
            {homeRow[index].toUpperCase()}
            <span className="sr-only"> {barItems[id].name}</span>
          </span>
        ))}
      </div>
      <div className="for-stage">
        {at === 0 && <SearchPiece typed={typed} />}
        {at === 1 && (
          <>
            <button
              type="button"
              className="home-hint"
              aria-pressed={hinting}
              onClick={() => {
                setClicked(undefined);
                setHinting(!hinting);
              }}
            >
              {hinting ? 'Type a letter' : 'Press the shortcut'}
            </button>
            <p role="status" className="for-status">
              {clicked ? `Thaw clicks ${barItems[clicked].name}` : ''}
            </p>
          </>
        )}
        {at === 2 && (
          <>
            <div className="home-layout">
              <LayoutBars model={model} dispatch={dispatch} folded optionMoves />
            </div>
            <p className="for-status">Arrow keys go from item to item. Option moves it.</p>
          </>
        )}
      </div>
    </Moments>
  );
}

const [work, personal] = profiles;

/**
 * A Focus in three moments: the profile set for the display, the one bound to the Focus while
 * it lasts, and the display's again when it ends.
 */
export function ProfilesMoments() {
  const piece = useRef<HTMLDivElement>(null);
  const { at, playing, choose } = useMoments(piece);
  const { model, dispatch } = useBar({}, true);
  const focused = at === 1;
  const { name, sections, look } = focused ? work : personal;
  return (
    <Moments page="profiles" piece={piece} at={at} playing={playing} choose={choose}>
      <Bar model={{ ...model, sections }} act={dispatch} appearance={look} />
      <div className="home-call" data-on={focused}>
        <p role="status">{name} profile</p>
        <button type="button" className="press" onClick={() => choose(focused ? 2 : 1)}>
          <Moon aria-hidden className="size-4" />
          {focused ? 'Turn off Work Focus' : 'Turn on Work Focus'}
        </button>
      </div>
    </Moments>
  );
}
