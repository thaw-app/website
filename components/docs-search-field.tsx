'use client';

import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Search } from 'lucide-react';
import './all-features.css';

/**
 * The search on the docs' front page: drawn as the field /features has, with its light, and a
 * button underneath, which opens the site's one search (components/search-dialog.tsx).
 * `data-search` is what fetches that box ahead of the click (components/providers.tsx).
 */
export function DocsSearchField() {
  const { hotKey, setOpenSearch } = useSearchContext();
  return (
    <button
      type="button"
      data-search=""
      className="features-search docs-search"
      onClick={() => setOpenSearch(true)}
    >
      <Search aria-hidden className="size-5 flex-none" />
      <span className="flex-1 text-start">Search the docs…</span>
      <span aria-hidden className="hidden flex-none gap-1 sm:flex">
        {hotKey.map((key) => (
          <kbd key={String(key.key)} className="docs-search-key">
            {key.display}
          </kbd>
        ))}
      </span>
    </button>
  );
}
