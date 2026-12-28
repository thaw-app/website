'use client';

import { type CSSProperties, type ReactNode, useEffect, useReducer, useRef, useState } from 'react';
import '@/components/desktop/thaw-window.css';
import { MenuBar } from '@/components/desktop/menu-bar';
import { initialMenuBar, menuBarReducer } from '@/components/desktop/menu-bar-model';
import { followTurn } from './cover-turn';
import { LauncherPiece } from './floe-scenes';
import { whole } from './moments';
import type { SceneFeature } from './scene';

type State = { step: 0 | 1 | 2 | 3; shown: boolean; from: number };

/**
 * What the desktop shows, in order, and where each state starts: in screens scrolled since
 * the cover became a desktop, or under zero in the share of that turn still to come. The
 * launcher opens as the turn ends, and the last state is Thaw's action run from it: the bar
 * over the desktop shows what it hides.
 */
const states: State[] = [
  { step: 0, shown: false, from: Number.NEGATIVE_INFINITY },
  { step: 1, shown: false, from: -0.1 },
  { step: 2, shown: false, from: 0.65 },
  { step: 3, shown: false, from: 1.35 },
  { step: 3, shown: true, from: 1.75 },
];
/** How far the page goes with the desktop held, in screens. */
const length = 2.05;

// What the page types into the launcher in each step: what the demo under it asks a visitor to
// type, a quicklink by its keyword, and the app whose actions the last step is about.
const sought = ['settings', 'wiki floe', 'thaw'];
// A letter for this much of a screen, starting this long after its step, and all of them
// taken back within this much before the next.
const pace = 0.03;
const wait = 0.06;
const clears = 0.08;

/** How much of a state's search is typed, so far into the page. */
function typedAt(state: number, into: number) {
  const { step } = states[state];
  if (step === 0) return 0;
  const letters = sought[step - 1].length;
  const from = states.find((candidate) => candidate.step === step)?.from ?? 0;
  const next = states.find((candidate) => candidate.step > step)?.from;
  // The first step waits for the turn to end, which is where the page is at zero.
  const typed = Math.floor((into - Math.max(from, 0) - wait) / pace);
  const kept = next === undefined ? letters : Math.floor(((next - into) / clears) * letters);
  return Math.max(0, Math.min(letters, typed, kept));
}

/**
 * Floe's cover, held in place while the page is scrolled and turned into a desktop, as Thaw's
 * is (desktop-cover.tsx): the photograph shrinks to a screen, and Floe opens over it and
 * searches as the page goes on. The header of the site stays where it is, and the bar of the
 * Mac is there as furniture: the menu bar is Thaw's to show, not Floe's.
 */
export function FloeCover({
  features,
  children,
}: {
  /** What the three steps say: the search, a quicklink and Thaw's actions. */
  features: readonly [SceneFeature, SceneFeature, SceneFeature];
  /** The cover itself. */
  children: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<State['step']>(0);
  const [live, setLive] = useState(false);
  const [typed, setTyped] = useState(0);
  const [open, setOpen] = useState(false);
  // What a visitor typed in place of the page, until the next step.
  const [own, setOwn] = useState<string | null>(null);
  const [bar, dispatch] = useReducer(menuBarReducer, initialMenuBar);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    return followTurn(element, {
      starts: states.map((state) => state.from),
      typed: typedAt,
      show({ state, live: nowLive, typed: nowLetters }) {
        setLive(nowLive);
        setTyped(nowLetters);
        if (state === null) return;
        const reached = states[state];
        setStep(reached.step);
        // Each state sets the launcher and the bar once, when the page reaches it: what a
        // visitor did to them stays until the next one.
        setOpen(reached.step !== 0);
        setOwn(null);
        dispatch({ type: reached.shown ? 'show-hidden' : 'hide-hidden' });
      },
    });
  }, []);

  return (
    <div
      ref={track}
      className="home-cover"
      data-step={step}
      data-live={live}
      data-bar="false"
      style={{ '--home-steps': length } as CSSProperties}
    >
      <div className="home-stage">
        <div className="home-screen">
          {children}
          <div data-ui className="home-desk home-scene-piece dark" inert={!live}>
            <h2 className="sr-only">Features</h2>
            <div aria-hidden className="home-bar" inert>
              <div className="home-scene-bar" data-menus data-notch="false">
                <MenuBar
                  model={bar}
                  dispatch={dispatch}
                  appearance={whole}
                  showIcon
                  hideMenus={false}
                  settingsOpen={false}
                  onMenu={() => dispatch({ type: 'toggle-hidden' })}
                />
              </div>
            </div>

            <div className="home-desk-pieces">
              <div className="home-desk-piece" data-current={step !== 0} inert={step === 0}>
                <LauncherPiece
                  query={own ?? (step === 0 ? '' : sought[step - 1].slice(0, typed))}
                  open={open}
                  said={own !== null}
                  onQuery={setOwn}
                  onOpen={setOpen}
                />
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
                  <p>{feature.detail}</p>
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
