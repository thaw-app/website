import type { Metadata } from 'next';
import { Anatomy } from '@/components/anatomy';
import { Lead, PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { anatomySteps } from '@/lib/anatomy';
import { pageAlternates } from '@/lib/releases';
import { sitePages } from '@/lib/site-pages';

export const metadata: Metadata = {
  alternates: pageAlternates('/anatomy', '/anatomy.md'),
  openGraph: { images: '/og/site/anatomy/image.png' },
  title: 'The anatomy of the menu bar',
  description: sitePages.anatomy.shared,
};

export default function AnatomyPage() {
  return (
    <PageShell>
      <Anatomy
        steps={anatomySteps}
        head={
          <PageHeader
            key="head"
            label={sitePages.anatomy.label}
            title={sitePages.anatomy.title}
            className="anatomy-head"
          >
            <Lead>{sitePages.anatomy.shared}</Lead>
          </PageHeader>
        }
      />
    </PageShell>
  );
}
