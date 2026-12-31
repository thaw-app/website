import { Download } from 'lucide-react';
import { countsFrom, VerifiedBlock } from '@/components/assurance';
import { CopyCommand } from '@/components/copy-command';
import { MarkRow, NameGroups, WorksWith } from '@/components/feature-list';
import { HomeAbsent } from '@/components/home/absent';
import { Faces } from '@/components/home/faces';
import { HomeRow } from '@/components/home/parts';
import { InstallFacts } from '@/components/install-facts';
import { IntentLink as Link } from '@/components/intent-link';
import { pictureOf } from '@/lib/faces';
import community from '@/lib/floe-community.json';
import {
  floeAlso,
  floeAskAi,
  floeDownload,
  floeFeatures,
  floeInstallCommand,
  floeInstallFacts,
  floeWorksWith,
} from '@/lib/floe-features';
import { latestStable } from '@/lib/releases';
import { docsRoute } from '@/lib/shared';
import { verifiedFrom } from '@/lib/verified';

/**
 * How to get Floe: Homebrew's cask, or the disk image, set out as Thaw's install box is
 * (install-tabs.tsx). One way each, so no tabs.
 */
export function FloeInstall() {
  const stable = latestStable('floe');
  return (
    <div className="not-prose my-6">
      <div className="border">
        <div className="flex flex-col gap-2.5 px-4 py-4">
          <p className="text-sm text-fd-muted-foreground">
            {stable ? `Floe ${stable.tag}. ` : ''}Paste this into Terminal:
          </p>
          <CopyCommand commands={[floeInstallCommand]} />
          <p className="mt-1.5 text-sm text-fd-muted-foreground">
            Or open the disk image and move Floe to Applications.
          </p>
          <a
            href={floeDownload}
            className="press flex items-center justify-between gap-3 border bg-fd-foreground/[0.04] px-4 py-3 font-medium transition-colors hover:bg-fd-foreground/[0.08]"
          >
            Download Floe
            <Download aria-hidden className="size-4" />
          </a>
        </div>
        <InstallFacts facts={floeInstallFacts} />
        <p className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t px-4 py-2.5 text-sm">
          <Link href="/floe#try" className="tap font-medium link">
            Try it in your browser first
          </Link>
          <Link href={`${docsRoute}/floe`} className="tap link link-quiet">
            Floe documentation
          </Link>
        </p>
      </div>
    </div>
  );
}

// What Floe does without, in the words its page has for it: the first sentence of what it
// says of its privacy (lib/floe-features.ts), one fact to a place.
const [without = ''] =
  floeFeatures.find(({ title }) => title === 'Private')?.detail.split('.') ?? [];
const absent = without
  .split(', ')
  .filter(Boolean)
  .map((fact) => fact.charAt(0).toUpperCase() + fact.slice(1));

/** What Floe does without, on one line, and one to a line on a phone (absent.tsx). */
export function FloeAbsent() {
  return absent.length > 0 ? <HomeAbsent facts={absent} href="/floe/trust" /> : null;
}

// The team first, and then everyone else who has committed to Floe, each with the commits
// the sync counted for them.
const commitsOf = new Map(community.people.map(({ login, commits }) => [login, commits]));
const people = [...community.team, ...community.people]
  .map(({ login, avatar }) => {
    const commits = commitsOf.get(login);
    const note = commits ? `${commits} ${commits === 1 ? 'commit' : 'commits'}` : undefined;
    return { id: login, name: login, picture: pictureOf('floe', login, avatar), note };
  })
  .filter((person, index, all) => all.findIndex(({ id }) => id === person.id) === index);

/** The faces of the people who make Floe, in one row that leads to their names and names
 * each under the pointer. Floe is new, so it has no counts over them as Thaw's has
 * (people.tsx). */
export function FloePeople() {
  if (people.length === 0) return null;
  return (
    <div className="home-people">
      <Faces people={people} label={`${people.length} contributors`} href="/floe/community" />
    </div>
  );
}

/** Everything else in Floe by name, what it works with, and who can answer Ask AI. Floe's
 * page had this under its demo until December 2026: it is now under its features, shorter
 * (components/home/floe-features.tsx). */
export function FloeMore() {
  return (
    <>
      {/* On a ground of its own until December 2026: Thaw's page has no boxes, so Floe's has none.
      <HomeRow title="Also in Floe" panel> */}
      <HomeRow title="Also in Floe">
        <NameGroups groups={floeAlso} />
      </HomeRow>
      <HomeRow title="Works with">
        <WorksWith items={floeWorksWith} className="grid-cols-2 sm:grid-cols-3" />
      </HomeRow>
      <HomeRow title="Ask AI with">
        <div>
          <MarkRow items={floeAskAi} />
          <p className="mt-8 text-sm text-fd-muted-foreground text-pretty">
            Raycast is a trademark of Raycast Technologies Inc. Floe is not affiliated with Raycast,
            or with any of the companies above, whose names and marks are their own.
          </p>
        </div>
      </HomeRow>
    </>
  );
}

/** Floe's own Verified values, read by the same sync as Thaw's. */
export function FloeAssurance() {
  return (
    <VerifiedBlock
      values={verifiedFrom(community.assurance, 'floe')}
      numbers={countsFrom(community)}
      communityHref="/floe/community"
      meaningsHref="/floe/trust#verified"
    />
  );
}
