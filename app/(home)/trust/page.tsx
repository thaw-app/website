import type { Metadata } from 'next';
import { TrustView } from '@/components/trust-page';
import { pageAlternates } from '@/lib/releases';

export const metadata: Metadata = {
  alternates: pageAlternates('/trust', '/trust.md'),
  openGraph: { images: '/og/site/trust/image.png' },
  title: 'What Thaw, Punkto and Floe can reach',
  description:
    'What each app asks macOS for, what it sends over the network, the risks that remain, and the services on thaw.run, from their docs.',
};

export default function TrustPage() {
  return <TrustView />;
}
