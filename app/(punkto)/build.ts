// Punkto's build, read by its page and by thawsucks.app. Nothing here is typed by hand: it is the
// newest punkto- release in Thaw's repo that has its DMG, as the sync last read it
// (scripts/sync/punkto.mjs, lib/punkto-releases.json), so a release updates the page on its own.
import releases from '@/lib/punkto-releases.json';
import { repoUrl } from '@/lib/shared';

type Release = {
  version: string;
  date?: string;
  prerelease?: boolean;
  download?: string;
  size?: number;
};

// A pre-release is listed in the changelog, but the page offers the newest full release.
const newest = (releases as Release[]).find((entry) => !entry.prerelease && entry.download);

// The app's own updates come as a ZIP from thaw-app/punkto-updates, through
// https://updates.thaw.run/punkto/<tag>/<file>; the page links the DMG instead.
export const build = {
  version: newest?.version ?? '0.1.0',
  date: newest?.date,
  size: newest?.size ? `${(newest.size / 1_000_000).toFixed(1)} MB download` : undefined,
};

// Set cask once Punkto has one, and the page shows the brew line; neither Homebrew nor
// thaw-app/homebrew-tap has one yet. Punkto is built from Thaw's repo, so its bugs are filed there
// too, on Thaw 3's form (the only one for macOS 27), titled so they can be told apart.
export const release: {
  cask?: string;
  download: string;
  source: string;
  bugs: string;
} | null = newest?.download
  ? {
      download: newest.download,
      source: `${repoUrl('thaw')}/tree/punkto-${newest.version}/packages/Punkto`,
      bugs: `${repoUrl('thaw')}/issues/new?template=1-bug-thaw-3.yml&title=%5BPunkto%5D%20`,
    }
  : null;

// Its droplet's own repo: the Store has no page for it until the droplets MR is merged
// (gitlab.com/droppyformac1/droplets, !383). After that, getdroppy.app/droplets#punkto.
export const droplet = 'https://github.com/thaw-app/punkto-droplet';
