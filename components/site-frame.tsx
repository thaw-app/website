import { HomeLayout } from 'fumadocs-ui/layouts/home';
import type { CSSProperties, ReactNode } from 'react';
import { Reveal } from '@/components/reveal';
import { SiteContainer } from '@/components/site-container';
import type { HeaderProduct } from '@/lib/header-pages';
import { baseOptions } from '@/lib/layout.shared';

/**
 * The header over a page and whatever is under it. Fumadocs holds the header to 1400px
 * and centres it; here it spans the window, as the pages under it do. What a page marks with
 * data-reveal comes in as it is reached (reveal.tsx).
 */
export function SiteFrame({
  product = 'thaw',
  children,
}: {
  /** Whose header it is. */
  product?: HeaderProduct;
  children: ReactNode;
}) {
  return (
    <HomeLayout
      {...baseOptions({ product })}
      slots={{ container: SiteContainer }}
      style={{ '--fd-layout-width': '100%' } as CSSProperties}
    >
      {children}
      <Reveal />
    </HomeLayout>
  );
}
