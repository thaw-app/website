'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

export interface DocsBand {
  id: string;
  name: string;
  /** What it holds, drawn on the server. */
  body: ReactNode;
}

/**
 * The parts of the docs' front page, one at a time, as /features shows its groups: the row of
 * names puts another in the place of the one being read, and the page stays where it is. Each
 * has an address of its own, and every one is in the page's HTML.
 */
export function DocsBands({ label, bands }: { label: string; bands: DocsBand[] }) {
  const [current, setCurrent] = useState(bands[0].id);
  const start = useRef<HTMLDivElement>(null);

  // Only where the part's start has gone up out of the window, which would look like none.
  const toStart = () => {
    const top = start.current?.getBoundingClientRect().top ?? 0;
    if (top < 72) start.current?.scrollIntoView({ behavior: 'instant' });
  };

  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (bands.some((band) => band.id === id)) setCurrent(id);
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [bands]);

  return (
    <>
      <nav aria-label={label} className="page-tabs">
        {bands.map((band) => (
          <a
            key={band.id}
            href={`#${band.id}`}
            aria-current={current === band.id ? 'true' : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              window.history.replaceState(null, '', `#${band.id}`);
              setCurrent(band.id);
              toStart();
            }}
          >
            {band.name}
          </a>
        ))}
      </nav>
      {/* Clear of the header and the row of names, which stay at the top of the window. */}
      <div ref={start} aria-hidden className="scroll-mt-[calc(6.5rem+1px)]" />
      {bands.map((band) => (
        <section
          key={band.id}
          id={band.id}
          aria-labelledby={`${band.id}-title`}
          className="scroll-mt-28"
          // Put away by the page's own rule, not with `hidden`: without scripts every part has to
          // show (open-page.css).
          data-away={current !== band.id ? '' : undefined}
        >
          {band.body}
        </section>
      ))}
    </>
  );
}
