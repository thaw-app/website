// Punkto's changelog, for its page at /punkto/changelog. Punkto is released from Thaw's repo
// under punkto- tags, and each release's notes are its section of packages/Punkto/CHANGELOG.md
// (release-punkto.yml). Only what has a release is listed: the changelog is of releases.
// The page's version, size and download come from the newest one too (app/(punkto)/build.ts).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { everyPage } from './changelog.mjs';
import { libFile, project } from './config.mjs';
import { splitSummary } from './text.mjs';

const repo = project.products.thaw.repo;
const prefix = 'punkto-';
const file = libFile('punkto-releases.json');
// The installer the page links to, attached to each release beside the ZIP the app updates from.
const installer = 'Punkto.dmg';

/**
 * A release's notes as sections of items. Each item keeps its bold lead apart, and its
 * markdown (code, links, bold) as written, for the page to draw. The opening bold line the
 * workflow adds (the system and build) is not a change, so it is left out.
 */
function parseNotes(markdown) {
  const { body } = splitSummary((markdown ?? '').replace(/\r/g, '').trim());
  const sections = [];
  let item = null;
  for (const line of body.split('\n')) {
    const heading = line.match(/^#{2,4}\s+(.+?)\s*$/);
    if (heading) {
      // The changelog's own heading for the release, when the notes carry it.
      if (/^\[?punkto-/i.test(heading[1])) continue;
      sections.push({ title: heading[1], items: [] });
      item = null;
      continue;
    }
    const bullet = line.match(/^[-*+]\s+(.*)$/);
    if (bullet && sections.length > 0) {
      const lead = bullet[1].match(/^\*\*(.+?)\*\*\s*(.*)$/);
      item = lead ? { lead: lead[1], text: lead[2] } : { text: bullet[1] };
      sections.at(-1).items.push(item);
      continue;
    }
    // A wrapped line of the item above.
    if (item && /^\s+\S/.test(line)) {
      item.text = `${item.text} ${line.trim()}`.trim();
      continue;
    }
    if (!line.trim()) item = null;
  }
  return sections.filter((section) => section.items.length > 0);
}

/** Thaw's repo's releases that are Punkto's, as its changelog lists them: newest first. */
function punktoChanges(releases) {
  return (
    releases
      .filter((release) => release.tag_name.startsWith(prefix))
      .filter((release) => !release.draft && release.published_at)
      // By the moment, not the day: two releases can come out on one day.
      .sort((a, b) => b.published_at.localeCompare(a.published_at))
      .map((release) => {
        const dmg = (release.assets ?? []).find((asset) => asset.name === installer);
        return {
          version: release.tag_name.slice(prefix.length),
          date: release.published_at.slice(0, 10),
          url: release.html_url,
          ...(release.prerelease ? { prerelease: true } : {}),
          ...(dmg ? { download: dmg.browser_download_url, size: dmg.size } : {}),
          sections: parseNotes(release.body),
        };
      })
  );
}

/** Refreshes lib/punkto-releases.json; when GitHub cannot be read, the committed copy stays. */
async function punktoReleases() {
  const changes = punktoChanges(await everyPage(`repos/${repo}/releases`));
  const text = `${JSON.stringify(changes, null, 2)}\n`;
  // Written only when it changed, so a sync leaves the tree clean.
  if (!existsSync(file) || readFileSync(file, 'utf8') !== text) writeFileSync(file, text);
  console.log(`Synced ${changes.length} punkto releases from ${repo}`);
}

export { parseNotes, punktoChanges, punktoReleases };
