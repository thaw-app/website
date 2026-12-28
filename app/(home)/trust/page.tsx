import type { Metadata } from 'next';
import { TrustView } from '@/components/trust-page';
import { pageAlternates } from '@/lib/releases';

export const metadata: Metadata = {
  alternates: pageAlternates('/trust', '/trust.md'),
  openGraph: { images: '/og/site/trust/image.png' },
  title: 'Thaw trust center',
  description:
    'What Thaw asks macOS for and sends, the risks that remain, and the outside checks on how it is built.',
};

export default function TrustPage() {
  return <TrustView product="thaw" />;
}
