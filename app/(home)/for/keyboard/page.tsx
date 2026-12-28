import iceFloes from '@/assets/ice-floes.jpg';
import { KeyboardMoments } from '@/components/home/for-moments';
import { ForPageBody, forMetadata } from '@/components/home/for-page';
import { forPages } from '@/lib/for-pages';

export const metadata = forMetadata(forPages.keyboard);

export default function KeyboardPage() {
  return (
    <ForPageBody page={forPages.keyboard} picture={iceFloes}>
      <KeyboardMoments />
    </ForPageBody>
  );
}
