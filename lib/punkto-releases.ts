import releases from '@/lib/punkto-releases.json';

/** One Punkto release as the sync keeps it (scripts/sync/punkto.mjs). */
export type PunktoRelease = {
  version: string;
  date: string;
  url: string;
  prerelease?: boolean;
  sections: { title: string; items: { lead?: string; text: string }[] }[];
};

/** Its punkto- releases in Thaw's repo, newest first. */
export const punktoReleases: PunktoRelease[] = releases;

/** Where the site's changelog has Punkto's releases. */
export const punktoChangelogUrl = '/changelog/punkto';
