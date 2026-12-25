'use client';

import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { allFeatures, findFeatures } from '@/lib/thaw-all-features';
import './all-features.css';

/**
 * Every feature by what it is for, one group at a time, with a search that looks through all of
 * them. Each group has an address of its own, and every one is in the page's HTML.
 */
export function AllFeatures() {
  const [query, setQuery] = useState('');
  const [current, setCurrent] = useState(allFeatures[0].id);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const groups = findFeatures(query);
  const count = groups.reduce((sum, group) => sum + group.features.length, 0);
  const searching = query.trim() !== '';

  // A group or a search that starts above the window would look like none.
  const toTop = () => {
    const top = list.current?.getBoundingClientRect().top ?? 0;
    if (top < 72) list.current?.scrollIntoView({ behavior: 'instant' });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const at = event.target as HTMLElement;
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      if (at.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return;
      event.preventDefault();
      input.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // On a phone the row of groups runs past the edge, so it keeps the current one in view.
  useEffect(() => {
    const row = nav.current;
    const link = row?.querySelector<HTMLElement>('[aria-current]');
    if (row && link && current) row.scrollTo({ left: link.offsetLeft - row.offsetLeft - 24 });
  }, [current]);

  useEffect(() => {
    const onHash = () => {
      const id = window.location.hash.slice(1);
      if (!allFeatures.some((group) => group.id === id)) return;
      setQuery('');
      setCurrent(id);
      list.current?.scrollIntoView({ behavior: 'instant' });
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div ref={list} className="flex scroll-mt-20 flex-col lg:col-span-full">
      <search className="features-search">
        <Search aria-hidden className="size-5 flex-none text-fd-muted-foreground" />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            toTop();
          }}
          onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
          placeholder="What do you want to do?"
          aria-label="Search features"
          aria-keyshortcuts="/"
          autoComplete="off"
          spellCheck={false}
        />
        <p role="status" className="flex-none text-sm text-fd-muted-foreground tabular-nums">
          {count} <span data-unit>{count === 1 ? 'feature' : 'features'}</span>
        </p>
      </search>

      <nav ref={nav} aria-label="Feature groups" className="features-nav">
        {allFeatures.map((group) => (
          <a
            key={group.id}
            href={`#${group.id}`}
            aria-current={!searching && current === group.id ? 'true' : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              window.history.replaceState(null, '', `#${group.id}`);
              setQuery('');
              setCurrent(group.id);
              toTop();
            }}
          >
            {group.title}
          </a>
        ))}
      </nav>

      {groups.map((group) => (
        <section
          key={group.id}
          id={group.id}
          aria-labelledby={`${group.id}-title`}
          hidden={!searching && current !== group.id}
        >
          <ul className="features-grid">
            <li className="features-title">
              <h2 id={`${group.id}-title`}>{group.title}</h2>
              <p className="text-sm text-fd-muted-foreground">
                {group.features.length} {group.features.length === 1 ? 'feature' : 'features'}
              </p>
            </li>
            {group.features.map((feature) => (
              <li key={feature.name} className="features-card">
                <h3>
                  {feature.name} {feature.beta && <span className="features-beta">3.1 beta</span>}
                </h3>
                <p>{feature.about}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {count === 0 && (
        <p className="py-16 text-lg text-fd-muted-foreground">
          No feature matches “{query.trim()}”.{' '}
          <button
            type="button"
            className="tap link text-fd-foreground"
            onClick={() => setQuery('')}
          >
            Clear the search
          </button>
        </p>
      )}
    </div>
  );
}
