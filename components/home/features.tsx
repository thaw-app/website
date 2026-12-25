import Link from 'next/link';
import { NameGroups, WorksWith } from '@/components/feature-list';
import { docsRoute } from '@/lib/shared';
import { thawAlso, thawFeatures, thawWorksWith } from '@/lib/thaw-features';
import { FeaturePicker } from './feature-picker';
import { HomeRow } from './parts';
import { HideScene, LayoutScene, NotchScene, SearchScene, StyleScene } from './scenes';

// The features that can be tried on the page, by the title they have in lib/thaw-features.ts.
// The rest are said in words after them.
const scenes = {
  'Hide what you don’t need': <HideScene />,
  'Made for the notch': <NotchScene />,
  'Search from the keyboard': <SearchScene />,
  'Layout editor': <LayoutScene />,
  'Style the bar': <StyleScene />,
};

const shown = Object.entries(scenes).map(([title, scene]) => {
  const feature = thawFeatures.find((candidate) => candidate.title === title);
  if (!feature) throw new Error(`No feature called "${title}" in lib/thaw-features.ts.`);
  return { ...feature, scene };
});
const told = thawFeatures.filter((feature) => !(feature.title in scenes));

/** What Thaw does: five things to try, the rest in words, and everything else by name. */
export function HomeFeatures() {
  return (
    <section className="home-section" aria-labelledby="features">
      <div className="flex flex-col gap-8">
        <h2 id="features" className="home-heading font-display">
          Features
        </h2>
        <FeaturePicker features={shown} />
      </div>
      <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {told.map(({ title, detail }) => (
          <li key={title} className="flex flex-col gap-2">
            <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
            <p className="home-text">{detail}</p>
          </li>
        ))}
      </ul>

      <HomeRow as="h3" title="Also in Thaw" panel>
        <NameGroups groups={thawAlso} />
      </HomeRow>

      <HomeRow as="h3" title="Works with">
        <div>
          <WorksWith items={thawWorksWith} className="grid-cols-2 sm:grid-cols-3" />
          <p className="mt-8 text-sm text-fd-muted-foreground text-pretty">
            Some of these features are only in Thaw 3.{' '}
            <Link href={`${docsRoute}/thaw/versions`} className="tap text-fd-foreground link">
              See which Thaw your Mac gets
            </Link>
            .
          </p>
        </div>
      </HomeRow>
    </section>
  );
}
