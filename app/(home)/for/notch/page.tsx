import iceberg from '@/assets/iceberg.jpg';
import { NotchMoments } from '@/components/home/for-moments';
import { ForPageBody, forMetadata } from '@/components/home/for-page';
import { forPages } from '@/lib/for-pages';

export const metadata = forMetadata(forPages.notch);

export default function NotchPage() {
  return (
    <ForPageBody page={forPages.notch} picture={iceberg}>
      <NotchMoments />
    </ForPageBody>
  );
}
