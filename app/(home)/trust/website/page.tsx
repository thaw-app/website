import type { Metadata } from 'next';
import { TrustView } from '@/components/trust-page';
import { pageAlternates } from '@/lib/releases';

export const metadata: Metadata = {
  alternates: pageAlternates('/trust/website', '/trust/website.md'),
  openGraph: { images: '/og/site/websiteTrust/image.png' },
  title: 'Website trust center',
  description:
    'What this website collects about its visitors: no analytics, no cookies and no tracking.',
};

export default function WebsiteTrustPage() {
  return <TrustView product="website" />;
}
