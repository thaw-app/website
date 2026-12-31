import type { Metadata } from 'next';
import { AllFeatures } from '@/components/all-features';
import { WorksWith } from '@/components/feature-list';
import { IntentLink as Link } from '@/components/intent-link';
import { PageShell } from '@/components/page-shell';
import { floeAllFeatures, floeFeaturesOf } from '@/lib/floe-all-features';
import { floeWorksWith } from '@/lib/floe-features';
import { pageAlternates } from '@/lib/releases';
import { docsRoute } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';

export const metadata: Metadata = {
  // One address for the page, whichever domain it was reached on.
  alternates: pageAlternates('/floe/features', '/floe/features.md'),
  openGraph: { images: '/og/site/floeFeatures/image.png' },
  title: 'Everything Floe can do',
  description:
    'Every feature of Floe, the launcher for macOS, by what it is for: search, files, actions, commands, the calculator, the clipboard, extensions and Ask AI.',
};

// Thaw's features page, with Floe's list: the same search, groups and cards.
export default function FloeFeaturesPage() {
  return (
    <PageShell tone="floe">
      <header className="part part-head">
        <h1 className="font-display text-balance" data-reveal="lines">
          {sitePages.floeFeatures.title}
        </h1>
        <p className="text-fd-muted-foreground text-pretty" data-reveal="rise">
          {floeFeaturesOf}{' '}
          <Link href={`${docsRoute}/floe/limitations`} className="tap text-fd-foreground link">
            See what Floe does not do yet
          </Link>
        </p>
      </header>
      <AllFeatures groups={floeAllFeatures} />
      <section className="flex flex-col gap-8 lg:col-span-full" aria-labelledby="works-with">
        <h2
          id="works-with"
          className="font-display text-3xl font-semibold tracking-tight"
          data-reveal="lines"
        >
          Works with
        </h2>
        <WorksWith items={floeWorksWith} className="grid-cols-2 sm:grid-cols-3" />
      </section>
    </PageShell>
  );
}
