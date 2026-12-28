import type { Metadata } from 'next';
import { PunktoChangelog } from '@/components/punkto-changelog';
import { punktoChangelogUrl } from '@/lib/punkto-releases';
import { pageAlternates } from '@/lib/releases';
import { sitePages } from '@/lib/site-pages';

export const metadata: Metadata = {
  title: { absolute: 'Punkto changelog' },
  description: sitePages.punktoChangelog.shared,
  alternates: pageAlternates(punktoChangelogUrl),
  openGraph: { images: '/og/site/punktoChangelog/image.png' },
};

// Punkto's changelog among Thaw's and Floe's. /punkto/changelog, where it was first, leads here.
export default function PunktoChangelogPage() {
  return <PunktoChangelog />;
}
