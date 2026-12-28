'use client';

import { splitText } from 'kugiri';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import './reveal.css';

// The curve and the times of the library's own demo, a little shorter.
const ease = 'cubic-bezier(0.23, 1, 0.32, 1)';
const rising: Keyframe[] = [
  { transform: 'translateY(100%)', opacity: 0 },
  { transform: 'none', opacity: 1 },
];
const lifting: Keyframe[] = [
  { transform: 'translateY(1.25rem)', opacity: 0 },
  { transform: 'none', opacity: 1 },
];
// How long a unit takes and how long after the one before it starts, in milliseconds.
const pace = {
  lines: { duration: 1000, step: 90 },
  chars: { duration: 900, step: 55 },
  rise: { duration: 900, step: 80 },
};
// A line rises out of a mask, which reaches past the line for the descenders its tight leading
// leaves outside. Letters set closer than their own widths would be cut by a mask each, so they
// have none: whatever holds them clips them.
const masks = { lines: { lines: '0.22em' }, chars: undefined };

type Kind = keyof typeof pace;

/**
 * Brings text in as it comes on screen, once, on every page under the site's header (it stands
 * in SiteFrame, which outlives a page, so it starts over at each address): an element marked data-reveal="lines" or
 * "chars" is cut where the browser broke it (kugiri) and each piece rises into place;
 * "rise" lifts the element whole. A split is undone when its reveal ends, so the text wraps
 * again with the window. It draws nothing, and does nothing for a reader who asked for less
 * motion: the stylesheet beside it hides the marked elements only where this will show them.
 */
export function Reveal() {
  const pathname = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new address is a new page to bring in
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.documentElement;
    root.dataset.reveals = '';
    const undo = new Set<() => void>();
    let live = true;

    const show = (target: HTMLElement, delay: number) => {
      const kind = (target.dataset.reveal || 'rise') as Kind;
      const { duration, step } = pace[kind] ?? pace.rise;
      const timing = { duration, easing: ease, fill: 'backwards' as const };
      if (kind === 'rise') {
        target.dataset.revealed = '';
        target.animate(lifting, { ...timing, delay });
        return;
      }
      const split = splitText(target, { type: [kind], mask: masks[kind] });
      target.dataset.revealed = '';
      const playing = split[kind].map((unit, at) =>
        unit.animate(rising, { ...timing, delay: delay + at * step }),
      );
      const restore = () => {
        undo.delete(restore);
        split.revert();
      };
      undo.add(restore);
      Promise.all(playing.map((animation) => animation.finished)).then(restore, () => {});
    };

    const seen = new IntersectionObserver(
      (entries) => {
        const arriving = entries.filter((entry) => entry.isIntersecting);
        arriving.forEach((entry, at) => {
          seen.unobserve(entry.target);
          show(entry.target as HTMLElement, at * pace.rise.step);
        });
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    // The lines are where the fonts put them, so nothing is cut before they are in.
    document.fonts.ready.then(() => {
      if (!live) return;
      for (const target of document.querySelectorAll('[data-reveal]:not([data-revealed])')) {
        seen.observe(target);
      }
    });

    return () => {
      live = false;
      seen.disconnect();
      for (const restore of [...undo]) restore();
      delete root.dataset.reveals;
    };
  }, [pathname]);

  return null;
}
