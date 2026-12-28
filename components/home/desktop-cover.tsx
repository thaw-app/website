'use client';

import { PhoneOff, Video } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useReducer, useRef, useState } from 'react';
import '@/components/desktop/thaw-window.css';
import { MenuBar, ThawBar } from '@/components/desktop/menu-bar';
import {
  initialMenuBar,
  type MenuBarAction,
  type MenuBarModel,
  menuBarReducer,
} from '@/components/desktop/menu-bar-model';
import { CallsLink, SearchPiece } from './bar-pieces';
import { followTurn, plainQuery } from './cover-turn';
import { kept } from './feature-scenes';
import { call, callSections, MomentList, whole } from './moments';
import type { SceneFeature } from './scene';

// The cover's Mac has no song in any of its steps: its Live Activity is in the scene further
// down.
function songless(sections: MenuBarModel['sections']): MenuBarModel['sections'] {
  return { ...sections, hidden: sections.hidden.filter((id) => id !== 'told-song') };
}
const coverKept = songless(kept);
const coverCall = songless(callSections);

type State = { step: 0 | 1 | 2 | 3; shown: boolean; from: number; moment?: number };

/**
 * What the desktop shows, in order, and where each state starts: in screens scrolled since
 * the cover became a desktop, or under zero in the share of that turn still to come.
 */
function tourOf(bar: boolean) {
  // With the bar on the cover from the start, the turn is what tidies it. The first step says
  // so as it happens, in place of the cover's words, and is held for about as long again:
  // said after the bar was tidy, it explained nothing. Without the bar the step is there
  // first, with the bar it has just brought, and tidies it a little later.
  const first: State[] = bar
    ? [{ step: 1, shown: false, from: -0.33 }]
    : [
        { step: 1, shown: true, from: 0 },
        { step: 1, shown: false, from: 0.25 },
      ];
  const search = bar ? 0.15 : 0.6;
  const states: State[] = [
    { step: 0, shown: true, from: Number.NEGATIVE_INFINITY },
    ...first,
    { step: 2, shown: false, from: search },
    { step: 3, shown: true, from: search + 0.65, moment: 0 },
    { step: 3, shown: false, from: search + 0.9, moment: 1 },
    { step: 3, shown: true, from: search + 1.2, moment: 2 },
  ];
  return { states, search, steps: search + 1.45 };
}

// What the page types into the search once that step is reached: an item every bar on the
// site has, and one the search finds alone.
const sought = 'droppy';
// It is typed by the clock and not by the scroll, which took it back as the page went on:
// how long the field waits empty, and how long each letter takes, in milliseconds.
const typeAfter = 500;
const typeEvery = 110;

// With the bar on the cover from the start, the header of the site is out of sight until the
// page is scrolled (cover.css): it is all there once the page has gone this far, in pixels.
const headIn = 90;
// A pointer held this near the top of the window brings the header out too, in pixels, once
// it has stayed that long, in milliseconds: one on its way to the bar's own items goes by.
const edge = 12;
const dwell = 150;
// How long the header takes to come and go for a pointer (cover.css).
const slide = 200;

/**
 * The cover, held in place while the page is scrolled and turned into a desktop: the
 * photograph shrinks to a screen with the menu bar along its top, and the features are shown
 * in it one after another. The page is followed by cover-turn.ts, which Floe's cover shares.
 */
export function DesktopCover({
  features,
  bar: barFirst = false,
  children,
}: {
  /** The three it shows: hiding, search and Zen Mode. */
  features: readonly [SceneFeature, SceneFeature, SceneFeature];
  /** The menu bar is on the cover before anything is scrolled, crowded, and the turn tidies it. */
  bar?: boolean;
  /** The cover itself. */
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<State['step']>(0);
  const [live, setLive] = useState(false);
  const [typed, setTyped] = useState(0);
  const [moment, setMoment] = useState(0);
  const [model, dispatch] = useReducer(menuBarReducer, { ...initialMenuBar, hiddenShown: true });
  const onCall = step === 3 && moment === 1;

  // The search is typed each time its step is reached, and left as it is when the page goes
  // on: emptied first, which gives the field back to the page if a visitor had typed in it.
  useEffect(() => {
    if (step !== 2) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let letters = calm ? sought.length - 1 : 0;
    let timer = 0;
    const type = () => {
      letters += 1;
      setTyped(letters);
      if (letters < sought.length) timer = window.setTimeout(type, typeEvery);
    };
    setTyped(0);
    timer = window.setTimeout(type, calm ? 0 : typeAfter);
    return () => window.clearTimeout(timer);
  }, [step]);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const { states } = tourOf(barFirst);
    const plain = window.matchMedia(plainQuery);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    // The header belongs to every page, so nothing of it is changed but one number it is given
    // while this cover is on the page, which only this page's stylesheet reads.
    const heads = barFirst
      ? [document.getElementById('nd-nav'), element.querySelector<HTMLElement>('.home-bar')]
      : [];
    let headDrawn = '';
    // Whether a pointer has asked for the header, and what is waiting to act on it.
    let wanted = false;
    let later = 0;

    // The header for a pointer: out while data-head is "in", and on its way back while it is
    // "out", which is only there for the stylesheet to move it and not snap it.
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const release = () => {
      window.clearTimeout(later);
      wanted = false;
      element.removeAttribute('data-head');
    };
    const settle = () => {
      element.dataset.head = wanted ? 'in' : 'out';
      if (!wanted) later = window.setTimeout(release, slide);
    };
    const want = (next: boolean) => {
      if (next === wanted) return;
      wanted = next;
      window.clearTimeout(later);
      later = window.setTimeout(settle, dwell);
    };
    const held = () => fine.matches && !plain.matches && !calm.matches && headDrawn !== '1.000';
    const point = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !held()) return;
      // Once out, it stays while the pointer is on it or on the bar it has pushed down: a
      // bar that left as the pointer reached for its dot would be no use.
      const strip = element.dataset.head === 'in' ? heads[1]?.firstElementChild : null;
      const floor = strip ? strip.getBoundingClientRect().bottom + edge : edge;
      want(event.clientY <= floor);
    };
    // A pointer that leaves the window over its top edge was moved to that edge, however
    // fast: the header is out for it, until it is back in the window and lower down.
    const leave = (event: PointerEvent) =>
      want(event.pointerType === 'mouse' && held() && event.clientY <= edge);

    const stop = followTurn(element, {
      starts: states.map((state) => state.from),
      scrolled(past) {
        const head = Math.min(1, past / headIn).toFixed(3);
        if (head === headDrawn) return;
        headDrawn = head;
        for (const part of heads) part?.style.setProperty('--home-h', head);
        // Scrolled this far the header is there for the page, where a pointer had it.
        if (past >= headIn) release();
      },
      show({ state, live: nowLive }) {
        setLive(nowLive);
        if (state === null) return;
        const reached = states[state];
        setStep(reached.step);
        // Each state sets the bar once, when the page reaches it: a visitor's own click
        // stays until the next one.
        dispatch({ type: reached.shown ? 'show-hidden' : 'hide-hidden' });
        setMoment(reached.moment ?? 0);
      },
    });
    if (barFirst) {
      window.addEventListener('pointermove', point, { passive: true });
      document.documentElement.addEventListener('pointerleave', leave);
      // Where it was left before this could listen (lib/pointer-before.ts).
      const before = window.pointerY ?? -1;
      if (before >= 0 && held()) want(before <= edge);
    }
    return () => {
      stop();
      release();
      window.removeEventListener('pointermove', point);
      document.documentElement.removeEventListener('pointerleave', leave);
      for (const part of heads) part?.style.removeProperty('--home-h');
    };
  }, [barFirst]);

  const act = (action: MenuBarAction) => {
    // Zen Mode locks the ways to bring the items back.
    if (!(onCall && action.type === 'toggle-hidden')) dispatch(action);
  };
  const goTo = (index: number) => {
    setMoment(index);
    dispatch({ type: index === 1 ? 'hide-hidden' : 'show-hidden' });
  };
  const bar = { ...model, sections: step === 3 ? coverCall : coverKept };

  return (
    <div
      ref={track}
      className="home-cover"
      data-step={step}
      data-live={live}
      data-bar={barFirst}
      style={{ '--home-steps': tourOf(barFirst).steps } as CSSProperties}
    >
      <div className="home-stage">
        <div className="home-screen">
          {children}
          <div data-ui className="home-desk home-scene-piece dark" inert={!live && !barFirst}>
            <h2 className="sr-only">Features</h2>
            <div className="home-bar">
              <div
                className="home-scene-bar"
                data-menus
                data-shown={bar.hiddenShown}
                data-notch="false"
              >
                <MenuBar
                  model={bar}
                  dispatch={act}
                  appearance={whole}
                  showIcon
                  hideMenus
                  settingsOpen={false}
                  onMenu={() => act({ type: 'toggle-hidden' })}
                />
                <ThawBar model={bar} />
              </div>
            </div>

            <div className="home-desk-pieces">
              <div className="home-desk-piece" data-current={step === 1} inert={step !== 1}>
                <button
                  type="button"
                  aria-pressed={bar.hiddenShown}
                  onClick={() => act({ type: 'toggle-hidden' })}
                  className="home-hint"
                >
                  Click the dot in the menu bar
                </button>
              </div>
              <div className="home-desk-piece" data-current={step === 2} inert={step !== 2}>
                <SearchPiece typed={sought.slice(0, typed)} />
              </div>
              <div className="home-desk-piece" data-current={step === 3} inert={step !== 3}>
                <div className="home-call-scene" data-on={onCall}>
                  <div aria-hidden className="home-call-slide">
                    <p>Where we go next</p>
                    <p>Plan for the new year</p>
                  </div>
                  <div className="home-call">
                    <p role="status">{onCall ? 'Zen Mode is on' : ''}</p>
                    <button type="button" className="press" onClick={() => goTo(onCall ? 2 : 1)}>
                      {onCall ? (
                        <PhoneOff aria-hidden className="size-4" />
                      ) : (
                        <Video aria-hidden className="size-4" />
                      )}
                      {onCall ? 'Leave the call' : 'Join the call'}
                    </button>
                  </div>
                  <CallsLink />
                </div>
              </div>
            </div>

            <div className="home-words">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="home-scene-words"
                  data-current={step === index + 1}
                  inert={step !== index + 1}
                >
                  <h3 className="home-scene-title">
                    <span aria-hidden className="home-scene-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    {feature.title}
                  </h3>
                  {index === 2 ? (
                    <div className="home-scene-moments">
                      <MomentList moments={call} at={moment} onChoose={goTo} />
                    </div>
                  ) : (
                    <p>{feature.detail}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div aria-hidden className="home-rim" />
        </div>
      </div>
    </div>
  );
}
