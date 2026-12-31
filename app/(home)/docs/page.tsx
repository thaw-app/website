import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DocsBands } from '@/components/docs-bands';
import { DocsSearchField } from '@/components/docs-search-field';
import { IntentLink as Link } from '@/components/intent-link';
import { PageShell } from '@/components/page-shell';
import { type DocsGroup, docsGroups, moreDocs } from '@/lib/docs-groups';
import { slug } from '@/lib/format.mjs';
import { pageAlternates } from '@/lib/releases';
import { type ProductSlug, products } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';

export const metadata: Metadata = {
  // One address for the page, whichever domain it was reached on.
  alternates: pageAlternates('/docs', '/docs.md'),
  openGraph: { images: '/og/site/docs/image.png' },
  title: 'Docs',
  description: sitePages.docs.shared,
};

const more = 'More';

/** One part of the page: whose docs these are, then their groups in cells (open-page.css). */
function Band({
  id,
  name,
  count,
  groups,
  children,
}: {
  id: string;
  name: string;
  /** How many pages it holds. */
  count: number;
  groups: DocsGroup[];
  /** What goes after the count, on its line. */
  children?: ReactNode;
}) {
  return (
    <>
      <div className="docs-home-about">
        <h2 id={`${id}-title`}>{name}</h2>
        <p className="text-sm text-fd-muted-foreground">
          {count} pages
          {children}
        </p>
      </div>
      <ul className="docs-home-grid sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <li key={group.heading}>
            <h3>{group.heading}</h3>
            <ul className="flex flex-col gap-2">
              {group.pages.map((page) => (
                <li key={page.url}>
                  <Link href={page.url} className="tap">
                    {page.title}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * The docs' front page, drawn as /features is and ruled after GitHub Docs' own: one search over
 * both products' docs, then one product's at a time, every page by the headings of its sidebar
 * (lib/docs-groups.ts), and the site's pages that go with them.
 */
export default function DocsHome() {
  const bands = (Object.keys(products) as ProductSlug[]).map((product) => {
    const { name, count, index, groups } = docsGroups(product);
    const id = slug(name);
    return {
      id,
      name,
      body: (
        <Band id={id} name={name} count={count} groups={groups}>
          {index && (
            <>
              {', from '}
              <Link href={index.url} className="tap link text-fd-foreground">
                {index.title}
              </Link>
            </>
          )}
        </Band>
      ),
    };
  });
  const moreId = slug(more);
  return (
    <PageShell>
      <div className="docs-home">
        <header className="docs-home-head">
          <h1 className="font-display text-balance">{sitePages.docs.title}</h1>
          <p className="text-fd-muted-foreground text-pretty">
            How to install them, use them, fix them and build them.
          </p>
          <DocsSearchField />
        </header>
        <DocsBands
          label="Products"
          bands={[
            ...bands,
            {
              id: moreId,
              name: more,
              body: (
                <Band
                  id={moreId}
                  name={more}
                  count={moreDocs.reduce((sum, group) => sum + group.pages.length, 0)}
                  groups={moreDocs}
                />
              ),
            },
          ]}
        />
      </div>
    </PageShell>
  );
}
