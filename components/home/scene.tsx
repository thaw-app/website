'use client';

import { type ReactNode, type RefObject, useEffect, useState } from 'react';

/** What a scene is about: its name and what is said of it. */
export type SceneFeature = { title: string; detail: ReactNode };

/** Whether a scene's piece has come into view, which it does once. */
export function useSeen(piece: RefObject<HTMLDivElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!piece.current) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        watcher.disconnect();
      },
      { threshold: 0.6 },
    );
    watcher.observe(piece.current);
    return () => watcher.disconnect();
  }, [piece]);
  return seen;
}

/**
 * A feature's name and what is said of it, beside or over the piece that shows it. Thaw's
 * scenes (feature-scenes.tsx) and Floe's (floe-scenes.tsx) are both made of these.
 */
export function Scene({
  number,
  feature,
  kind = 'side',
  lead = false,
  flip = false,
  words,
  piece,
  children,
}: {
  number?: number;
  feature: SceneFeature;
  /** side has the piece beside the words, wide has it under them, and small is one of the
   * three that share a row. */
  kind?: 'side' | 'wide' | 'small';
  /** Whether it is the page's first statement, set at the size of the cover's. */
  lead?: boolean;
  /** Whether a side scene has its piece first. */
  flip?: boolean;
  /** What is said, where it is more than the feature's sentence. */
  words?: ReactNode;
  piece?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div
      className="home-scene"
      data-kind={kind}
      data-lead={lead || undefined}
      data-flip={flip || undefined}
    >
      <div className="home-scene-words">
        <h3 className="home-scene-title">
          {number && (
            <span aria-hidden className="home-scene-number">
              {String(number).padStart(2, '0')}
            </span>
          )}
          {feature.title}
        </h3>
        {words ?? <p>{feature.detail}</p>}
      </div>
      <div ref={piece} data-ui className="home-scene-piece dark">
        {children}
      </div>
    </div>
  );
}
