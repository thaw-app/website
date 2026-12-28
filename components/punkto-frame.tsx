import type { Viewport } from 'next';
import { Figtree } from 'next/font/google';
import type { ReactNode } from 'react';
import { SiteFooter } from './site-footer';
import { SiteFrame } from './site-frame';

// Punkto's titles on its front page and the names in its foot are set in Figtree SemiBold, on
// its pages alone: an open font, fetched at build time and served from the site itself, as the
// root layout's are.
const display = Figtree({ subsets: ['latin'], weight: '600', variable: '--font-punkto' });

// Punkto's pages are dark in both themes (components/providers.tsx), so the browser's bars are too.
export const punktoViewport: Viewport = { themeColor: '#0a0f0e' };

/**
 * What Punkto's pages stand in: the site's header with Punkto's name and pages in it, and the
 * site's foot with Punkto's. Its front page, its changelog and its trust page each have it as
 * their layout. It has no news over it and no papel picado: neither is Punkto's.
 */
export function PunktoFrame({ children }: { children: ReactNode }) {
  return (
    <SiteFrame product="punkto">
      {/* Only there to hand the font down to the page and the foot: it draws no box. */}
      <div className={`${display.variable} contents`}>
        {children}
        <SiteFooter product="punkto" />
      </div>
    </SiteFrame>
  );
}
