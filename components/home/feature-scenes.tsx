'use client';

import { PhoneOff, Video } from 'lucide-react';
import { useEffect, useReducer, useRef, useState } from 'react';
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
  shapes,
  TintPiece,
  useNarrow,
} from './bar-pieces';
import { call, callSections, lasts, MomentList, whole } from './moments';
import { Scene, type SceneFeature, useSeen } from './scene';

const names = ['hide', 'search', 'zen', 'notch', 'profiles', 'layout', 'style'] as const;
type Name = (typeof names)[number];

/** What the scenes show, each with its name and what is said of it. */
export type SceneFeatures = Record<Name, SceneFeature>;
type Feature = SceneFeature;

const { visible, hidden } = initialMenuBar.sections;

// What a bar gathers with nobody keeping it: the items that are words, as a calendar's or a
// player's are, ahead of the icons. They are the ones the call would rather not show.
const kept: MenuBarModel['sections'] = {
  visible,
  hidden: [...callSections.hidden, ...hidden],
  alwaysHidden: [],
};

// A menu bar before Thaw: everything in it at once, and no Thaw icon to tidy it.
const crowded: MenuBarModel = {
  ...initialMenuBar,
  sections: {
    visible: [...kept.hidden, ...visible].filter(
      (id) => !['marker', 'thaw'].includes(barItems[id]?.kind ?? ''),
    ),
    hidden: [],
    alwaysHidden: [],
  },
};

/**
 * What Thaw does, as scenes down the page: each feature has a menu bar of its own that shows
 * it once when it comes into view, and answers to the visitor after that.
 */
export function FeatureScenes({ features }: { features: SceneFeatures }) {
  return (
    <div className="home-scenes">
      <HideScene feature={features.hide} />
      <SearchScene feature={features.search} />
      <ZenScene feature={features.zen} />
      <NotchScene feature={features.notch} />
      <div className="home-scenes-rest">
        <ProfilesScene feature={features.profiles} />
        <LayoutScene feature={features.layout} />
        <StyleScene feature={features.style} />
      </div>
    </div>
  );
}

/** A scene's own menu bar: the phone's opens its hidden items in the Thaw Bar. */
function useBar(start: Partial<MenuBarModel>, tight = false) {
  const narrow = useNarrow();
  const [model, dispatch] = useReducer(menuBarReducer, { ...initialMenuBar, ...start });
  const thawBar = start.thawBar || narrow || tight;
  return { model: { ...model, thawBar }, dispatch, narrow };
}

function Bar({
  model,
  act,
  appearance = whole,
  quiet = false,
  menus = false,
  long = false,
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
      />
      <ThawBar model={model} />
    </div>
  );
}

const still = () => {};

/** The same bar twice: as it was, and with Thaw, which tidies it once by itself. */
function HideScene({ feature }: { feature: Feature }) {
  const piece = useRef<HTMLDivElement>(null);
  const seen = useSeen(piece);
  const [touched, setTouched] = useState(false);
  const { model, dispatch, narrow } = useBar({ hiddenShown: true });

  useEffect(() => {
    if (!seen || touched) return;
    const timer = setTimeout(() => dispatch({ type: 'hide-hidden' }), looksFor);
    return () => clearTimeout(timer);
  }, [seen, touched, dispatch]);

  const act = (action: MenuBarAction) => {
    setTouched(true);
    dispatch(action);
  };
  return (
    <Scene number={1} feature={feature} kind="wide" piece={piece}>
      <div className="home-scene-pair">
        <div>
          <p>Before</p>
          <div aria-hidden inert className="home-scene-bar" data-menus data-notch="false">
            <MenuBar
              model={crowded}
              dispatch={still}
              appearance={whole}
              showIcon={false}
              hideMenus={false}
              settingsOpen={false}
              onMenu={still}
            />
          </div>
        </div>
        <div>
          <p>With Thaw</p>
          {/* A phone's Thaw Bar has room for the icons and not for the words. */}
          <Bar model={narrow ? model : { ...model, sections: kept }} act={act} quiet menus />
        </div>
      </div>
      <button
        type="button"
        aria-pressed={model.hiddenShown}
        onClick={() => act({ type: 'toggle-hidden' })}
        className="home-hint"
      >
        Click the dot in the menu bar
      </button>
    </Scene>
  );
}

function SearchScene({ feature }: { feature: Feature }) {
  const { model, dispatch } = useBar({});
  return (
    <Scene number={2} feature={feature}>
      <Bar model={model} act={dispatch} />
      <SearchPiece />
    </Scene>
  );
}

/** A call in three moments: Zen Mode puts the hidden items away, and locks the way back. */
function ZenScene({ feature }: { feature: Feature }) {
  const piece = useRef<HTMLDivElement>(null);
  const seen = useSeen(piece);
  const [touched, setTouched] = useState(false);
  const [moment, setMoment] = useState(0);
  const [playing, setPlaying] = useState(false);
  const { model, dispatch } = useBar({ hiddenShown: true });
  const onCall = moment === 1;

  // It plays through once, unless the visitor got there first.
  useEffect(() => {
    if (!seen || touched) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timers = [
      setTimeout(() => {
        setMoment(1);
        setPlaying(!calm);
        dispatch({ type: 'hide-hidden' });
      }, looksFor),
    ];
    if (!calm) {
      timers.push(
        setTimeout(() => {
          setMoment(2);
          setPlaying(false);
          dispatch({ type: 'show-hidden' });
        }, looksFor + lasts),
      );
    }
    return () => timers.forEach(clearTimeout);
  }, [seen, touched, dispatch]);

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

  return (
    <Scene
      number={3}
      feature={feature}
      kind="wide"
      piece={piece}
      words={
        <div className="home-scene-moments">
          <MomentList moments={call} at={moment} playing={playing} onChoose={goTo} />
        </div>
      }
    >
      <Bar model={{ ...model, sections: callSections }} act={act} quiet long />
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
    </Scene>
  );
}

/** The Thaw Bar under a notch, with the items the notch would cover. */
function NotchScene({ feature }: { feature: Feature }) {
  const { model, dispatch, narrow } = useBar({ hiddenShown: true, thawBar: true });
  return (
    <Scene number={4} feature={feature} kind="wide">
      <Bar
        model={model}
        act={dispatch}
        // A phone is too narrow to fit a notch.
        appearance={narrow ? whole : { ...whole, shape: 'notch' }}
      />
    </Scene>
  );
}

function ProfilesScene({ feature }: { feature: Feature }) {
  const [profile, setProfile] = useState(0);
  const { model, dispatch } = useBar({}, true);
  const { sections, look } = profiles[profile];
  return (
    <Scene feature={feature} kind="small">
      <Bar model={{ ...model, sections }} act={dispatch} appearance={look} />
      <Segments
        name="Profiles"
        options={profiles.map(({ name }, index) => ({
          label: name,
          on: index === profile,
          choose: () => setProfile(index),
        }))}
      />
    </Scene>
  );
}

/** The editor under the bar it edits: what is moved in one moves in the other. */
function LayoutScene({ feature }: { feature: Feature }) {
  const { model, dispatch } = useBar({}, true);
  return (
    <Scene feature={feature} kind="small">
      <Bar model={model} act={dispatch} />
      <div className="home-layout">
        <LayoutBars model={model} dispatch={dispatch} folded />
      </div>
    </Scene>
  );
}

function StyleScene({ feature }: { feature: Feature }) {
  const [look, setLook] = useState<Appearance>({ ...whole, shape: 'split', tint: 'gradient' });
  const { model, dispatch } = useBar({}, true);
  return (
    <Scene feature={feature} kind="small">
      <Bar model={model} act={dispatch} appearance={look} />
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
    </Scene>
  );
}
