import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { MarkRow, NameGroups } from '@/components/feature-list';
import { floeAlso, floeAskAi, floeFeatures, floeWorksWith } from '@/lib/floe-features';
import { FloeCover } from './floe-cover';
import { type FloeSceneFeatures, FloeScenes } from './floe-scenes';
import type { SceneFeature } from './scene';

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
  thaw: worksWith('Thaw'),
};

/** What Floe does: a scene for each thing it leads with, as Thaw's page had (features.tsx).
 * Floe's page had this under its cover until the cover became a desktop (FloeDesk, below). */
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

/** One of the things Floe also does, by its name and the sentence filed under it. */
function also(name: string): SceneFeature {
  const entry = floeAlso.flatMap((group) => group.names).find((found) => found.name === name);
  if (!entry) throw new Error(`Nothing called "${name}" under floeAlso in lib/floe-features.ts.`);
  return { title: entry.name, detail: entry.about };
}

/** Something Floe works with, by its name and how. */
function worksWith(name: string): SceneFeature {
  const item = floeWorksWith.find((candidate) => candidate.name === name);
  if (!item) throw new Error(`Floe does not work with "${name}" in lib/floe-features.ts.`);
  return { title: item.name, detail: item.how };
}

// What the desktop shows by itself: two things the launcher finds, and the extensions it
// runs, which are what the cover leads with. The demo's launcher has none to list, so that
// step shows the settings Floe has for them. Thaw's actions are a scene under the desktop.
const shown = [features.search, also('Quicklinks'), features.extensions] as const;

/**
 * What Floe does, on the scheme of Thaw's page: the cover turns into a desktop where Floe
 * searches by itself (floe-cover.tsx), and under it is the rest of the app, small. Where the
 * cover is not turned, the launcher is a scene under it.
 */
export function FloeDesk({
  children,
}: {
  /** The cover. */
  children: ReactNode;
}) {
  return (
    <div className="home-features">
      <FloeCover features={shown}>{children}</FloeCover>

      <section className="home-section home-rest" aria-labelledby="features">
        <h2 id="features" className="sr-only">
          Features
        </h2>
        <div className="home-plain">
          <FloeScenes features={features} part="shown" />
        </div>
        <FloeScenes features={features} part="rest" />
        {/* The basics have no one piece that shows them: they are told in their sentence, and
            everything else Floe does is under it by name, shut until it is asked for. Floe
            has no page that lists it all, as /features does for Thaw. */}
        <div className="floe-more">
          <div className="home-more">
            <div className="home-scene-words">
              <h3 className="home-scene-title">{features.basics.title}</h3>
              <p>{features.basics.detail}</p>
            </div>
            <div className="floe-with">
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-fd-muted-foreground">Works with</h3>
                <MarkRow items={floeWorksWith} />
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-fd-muted-foreground">Ask AI with</h3>
                <MarkRow items={floeAskAi} />
              </div>
            </div>
          </div>
          <details className="floe-also">
            <summary className="home-title font-display tap">
              Also in Floe
              <ChevronDown aria-hidden />
            </summary>
            <NameGroups groups={floeAlso} />
          </details>
        </div>
        <p className="text-sm text-fd-muted-foreground text-pretty">
          Raycast is a trademark of Raycast Technologies Inc. Floe is not affiliated with Raycast,
          or with any of the companies above, whose names and marks are their own.
        </p>
      </section>
    </div>
  );
}
