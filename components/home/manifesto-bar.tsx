'use client';

import {
  type CSSProperties,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { system } from '@/components/desktop/icons';

// What a menu bar that is rented keeps saying.
const nags = ['Upgrade to Pro', 'Trial expired', 'Subscribe'];
// How long they are left to be read before Thaw puts them away.
const reads = 1100;

type State = 'waiting' | 'shown' | 'clean';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Whether the element with this id has come into view, which it does once. */
function useSeenById(id: string) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const target = document.getElementById(id);
    if (!target) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        watcher.disconnect();
      },
      { threshold: 0.6 },
    );
    watcher.observe(target);
    return () => watcher.disconnect();
  }, [id]);
  return seen;
}

// How tall the site's header is, which is the strip of the window the section is watched in.
const header = 56;

/**
 * Says on the page's root while the section is under the site's header, whose glass would
 * otherwise turn the orange brown (manifesto.css makes it solid for as long).
 */
function useUnderHeader(part: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = part.current?.closest('section');
    if (!section) return;
    const root = document.documentElement;
    let watcher: IntersectionObserver | undefined;
    const watch = () => {
      watcher?.disconnect();
      watcher = new IntersectionObserver(
        ([entry]) => root.toggleAttribute('data-over-poster', entry.isIntersecting),
        { rootMargin: `0px 0px -${Math.max(0, window.innerHeight - header)}px 0px` },
      );
      watcher.observe(section);
    };
    watch();
    window.addEventListener('resize', watch);
    return () => {
      watcher?.disconnect();
      window.removeEventListener('resize', watch);
      root.removeAttribute('data-over-poster');
    };
  }, [part]);
}

/**
 * The bar at the top of the orange section. Its three labels go into Thaw's dot one after
 * another the first time the headline under it is seen, and the bar stays clean: the dot
 * brings them back to be put away again. With reduced motion it is clean from the start and
 * the dot shows and hides them. The labels are a joke for the eye and are not Thaw's: a
 * screen reader is told of the dot alone, and never of them.
 */
export function ManifestoBar({ startsWith }: { startsWith: string }) {
  const bar = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLButtonElement>(null);
  const seen = useSeenById(startsWith);
  useUnderHeader(bar);
  const [state, setState] = useState<State>('waiting');
  // How far each label's middle is from the dot's, which is how far it travels.
  const [travel, setTravel] = useState<number[]>([]);

  useLayoutEffect(() => {
    if (!bar.current) return;
    const measure = () => {
      if (!bar.current || !dot.current) return;
      const to = dot.current.offsetLeft + dot.current.offsetWidth / 2;
      const labels = bar.current.querySelectorAll<HTMLElement>('.manifesto-nag');
      setTravel(
        Array.from(labels, (label) => Math.round(to - label.offsetLeft - label.offsetWidth / 2)),
      );
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(bar.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (still()) setState('clean');
  }, []);

  useEffect(() => {
    if (state === 'clean' || still()) return;
    if (state === 'waiting' && !seen) return;
    const timer = setTimeout(() => setState('clean'), reads);
    return () => clearTimeout(timer);
  }, [state, seen]);

  const clean = state === 'clean';

  return (
    <div ref={bar} className="manifesto-bar" data-state={state}>
      <span className="manifesto-app" aria-hidden>
        {/* biome-ignore lint/performance/noImgElement: a glyph at its exact size */}
        <img src={system.apple} alt="" className="manifesto-apple" />
        <span>Finder</span>
      </span>
      <span className="manifesto-items">
        {nags.map((nag, index) => (
          <span
            key={nag}
            className="manifesto-nag"
            style={
              {
                '--nth': nags.length - 1 - index,
                '--to': `${travel[index] ?? 0}px`,
              } as CSSProperties
            }
            aria-hidden
          >
            {nag}
          </span>
        ))}
        <button
          ref={dot}
          type="button"
          className="manifesto-dot"
          aria-pressed={clean}
          aria-label="Thaw: hide the items"
          onClick={() => setState(clean ? 'shown' : 'clean')}
        >
          <span className="manifesto-hint">Press the dot to replay</span>
        </button>
        {/* biome-ignore lint/performance/noImgElement: a glyph at its exact size */}
        <img src={system.wifi} alt="" className="manifesto-wifi" />
      </span>
    </div>
  );
}
