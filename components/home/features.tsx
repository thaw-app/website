import { MarkRow } from '@/components/feature-list';
import { IntentLink as Link } from '@/components/intent-link';
import { docsRoute } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { allFeatures } from '@/lib/thaw-all-features';
import { thawFeatures, thawWorksWith } from '@/lib/thaw-features';
import { FeatureScenes } from './feature-scenes';
import type { TrackFeatures } from './feature-tracks';

const known = [
  ...thawFeatures,
  ...allFeatures.flatMap((group) =>
    group.features.map(({ name, about }) => ({ title: name, detail: about })),
  ),
];

/** A feature as it is told elsewhere on the site. */
const told = (title: string) => {
  const feature = known.find((candidate) => candidate.title === title);
  if (!feature) throw new Error(`No feature called "${title}" in lib/thaw-all-features.ts.`);
  return feature;
};

const features: TrackFeatures = {
  hide: told('Hide what you don’t need'),
  hover: told('Reveal on hover'),
  always: told('An always-hidden section'),
  swap: told('Swap shown and hidden'),
  profiles: told('Profiles'),
  zen: told('Zen Mode'),
  // groups: told('Groups and folders'),
  notch: told('Made for the notch'),
  search: told('Search from the keyboard'),
  layout: told('Layout editor'),
  // scriptable: told('Scriptable'),
  // privacy: told('A privacy pane'),
  style: told('Style the bar'),
};

/** What Thaw does: a scene for each thing to try, and the way to all the rest. */
export function HomeFeatures() {
  return (
    <section className="home-section" aria-labelledby="features">
      <h2 id="features" className="sr-only">
        Features
      </h2>
      <FeatureScenes features={features} />
      {/* <FeatureTracks features={features} /> */}
      <div className="home-more">
        <Link href="/features" className="home-title font-display tap link">
          {sitePages.features.title.replace(/\.$/, '')}
        </Link>
        <div className="flex flex-col gap-3">
          <h3 className="text-sm text-fd-muted-foreground">Works with</h3>
          <MarkRow items={thawWorksWith} />
        </div>
        <p className="text-sm text-fd-muted-foreground text-pretty">
          Some of these features are only in Thaw 3.{' '}
          <Link href={`${docsRoute}/thaw/versions`} className="tap text-fd-foreground link">
            See which Thaw your Mac gets
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
