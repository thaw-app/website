import type { Metadata } from 'next';
import { PunktoChangelog } from '@/components/punkto-changelog';
import { punktoChangelogUrl } from '@/lib/punkto-releases';
import { pageAlternates } from '@/lib/releases';

export const metadata: Metadata = {
  title: { absolute: 'Punkto changelog' },
  description: 'What changed in each Punkto release.',
  alternates: pageAlternates(punktoChangelogUrl),
};

// Punkto's changelog among Thaw's and Floe's. /punkto/changelog, where it was first, leads here.
export default function PunktoChangelogPage() {
  return <PunktoChangelog />;
}
