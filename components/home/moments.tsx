'use client';

import { PhoneOff, Video } from 'lucide-react';
import Image from 'next/image';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import cave from '@/assets/ice-cave.jpg';
import { MenuBar, ThawBar } from '@/components/desktop/menu-bar';
import {
  initialMenuBar,
  type MenuBarAction,
  type MenuBarModel,
} from '@/components/desktop/menu-bar-model';
import { type Appearance, defaultAppearance } from '@/components/desktop/model';

interface Moment {
  name: string;
  title: string;
  text: string;
}

/** The moments under a scene. Choosing one shows it there. */
function MomentList({
  moments,
  at,
  playing = false,
  onChoose,
}: {
  moments: readonly Moment[];
  at: number;
  playing?: boolean;
  onChoose: (index: number) => void;
}) {
  return (
    <ol className="home-moments">
      {moments.map(({ name, title, text }, index) => (
        <li key={name} data-current={index === at} data-playing={playing && index === at}>
          <button type="button" aria-pressed={index === at} onClick={() => onChoose(index)}>
            {name}
          </button>
          <h3 className="home-title font-display">{title}</h3>
          <p className="home-text">{text}</p>
        </li>
      ))}
    </ol>
  );
}

/** A menu bar that answers to its dot unless it is locked, as Zen Mode locks it. */
function MomentBar({
  sections,
  appearance = defaultAppearance,
  shown,
  onShown,
  locked = false,
}: {
  sections: MenuBarModel['sections'];
  appearance?: Appearance;
  shown: boolean;
  onShown: (shown: boolean) => void;
  locked?: boolean;
}) {
  // A phone shows too little of the bar, so there the hidden items open in the Thaw Bar.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 639px)');
    const update = () => setNarrow(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const model = { ...initialMenuBar, sections, hiddenShown: shown, thawBar: narrow };
  const act = ({ type }: MenuBarAction) => {
    if (!locked && type === 'toggle-hidden') onShown(!shown);
  };
  return (
    <div className="home-moment-bar" data-shown={shown}>
      <MenuBar
        model={model}
        dispatch={act}
        appearance={appearance}
        showIcon
        hideMenus
        settingsOpen={false}
        onMenu={() => act({ type: 'toggle-hidden' })}
      />
      <ThawBar model={model} />
    </div>
  );
}

// What Zen Mode does is as in MenuBarManager.toggleZenMode in Thaw. What turns it on in a call is the
// camera or the microphone: Thaw cannot tell that another app is sharing the screen, only that
// macOS itself is sharing or mirroring it (PresentationMonitor.swift).
const call: Moment[] = [
  {
    name: 'Before the call',
    title: 'It’s only you',
    text: 'The interview, the nap, the playlist. Your menu bar says a lot, and nobody else is reading it.',
  },
  {
    name: 'On the call',
    title: 'Now it’s everyone',
    text: 'Your camera or microphone comes on, and Zen Mode puts your hidden items away. A stray click won’t bring them back.',
  },
  {
    name: 'After the call',
    title: 'As you left it',
    text: 'Hang up and they return on their own.',
  },
];

const callSections: MenuBarModel['sections'] = {
  visible: ['wifi', 'thaw', 'control-center', 'clock'],
  hidden: ['told-interview', 'told-song', 'told-nap'],
  alwaysHidden: [],
};

// Each moment's time on screen, the first time through.
const lasts = 4500;

/** A call in three moments: a menu bar nobody would want to share, and Zen Mode putting it away. */
export function CallMoments({ children }: { children?: ReactNode }) {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(true);
  const scene = useRef<HTMLDivElement>(null);
  const onCall = at === 1;

  const go = (index: number) => {
    setAt(index);
    setShown(index !== 1);
  };
  const choose = (index: number) => {
    setPlaying(false);
    go(index);
  };

  // It plays through once, when it is first seen, unless the visitor asked for less motion.
  useEffect(() => {
    if (!scene.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlaying(true);
        watcher.disconnect();
      },
      { threshold: 0.6 },
    );
    watcher.observe(scene.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (at === call.length - 1) return setPlaying(false);
      setAt(at + 1);
      setShown(at + 1 !== 1);
    }, lasts);
    return () => clearTimeout(timer);
  }, [at, playing]);

  return (
    <section className="home-section" aria-labelledby="calls">
      <h2 id="calls" className="home-heading font-display max-w-[16ch]">
        Everyone can read your menu bar.
      </h2>
      <div className="flex flex-col gap-8">
        <div ref={scene}>
          {/* An ice cave in Iceland, by Davide Cantelli: CC0, from Wikimedia Commons. */}
          <div className="home-stage dark h-[24rem] sm:h-[34rem]">
            <Image
              src={cave}
              alt=""
              fill
              sizes="100vw"
              placeholder="blur"
              className="-z-10 object-cover"
            />
            <MomentBar
              sections={callSections}
              shown={shown}
              onShown={(next) => {
                setPlaying(false);
                setShown(next);
              }}
              locked={onCall}
            />
            <div className="home-call" data-on={onCall}>
              <div aria-hidden className="home-call-slide">
                <p>Where we go next</p>
                <p>Plan for the new year</p>
              </div>
              <div className="home-call-bar">
                <p role="status">{onCall ? 'Zen Mode is on' : ''}</p>
                <button type="button" className="press" onClick={() => choose(onCall ? 2 : 1)}>
                  {onCall ? (
                    <PhoneOff aria-hidden className="size-4" />
                  ) : (
                    <Video aria-hidden className="size-4" />
                  )}
                  {onCall ? 'Leave the call' : 'Join the call'}
                </button>
              </div>
            </div>
          </div>
        </div>
        <MomentList moments={call} at={at} playing={playing} onChoose={choose} />
        {children && <p>{children}</p>}
      </div>
    </section>
  );
}
