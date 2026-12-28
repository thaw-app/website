import dusk from '@/assets/wallpaper-dark.jpg';
import { ProfilesMoments } from '@/components/home/for-moments';
import { ForPageBody, forMetadata } from '@/components/home/for-page';
import { forPages } from '@/lib/for-pages';

export const metadata = forMetadata(forPages.profiles);

export default function ProfilesPage() {
  return (
    <ForPageBody page={forPages.profiles} picture={dusk}>
      <ProfilesMoments />
    </ForPageBody>
  );
}
