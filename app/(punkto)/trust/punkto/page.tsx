import type { Metadata } from 'next';
import { TrustView } from '@/components/trust-page';
import { pageAlternates } from '@/lib/releases';

export const metadata: Metadata = {
  alternates: pageAlternates('/trust/punkto', '/trust/punkto.md'),
  openGraph: { images: '/og/site/punktoTrust/image.png' },
  title: 'Punkto trust center',
  description:
    'What Punkto asks macOS for, what it reads, where it goes online, and the services on thaw.run.',
};

export default function PunktoTrustPage() {
  return <TrustView product="punkto" />;
}
