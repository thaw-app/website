'use client';

import { type ReactNode, useLayoutEffect, useRef } from 'react';

/**
 * A block that is marked as waiting until it is first scrolled into view, so that what is in
 * it can come in once (data-wait, which a style acts on). One already in view when the page
 * loads never waits, nor does any with reduced motion or without scripts.
 */
export function WaitForView({ children, className }: { children: ReactNode; className?: string }) {
  const block = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = block.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    element.dataset.wait = '';
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        delete element.dataset.wait;
        watcher.disconnect();
      },
      { threshold: 0.35 },
    );
    watcher.observe(element);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={block} className={className}>
      {children}
    </div>
  );
}
