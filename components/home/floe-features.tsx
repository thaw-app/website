import { floeFeatures } from '@/lib/floe-features';
import { type FloeSceneFeatures, FloeScenes } from './floe-scenes';

/** A feature as Floe's page leads with it. */
const told = (title: string) => {
  const feature = floeFeatures.find((candidate) => candidate.title === title);
  if (!feature) throw new Error(`No feature called "${title}" in lib/floe-features.ts.`);
  return feature;
};

const features: FloeSceneFeatures = {
  search: told('One hotkey, one search'),
  extensions: told('Runs Raycast extensions'),
  basics: told('The basics, built in'),
  apps: told('Your own apps'),
  ai: told('Ask AI'),
  privacy: told('Private'),
};

/** What Floe does: a scene for each thing it leads with, as Thaw's page has (features.tsx). */
export function FloeFeatures() {
  return (
    <section className="home-section" aria-labelledby="features">
      <h2 id="features" className="sr-only">
        Features
      </h2>
      <FloeScenes features={features} />
    </section>
  );
}
