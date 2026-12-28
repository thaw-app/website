import type { Metadata } from 'next';
import { TrustView } from '@/components/trust-page';
import { pageAlternates } from '@/lib/releases';

export const metadata: Metadata = {
  // One address for the page, whichever domain it was reached on.
  alternates: pageAlternates('/floe/trust', '/floe/trust.md'),
  openGraph: { images: '/og/site/floeTrust/image.png' },
  title: 'Floe trust center',
  description:
    'What Floe asks macOS for and sends, the risks that remain, the outside checks on how it is built, and the services on thaw.run.',
};

export default function FloeTrustPage() {
  return <TrustView product="floe" />;
}
