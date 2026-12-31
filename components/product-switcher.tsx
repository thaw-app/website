'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';
import floePapelIcon from '@/assets/floe-papel-icon.png';
import punktoIconDark from '@/assets/punkto-icon-dark.png';
import punktoIconLight from '@/assets/punkto-icon-light.png';
import thawPapelIcon from '@/assets/thaw-papel-icon.png';
import { IntentLink as Link } from '@/components/intent-link';
import { type HeaderProduct, pagesOf, punktoPaths } from '@/lib/header-pages';
import { changelogUrl, docsRoute, type ProductSlug, products } from '@/lib/shared';
import { FloeMark } from './floe-mark';
import { ThawMark } from './thaw-mark';

// The papel picado versions of each product's icon, in the header.
const icons: Record<ProductSlug, typeof thawPapelIcon> = {
  thaw: thawPapelIcon,
  floe: floePapelIcon,
};

// Each product's icon in outline, in the docs' header.
const outlines = { thaw: ThawMark, floe: FloeMark };

// Each product's own page.
const pages: Record<ProductSlug, string> = { thaw: '/', floe: '/floe' };

/**
 * Whose page an address is: Floe's own pages, changelog and docs are Floe's, Punkto's front page
 * is Punkto's, the rest Thaw's.
 */
function productAt(pathname: string): HeaderProduct {
  if (punktoPaths.has(pathname)) return 'punkto';
  const floes = ['/floe', changelogUrl('floe'), `${docsRoute}/floe`];
  return floes.some((start) => pathname === start || pathname.startsWith(`${start}/`))
    ? 'floe'
    : 'thaw';
}

/**
 * The name at the left of the header: which product the page is about, and the way to that
 * product's own page. It is one header for Thaw's pages, Floe's and the docs of both, so it
 * reads the address to know whose page it is on. The other product is a link at the end of
 * the header's pages (lib/layout.shared.tsx), not a list opened from here.
 */
export function ProductName({ className }: ComponentProps<'a'>) {
  const pathname = usePathname();
  const current = productAt(pathname);
  if (current === 'punkto') return <PunktoName className={className} />;
  // The docs' front page (/docs) is one of the site's own pages, with the icon they have.
  const Outline = pathname.startsWith(`${docsRoute}/`) ? outlines[current] : null;
  return (
    <Link
      href={pages[current]}
      aria-label={`${products[current].name}, home`}
      className={`${nameLink} ${className ?? ''}`}
    >
      {Outline ? (
        <Outline className="size-6" />
      ) : (
        <>
          <Image src={icons[current]} alt="" width={24} className="in-season size-6" />
          <Image src={products[current].icon} alt="" width={24} className="off-season size-6" />
        </>
      )}
      {/* Both names in one cell, the other one hidden, so the cell is as wide as the wider
          name on every page and the links after it stay put going from Thaw to Floe. */}
      <span className="grid font-display text-base font-semibold tracking-tight">
        {(Object.keys(products) as ProductSlug[]).map((slug) => (
          <span
            key={slug}
            aria-hidden={slug !== current || undefined}
            className={`col-start-1 row-start-1 ${slug === current ? '' : 'invisible'}`}
          >
            {products[slug].name}
          </span>
        ))}
      </span>
    </Link>
  );
}

const nameLink = 'tap -mx-2 px-2 py-1.5 underline-offset-4 [&:hover>span]:underline';

/** Punkto's name: its icon as the theme has it, which no season changes. */
function PunktoName({ className }: { className?: string }) {
  return (
    <Link href="/punkto" aria-label="Punkto, home" className={`${nameLink} ${className ?? ''}`}>
      <Image src={punktoIconLight} alt="" width={24} className="size-6 dark:hidden" />
      <Image
        src={punktoIconDark}
        alt=""
        width={24}
        className="punkto-tile hidden size-6 dark:block"
      />
      <span className="font-display text-base font-semibold tracking-tight">Punkto</span>
    </Link>
  );
}

// In the docs, the other product is its docs.
const docsOf: Record<string, string> = { '/': `${docsRoute}/thaw`, '/floe': `${docsRoute}/floe` };

/**
 * The header's pages for whichever product the address is under, for the docs' header,
 * which is one header over both products' docs. Drawn as the layout draws its own links.
 */
export function ProductPages({ inDocs = false }: { inDocs?: boolean }) {
  const pathname = usePathname();
  return pagesOf[productAt(pathname)].map((page) => (
    <Link
      key={page.url}
      href={(inDocs && docsOf[page.url]) || page.url}
      data-active={
        'active' in page
          ? pathname === page.url || pathname.startsWith(`${page.url}/`)
          : pathname === page.url
      }
      className="text-sm text-fd-muted-foreground transition-colors hover:text-fd-accent-foreground data-[active=true]:text-fd-primary"
    >
      {page.text}
    </Link>
  ));
}

/** The header's title as the layout asks for it: a function it calls with the link's props. */
export function navTitle(props: ComponentProps<'a'>) {
  return <ProductName {...props} />;
}
