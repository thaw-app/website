import Image from 'next/image';
import type { ReactNode } from 'react';
import floes from '@/assets/ice-floes-water.jpg';
import water from '@/assets/iceberg-water.jpg';

/**
 * The frame of every page that is neither the home page nor the docs, which
 * are laid out by hand: one column on the page (open-page.css). Under its title is the water of
 * its product's cover, from the waterline down, running out into the page as the cover does.
 */
export function PageShell({
  children,
  tone,
  plain,
}: {
  children: ReactNode;
  /** Whose accent the page is drawn in, where it is not Thaw's (global.css). */
  tone?: string;
  /** Without the water, where the page has a ground of its own. */
  plain?: boolean;
}) {
  return (
    <main id="content" data-tone={tone} className="open-page dark flex-1 content-start">
      {!plain && (
        <div aria-hidden className="page-water">
          <Image
            src={tone === 'floe' ? floes : water}
            alt=""
            fill
            sizes="100vw"
            placeholder="blur"
          />
        </div>
      )}
      {children}
    </main>
  );
}
