import type { Metadata } from 'next';
import { IconGenerator } from '@/components/icon-generator';
import { Lead, PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { pageAlternates } from '@/lib/releases';
import { tabTitle } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';

export const metadata: Metadata = {
  title: tabTitle(sitePages.generate.title.replace(/\.$/, '')),
  description: sitePages.generate.shared,
  alternates: pageAlternates('/generate'),
  openGraph: { images: '/og/site/generate/image.png' },
};

/** A small thing to play with: an app icon of your own for Thaw. */
export default function GeneratePage() {
  return (
    <PageShell>
      <PageHeader label={sitePages.generate.label} title={sitePages.generate.title}>
        <Lead>
          Give Thaw an app icon of your own. Start from the one it ships with, or draw the cube as
          an aura, a sketch, a blueprint, in ink or cut from paper. When you like it, press Copy,
          select Thaw in Finder, press ⌘I, click the small icon at the top of the window and paste.
          An update can put the original back, so keep the file. It is all drawn in your browser,
          and nothing is sent anywhere.
        </Lead>
      </PageHeader>
      <div className="part">
        <IconGenerator />
      </div>
    </PageShell>
  );
}
