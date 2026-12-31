import type { Metadata } from 'next';
import { AllFeatures } from '@/components/all-features';
import { WorksWith } from '@/components/feature-list';
import { IntentLink as Link } from '@/components/intent-link';
import { PageShell } from '@/components/page-shell';
import { forLinks } from '@/lib/for-pages';
import { pageAlternates } from '@/lib/releases';
import { docsRoute } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { allFeatures } from '@/lib/thaw-all-features';
import { thawWorksWith } from '@/lib/thaw-features';

export const metadata: Metadata = {
  alternates: pageAlternates('/features', '/features.md'),
  openGraph: { images: '/og/site/features/image.png' },
  title: 'Everything Thaw can do',
  description:
    'Every feature of Thaw, the menu bar manager for macOS, by what it is for: hiding, layout, the Thaw Bar, search, appearance, profiles and automation.',
};

export default function FeaturesPage() {
  return (
    <PageShell>
      <header className="part part-head">
        <h1 className="font-display text-balance" data-reveal="lines">
          {sitePages.features.title}
        </h1>
        <p className="text-fd-muted-foreground text-pretty" data-reveal="rise">
          This is Thaw 3, for macOS 27.{' '}
          <Link href={`${docsRoute}/thaw/versions`} className="tap text-fd-foreground link">
            See which Thaw your Mac gets
          </Link>
        </p>
        {/* The pages on Thaw in one situation, each with a demo of its own. */}
        <nav
          aria-label="Thaw in one situation"
          className="flex flex-wrap gap-x-6 gap-y-2"
          data-reveal="rise"
        >
          {forLinks.map(({ text, href }) => (
            <Link key={href} href={href} className="tap text-fd-foreground link">
              {text}
            </Link>
          ))}
        </nav>
      </header>
      <AllFeatures groups={allFeatures} />
      <section className="flex flex-col gap-8 lg:col-span-full" aria-labelledby="works-with">
        <h2
          id="works-with"
          className="font-display text-3xl font-semibold tracking-tight"
          data-reveal="lines"
        >
          Works with
        </h2>
        <WorksWith items={thawWorksWith} className="grid-cols-2 sm:grid-cols-3" />
      </section>
    </PageShell>
  );
}
