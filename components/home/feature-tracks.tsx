'use client';

import { PhoneOff, Video } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useReducer, useRef, useState } from 'react';
import '@/components/desktop/thaw-window.css';
import { LayoutBars } from '@/components/desktop/layout-bars';
import { MenuBar, ThawBar } from '@/components/desktop/menu-bar';
import {
  barItems,
  initialMenuBar,
  type MenuBarAction,
  type MenuBarModel,
  menuBarReducer,
} from '@/components/desktop/menu-bar-model';
import type { Appearance } from '@/components/desktop/model';
import {
  CallsLink,
  looksFor,
  profiles,
  SearchPiece,
  Segments,
  sectionNames,
  shapes,
  TintPiece,
} from './bar-pieces';
import { call, callSections, lasts, MomentList, whole } from './moments';

type Sections = MenuBarModel['sections'];

const names = [
  'hide',
  'hover',
  'always',
  'swap',
  'profiles',
  'zen',
  'notch',
  'search',
  'layout',
  'style',
] as const;
type Name = (typeof names)[number];

/** What the bar can play, each with its name and what is said of it. */
export type TrackFeatures = Record<Name, { title: string; detail: ReactNode }>;

// What is on the list, in order: what sets Thaw apart comes first. A row can hold other ways
// of doing the same thing, listed under it.
const rows: { id: Name; also?: Name[] }[] = [
  { id: 'hide', also: ['hover', 'always', 'swap'] },
  { id: 'profiles' },
  { id: 'zen' },
  // { id: 'groups' },
  { id: 'notch' },
  { id: 'search' },
  { id: 'layout' },
  // { id: 'scriptable' },
  // { id: 'privacy' },
  { id: 'style' },
];

// The features the bar is full for when they are chosen.
const startsFull: Name[] = ['hide', 'notch', 'layout', 'zen'];

const { visible, hidden } = initialMenuBar.sections;
const stays = ['thaw', 'control-center', 'clock'];

const twoHidden: Sections = {
  visible,
  hidden: hidden.slice(2),
  alwaysHidden: hidden.slice(0, 2),
};

const swappedSections: Sections = {
  visible: [
    ...hidden.filter((id) => barItems[id]?.kind !== 'marker'),
    ...visible.filter((id) => stays.includes(id)),
  ],
  hidden: visible.filter((id) => !stays.includes(id)),
  alwaysHidden: [],
};

/**
 * What Thaw does, as the tracks of a record: a numbered list of features, and one menu bar
 * beside it that plays whichever is chosen. On a phone the bar opens under the chosen one.
 */
export function FeatureTracks({ features }: { features: TrackFeatures }) {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [touched, setTouched] = useState(false);
  const [moment, setMoment] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const [profile, setProfile] = useState(0);
  const [look, setLook] = useState<Appearance>({ ...whole, shape: 'split', tint: 'gradient' });
  const [model, dispatch] = useReducer(menuBarReducer, { ...initialMenuBar, hiddenShown: true });
  const tracks = useRef<HTMLDivElement>(null);
  const name = names[at];
  const row = rows.findIndex(({ id, also }) => id === name || also?.includes(name));
  const onCall = moment === 1;

  useEffect(() => {
    if (!tracks.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: '0px 0px -40% 0px' },
    );
    watcher.observe(tracks.current);
    return () => watcher.disconnect();
  }, []);

  // A phone's bar has no room beside the menus, so there the hidden items open in the Thaw Bar.
  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    dispatch({
      type: 'set',
      change: {
        // On a phone the editor would be under the Thaw Bar.
        hiddenShown: startsFull.includes(name) && !(narrow && name === 'layout'),
        alwaysHiddenShown: false,
        alwaysHidden: name === 'always',
        thawBar: name === 'notch' || narrow,
        revealOn: { click: true, hover: name === 'hover', scroll: false },
      },
    });
    setTouched(false);
    setMoment(0);
    setPlaying(false);
    setSwapped(false);
  }, [name, narrow]);

  // Each shows itself once, unless the visitor got there first.
  useEffect(() => {
    if (!seen || touched) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (change: () => void, after = looksFor) => timers.push(setTimeout(change, after));
    if (name === 'hide') later(() => dispatch({ type: 'hide-hidden' }));
    if (name === 'zen') {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      later(() => {
        setMoment(1);
        setPlaying(!still);
        dispatch({ type: 'hide-hidden' });
      });
      if (!still) {
        later(() => {
          setMoment(2);
          setPlaying(false);
          dispatch({ type: 'show-hidden' });
        }, looksFor + lasts);
      }
    }
    if (name === 'swap') later(() => setSwapped(true));
    if (name === 'hover') {
      later(() => dispatch({ type: 'show-hidden' }));
      later(() => dispatch({ type: 'hide-hidden' }), looksFor * 3);
    }
    if (name === 'always') {
      later(() => dispatch({ type: 'show-hidden' }));
      later(() => dispatch({ type: 'toggle-always-hidden' }), looksFor * 2);
    }
    return () => timers.forEach(clearTimeout);
  }, [seen, name, touched]);

  const act = (action: MenuBarAction) => {
    setTouched(true);
    // Zen Mode locks the ways to bring the items back.
    if (!(onCall && action.type === 'toggle-hidden')) dispatch(action);
  };
  const goTo = (index: number) => {
    setTouched(true);
    setPlaying(false);
    setMoment(index);
    dispatch({ type: index === 1 ? 'hide-hidden' : 'show-hidden' });
  };

  const sections: Partial<Record<Name, Sections>> = {
    always: twoHidden,
    swap: swapped ? swappedSections : undefined,
    profiles: profiles[profile].sections,
    zen: callSections,
  };
  const looks: Partial<Record<Name, Appearance>> = {
    notch: narrow ? whole : { ...whole, shape: 'notch' },
    profiles: profiles[profile].look,
    style: look,
  };
  const shownModel = { ...model, sections: sections[name] ?? model.sections };
  const appearance = looks[name] ?? whole;

  const pieces: Partial<Record<Name, ReactNode>> = {
    hide: (
      <button
        type="button"
        aria-pressed={model.hiddenShown}
        onClick={() => act({ type: 'toggle-hidden' })}
        className="home-hint"
      >
        Click the dot in the menu bar
      </button>
    ),
    search: <SearchPiece />,
    always: (
      <Segments
        name="Sections"
        options={[
          {
            label: sectionNames.hidden,
            on: model.hiddenShown,
            choose: () => act({ type: 'toggle-hidden' }),
          },
          {
            label: sectionNames.alwaysHidden,
            on: model.alwaysHiddenShown,
            choose: () => act({ type: 'toggle-always-hidden' }),
          },
        ]}
      />
    ),
    swap: (
      <button
        type="button"
        aria-pressed={swapped}
        onClick={() => {
          setTouched(true);
          setSwapped(!swapped);
        }}
        className="home-hint"
      >
        Swap
      </button>
    ),
    profiles: (
      <Segments
        name="Profiles"
        options={profiles.map(({ name: label }, index) => ({
          label,
          on: index === profile,
          choose: () => setProfile(index),
        }))}
      />
    ),
    zen: (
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
    ),
    layout: (
      <div className="home-layout">
        <LayoutBars model={model} dispatch={act} folded />
      </div>
    ),
    style: (
      <div className="home-controls">
        <Segments
          name="Shape"
          options={shapes.map(({ id, label }) => ({
            label,
            on: look.shape === id,
            choose: () => setLook({ ...look, shape: id }),
          }))}
        />
        <TintPiece look={look} onLook={setLook} />
      </div>
    ),
  };

  return (
    <div
      ref={tracks}
      className="home-show"
      style={{ '--count': rows.length, '--at': row } as CSSProperties}
    >
      <ol className="home-tracks">
        {rows.map(({ id, also }, index) => (
          <li key={id} data-current={index === row} style={{ '--i': index } as CSSProperties}>
            <h3>
              <button
                type="button"
                aria-current={id === name ? 'true' : undefined}
                onClick={() => setAt(names.indexOf(id))}
              >
                <span aria-hidden className="home-track-number">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {features[id].title}
              </button>
            </h3>
            {also && (
              <ul>
                {also.map((other) => (
                  <li key={other}>
                    <button
                      type="button"
                      aria-current={other === name ? 'true' : undefined}
                      onClick={() => setAt(names.indexOf(other))}
                    >
                      <span aria-hidden className="home-track-number" />
                      {features[other].title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>

      <div className="home-show-demo dark" data-notch={appearance.shape === 'notch'}>
        <div className="home-show-words">
          {names.map((id, index) =>
            id === 'zen' ? (
              <div key={id} data-current={index === at} inert={index !== at}>
                <MomentList moments={call} at={moment} playing={playing} onChoose={goTo} />
              </div>
            ) : (
              <p key={id} data-current={index === at} inert={index !== at}>
                {features[id].detail}
              </p>
            ),
          )}
        </div>
        <div data-ui className="home-show-bar" data-shown={model.hiddenShown}>
          <MenuBar
            model={shownModel}
            dispatch={act}
            appearance={appearance}
            showIcon
            hideMenus={name === 'zen'}
            settingsOpen={false}
            onMenu={() => act({ type: 'toggle-hidden' })}
          />
          <ThawBar model={shownModel} />
        </div>
        <div data-ui className="home-show-pieces">
          {names.map((id, index) => (
            <div key={id} data-current={index === at} inert={index !== at}>
              {pieces[id]}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
