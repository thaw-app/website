'use client';

import { useEffect, useState } from 'react';

/** How far under the window's top a part has to have come for its tab to be the marked one. */
const reach = 160;

/**
 * A long page's parts as a row of tabs that stays under the header: each leads to its part, and
 * the one being read is marked. Without scripts they are plain links.
 */
export function PageTabs({ label, tabs }: { label: string; tabs: { id: string; name: string }[] }) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const passed = tabs.filter(({ id }) => {
        const part = document.getElementById(id);
        return part ? part.getBoundingClientRect().top <= reach : false;
      });
      setCurrent(passed.at(-1)?.id);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [tabs]);
  return (
    <nav aria-label={label} className="page-tabs">
      {tabs.map(({ id, name }) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}>
          {name}
        </a>
      ))}
    </nav>
  );
}
