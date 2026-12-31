import type { ReactNode } from 'react';
import { IntentLink as Link } from '@/components/intent-link';
import { punktoChangelogUrl, punktoReleases } from '@/lib/punkto-releases';

// Colours are in global.css under data-tone="punkto".
export const column = 'mx-auto w-[min(100%-2.5rem,38rem)] sm:w-[min(100%-3rem,38rem)]';
export const link =
  'underline decoration-(--punkto-muted) underline-offset-[0.22em] hover:text-(--punkto-strong) hover:decoration-current';

/** Whether there is a release to list; until then the changelog has no tab and no page. */
const hasChangelog = punktoReleases.length > 0;

const tabs = [
  { href: '/punkto', text: 'punkto' },
  // Its changelog is a page of the site's changelog, beside Thaw's and Floe's.
  ...(hasChangelog ? [{ href: punktoChangelogUrl, text: 'changelog' }] : []),
];

/** Punkto's pages: one column in its icon's colours, its tabs on the left, the other apps on the right. */
export function PunktoFrame({ current, children }: { current: string; children: ReactNode }) {
  return (
    <div
      data-tone="punkto"
      className="flex flex-1 flex-col bg-(--punkto-ground) font-sans text-[17px] leading-[1.7] text-(--punkto-ink)"
    >
      <header
        className={`${column} flex items-center justify-between gap-4 pt-7 font-mono text-[0.82rem] leading-normal text-(--punkto-muted) sm:pt-10`}
      >
        <nav aria-label="Punkto" className="flex items-baseline gap-2.5">
          <span aria-hidden="true">p.</span>
          {tabs.map((tab) =>
            tab.href === current ? (
              <span key={tab.href} aria-current="page" className="text-(--punkto-strong)">
                {tab.text}
              </span>
            ) : (
              <Link key={tab.href} href={tab.href} className="hover:text-(--punkto-strong)">
                {tab.text}
              </Link>
            ),
          )}
        </nav>
        <nav aria-label="Other apps" className="flex items-baseline gap-2">
          <Link href="/" className="hover:text-(--punkto-strong)">
            thaw
          </Link>
          <span aria-hidden="true">|</span>
          <Link href="/floe" className="hover:text-(--punkto-strong)">
            floe
          </Link>
        </nav>
      </header>

      <main id="content" className={`${column} flex-1 pt-16 sm:pt-26`}>
        {children}
      </main>

      <footer
        className={`${column} mt-16 pb-10 font-mono text-[0.72rem] leading-normal text-(--punkto-muted) sm:mt-20`}
      >
        punkto · a{' '}
        <Link href="/" className={link}>
          thaw
        </Link>{' '}
        project
      </footer>
    </div>
  );
}
