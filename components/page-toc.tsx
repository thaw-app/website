'use client';

import { TOCProvider, TOCScrollArea } from 'fumadocs-ui/components/toc';
import { TOCItem, TOCItems } from 'fumadocs-ui/components/toc/default';
import { Text } from 'lucide-react';
import { useMemo } from 'react';

/**
 * A long page's parts as the docs list a page's headings: "On this page", and a line down the
 * list that is marked as far as has been read. It is the docs' own list, so the two cannot
 * come to look different. A narrow window has the row of tabs instead (page-tabs.tsx).
 */
export function PageToc({ label, tabs }: { label: string; tabs: { id: string; name: string }[] }) {
  const toc = useMemo(
    () => tabs.map(({ id, name }) => ({ title: name, url: `#${id}`, depth: 2 })),
    [tabs],
  );
  return (
    <TOCProvider toc={toc}>
      <nav aria-labelledby="page-toc-name" className="page-toc">
        <p
          id="page-toc-name"
          className="inline-flex items-center gap-1.5 text-sm text-fd-muted-foreground"
        >
          <Text aria-hidden className="size-4" />
          {label}
        </p>
        <TOCScrollArea className="ms-px">
          <TOCItems>
            {toc.map((item) => (
              <TOCItem key={item.url} item={item} />
            ))}
          </TOCItems>
        </TOCScrollArea>
      </nav>
    </TOCProvider>
  );
}
