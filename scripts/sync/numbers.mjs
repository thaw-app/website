// The numbers the pages quote about the project: stars, downloads, who contributes and from
// where, and what outside bodies have verified. Each keeps its last value when its source
// cannot be reached, and the day it was last read.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { countCountries } from '../countries.mjs';
import { request } from '../request.mjs';
import {
  cacheFile,
  countsDownloads,
  githubHeaders,
  githubToken,
  isOwnRelease,
  libFile,
} from './config.mjs';
import { writeFaces } from './faces.mjs';

/** The commits a branch has and the default one does not. */
async function commitsOnlyOn(repo, branch) {
  const commits = [];
  for (let page = 1; ; page++) {
    const response = await request(
      `https://api.github.com/repos/${repo}/compare/HEAD...${encodeURIComponent(branch)}?per_page=100&page=${page}`,
      { headers: { Accept: 'application/vnd.github+json', ...githubHeaders() } },
    );
    if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${branch}`);
    const { commits: batch } = await response.json();
    commits.push(...batch);
    if (batch.length < 100) return commits;
  }
}

/**
 * The list with those added who only have commits on another branch. Someone already on it keeps
 * their count, since a fix made on both branches would be counted twice. Merges are left out, as
 * GitHub's statistics leave them out.
 */
function withBranchAuthors(people, commits, notPeople = []) {
  const listed = new Set([...people.map(({ login }) => login), ...notPeople]);
  const added = new Map();
  for (const { author, parents } of commits) {
    if (author?.type !== 'User' || listed.has(author.login) || parents.length > 1) continue;
    const person = added.get(author.login) ?? {
      login: author.login,
      avatar: author.avatar_url,
      commits: 0,
    };
    person.commits++;
    added.set(author.login, person);
  }
  return [...people, ...added.values()];
}

/**
 * The people with commits in a repo since a given day, most commits first.
 * GitHub's statistics give each contributor's commits week by week, which is
 * what lets a fork leave out those who only worked on the project it came from.
 * The last answer is kept in .cache, and used when GitHub cannot be reached.
 */
async function contributors({ repo, slug, contributorsSince, otherBranches = [], notPeople = [] }) {
  const cache = cacheFile(`contributors-${slug}.json`);
  // Weeks start on Sunday, so the week the day falls in counts from its start.
  const day = new Date(`${contributorsSince}T00:00:00Z`);
  const since = day.getTime() / 1000 - day.getUTCDay() * 86_400;
  try {
    let stats;
    // GitHub answers 202 while it works the numbers out, and has them a moment later.
    for (let attempt = 0; attempt < 5 && !stats; attempt++) {
      const response = await request(`https://api.github.com/repos/${repo}/stats/contributors`, {
        headers: {
          Accept: 'application/vnd.github+json',
          ...githubHeaders(),
        },
      });
      if (response.status === 202) await new Promise((resolve) => setTimeout(resolve, 3000));
      else if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
      else stats = await response.json();
    }
    if (!Array.isArray(stats)) throw new Error('GitHub is still counting');
    const onDefault = stats
      .filter(({ author }) => author?.type === 'User' && !notPeople.includes(author.login))
      .map(({ author, weeks }) => ({
        login: author.login,
        avatar: author.avatar_url,
        commits: weeks.filter((week) => week.w >= since).reduce((sum, week) => sum + week.c, 0),
      }))
      .filter((person) => person.commits > 0);
    const elsewhere = await Promise.all(otherBranches.map((branch) => commitsOnlyOn(repo, branch)));
    const people = withBranchAuthors(onDefault, elsewhere.flat(), notPeople).sort(
      (a, b) => b.commits - a.commits || a.login.localeCompare(b.login),
    );
    mkdirSync(join(cache, '..'), { recursive: true });
    writeFileSync(cache, JSON.stringify(people));
    return people;
  } catch (error) {
    if (existsSync(cache)) {
      console.warn(`${repo}: using the saved contributor list (${error.message}).`);
      return Object.assign(JSON.parse(readFileSync(cache, 'utf8')), { stale: true });
    }
    console.warn(`${repo}: no contributor list (${error.message}).`);
    return [];
  }
}

/**
 * The numbers on the community page, each fetched from where it is counted.
 * One that cannot be fetched keeps its last value, or is left off the page.
 */
/**
 * The translators named in a repo's CREDITS.md, by language. Crowdin has no
 * public list of a project's translators, and that file is the project's own
 * record of them: "- Display Name (username)" under a "### flags Language" heading.
 */
function translators(root) {
  const file = join(root, 'CREDITS.md');
  if (!existsSync(file)) return null;
  const section = readFileSync(file, 'utf8')
    .split(/^## Translators$/m)[1]
    ?.split(/^## /m)[0];
  if (!section) return null;
  return section
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [heading, ...lines] = block.split('\n');
      const [, flags = '', language = heading] =
        heading.trim().match(/^((?:\p{RI}{2}\s*)+)(.*)$/u) ?? [];
      const people = lines
        .filter((line) => line.startsWith('- '))
        .map((line) => {
          const entry = line.slice(2).trim();
          // "Name (username)", or a username alone.
          const named = entry.match(/^(.*)\s\(([^()\s]+)\)$/);
          if (named) return { name: named[1], username: named[2] };
          // A bare username is its own name; anything with a space in it is not a username.
          return /\s/.test(entry) ? { name: entry } : { name: entry, username: entry };
        });
      return { language: language.trim(), flags: flags.trim(), people };
    })
    .filter((group) => group.people.length);
}

/**
 * Whether the countries are counted again today. A Vercel build writes its count to a copy of
 * the file that is never committed, so nothing it reads would be kept: every build would read
 * every stargazer, issue and pull request again, and start from the committed count anyway.
 * Such a build keeps that count, unless SYNC_WORLD=1 asks for the whole crawl.
 */
function shouldCountCountries({ token, before, today, env }) {
  if (!token) return false;
  if (before?.checked === today) return false;
  if (env.VERCEL && before && env.SYNC_WORLD !== '1') return false;
  return true;
}

/**
 * Where the repo's stars, issues and pull requests come from, by country, from the location
 * each gives on their GitHub profile (see countries.mjs for how free text becomes a country).
 * It reads every one of them, a hundred to a request, so it needs a token and is done at most
 * once a day, and on Vercel only when the count is asked for (see shouldCountCountries);
 * otherwise the last count stands.
 */
async function whereFrom(repo, before, token) {
  const today = new Date().toISOString().slice(0, 10);
  if (!shouldCountCountries({ token, before, today, env: process.env })) return before ?? null;
  const [owner, name] = repo.split('/');
  const lists = {
    stargazers: ['stargazers', 'login location'],
    issues: ['issues', 'author { login ... on User { location } }'],
    pulls: ['pullRequests', 'author { login ... on User { location } }'],
  };
  // A star is a person. An issue or a pull request is counted each time, for the country of
  // whoever opened it: someone with a hundred pull requests is a hundred. Each list is read in
  // order, a page needing the cursor of the page before, and the three lists beside each other.
  const countOf = async ([field, node]) => {
    const places = [];
    for (let after = null; ; ) {
      const response = await request('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `query { repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) { ${field}(first: 100, after: ${JSON.stringify(after)}) { pageInfo { hasNextPage endCursor } nodes { ${node} } } } }`,
        }),
      });
      if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
      const { data, errors } = await response.json();
      if (errors) throw new Error(errors[0].message);
      const page = data.repository[field];
      for (const entry of page.nodes) {
        const person = entry.author ?? entry;
        if (person?.login) places.push(person.location ?? null);
      }
      if (!page.pageInfo.hasNextPage) break;
      after = page.pageInfo.endCursor;
    }
    return countCountries(places);
  };
  try {
    const [stargazers, issues, pulls] = await Promise.all([
      countOf(lists.stargazers),
      countOf(lists.issues),
      countOf(lists.pulls),
    ]);
    return { checked: today, stargazers, issues, pulls };
  } catch (error) {
    console.warn(`Could not read where people are from (${error.message}).`);
    return before ?? null;
  }
}

/**
 * How often the app itself was fetched from a list of releases: its disk images and
 * archives, and the deltas its updater takes. The checksums, signatures and SBOMs
 * attached beside them are read by tools checking a download, and are not downloads.
 */
function appDownloads(releases) {
  let total = 0;
  for (const release of releases) {
    for (const asset of release.assets ?? []) {
      if (/\.(dmg|zip|pkg|delta)$/i.test(asset.name)) total += asset.download_count;
    }
  }
  return total;
}

/**
 * A year of Homebrew installs, added up over a product's casks. Null when any of them could
 * not be read: part of the sum would read as a drop.
 */
function homebrewInstalls(casks) {
  let total = 0;
  for (const cask of casks) {
    const installs = cask?.analytics?.install?.['365d']?.[cask.token];
    if (installs === undefined) return null;
    total += installs;
  }
  return total;
}

/**
 * The newest full release with a disk image, and how large that image is: what a download
 * button fetches. Drafts and pre-releases are not it.
 */
function newestDisk(releases) {
  const full = releases
    .filter((release) => !release.draft && !release.prerelease)
    .sort((a, b) => String(b.published_at).localeCompare(String(a.published_at)));
  for (const release of full) {
    const image = (release.assets ?? []).find((asset) => /\.dmg$/i.test(asset.name));
    if (image) return { tag: release.tag_name, size: image.size };
  }
  return null;
}

/**
 * What was just read, laid over what was known, with the day each was last really read.
 * A source that could not be reached keeps its last value and its last day with it, so
 * the pages can say how old a number is and never date a kept one today.
 */
function settle(fresh, before = {}, beforeDays = {}, today) {
  const values = {};
  const days = {};
  for (const [key, value] of Object.entries(fresh)) {
    const read = value !== null && value !== undefined;
    values[key] = read ? value : before[key];
    days[key] = read ? today : values[key] === undefined ? undefined : beforeDays[key];
  }
  return { values, days };
}

async function communityNumbers(product, published, people, root) {
  const file = libFile(product.community.file);
  const before = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const token = githubToken();
  const github = githubHeaders(token);
  const read = async (url, headers = {}) => {
    try {
      const response = await request(url, { headers });
      return response.ok ? await response.json() : null;
    } catch {
      return null;
    }
  };
  const {
    discordInvite,
    casks,
    updatesRepo,
    countedWith,
    team = [],
    bestPractices,
  } = product.community;
  // Every release of a repo, however many pages that takes. The product's own are kept, to
  // find the one its download button fetches.
  const own = [];
  const downloadsOf = async (name, keep = false) => {
    let total = 0;
    for (let page = 1; ; page++) {
      const batch = await read(
        `https://api.github.com/repos/${name}/releases?per_page=100&page=${page}`,
        github,
      );
      if (!Array.isArray(batch)) return null;
      if (keep) own.push(...batch.filter((release) => isOwnRelease(product, release.tag_name)));
      total += appDownloads(batch.filter((release) => countsDownloads(product, release.tag_name)));
      if (batch.length < 100) return total;
    }
  };
  const [repo, fromReleases, fromUpdates, fromItsUpdates, discord, homebrewYear, fixed] =
    await Promise.all([
      read(`https://api.github.com/repos/${product.repo}`, github),
      downloadsOf(product.repo, true),
      updatesRepo ? downloadsOf(updatesRepo) : 0,
      countedWith?.updatesRepo ? downloadsOf(countedWith.updatesRepo) : 0,
      read(`https://discord.com/api/v9/invites/${discordInvite}?with_counts=true`),
      Promise.all(casks.map((name) => read(`https://formulae.brew.sh/api/cask/${name}.json`))).then(
        homebrewInstalls,
      ),
      // Closed as done, so an issue closed as a duplicate or as not planned is not counted.
      read(
        `https://api.github.com/search/issues?q=${encodeURIComponent(`repo:${product.repo} is:issue is:closed reason:completed`)}&per_page=1`,
        github,
      ),
    ]);
  // Only a full count replaces the last one: half of it would read as a drop.
  const downloads = [fromReleases, fromUpdates, fromItsUpdates].includes(null)
    ? null
    : fromReleases + fromUpdates + fromItsUpdates;
  // Each team member as their GitHub profile shows them; one that cannot be read keeps
  // the last copy, or falls back to the bare login.
  const profiles = await Promise.all(
    team.map(async (login) => {
      const profile = await read(`https://api.github.com/users/${login}`, github);
      const kept = before.team?.find((member) => member.login === login);
      return profile
        ? { login, name: profile.name ?? undefined, avatar: profile.avatar_url }
        : (kept ?? { login, avatar: `https://github.com/${login}.png?size=200` });
    }),
  );
  // What outside bodies say about how the project is run, read from them directly.
  const [practices, scorecard, everyProject, coverage] = await Promise.all([
    bestPractices ? read(`https://www.bestpractices.dev/projects/${bestPractices}.json`) : null,
    read(`https://api.securityscorecards.dev/projects/github.com/${product.repo}`),
    // How many projects hold each badge, to say how common Thaw's are.
    read('https://www.bestpractices.dev/project_stats.json', { Accept: 'application/json' }),
    read(
      `https://sonarcloud.io/api/measures/component?component=${product.repo.replace('/', '_')}&metricKeys=coverage`,
    ),
  ]);
  // The newest day's count: every project on the list, those with Gold, and those that
  // meet every Baseline control at its top level.
  const newest = Array.isArray(everyProject) ? everyProject.at(-1) : null;
  const field = newest?.percent_2_ge_100
    ? {
        projects: newest.percent_ge_0,
        gold: newest.percent_2_ge_100,
        baseline3: newest.percent_baseline_3_ge_100,
      }
    : null;
  const covered = Number(coverage?.component?.measures?.[0]?.value);
  const baseline = practices
    ? [3, 2, 1].find((level) => practices[`badge_percentage_baseline_${level}`] === 100)
    : undefined;
  const today = new Date().toISOString().slice(0, 10);
  // A file from before each number had its own day has one day for all of them.
  const beforeDays = before.readOn ?? {};
  const dayOf = (key) => beforeDays[key] ?? before.checked;
  const counts = settle(
    {
      stars: repo?.stargazers_count,
      downloads: downloads || null,
      homebrewYear,
      discord: discord?.approximate_member_count,
      // A list from .cache is the last one read, not today's.
      contributors: people.stale ? null : people.length || null,
      releases: published.stale ? null : published.length || null,
      // A search that timed out counts only part of them, so the last full count stands.
      issuesFixed: fixed?.incomplete_results ? null : fixed?.total_count,
    },
    before,
    Object.fromEntries(
      [
        'stars',
        'downloads',
        'homebrewYear',
        'discord',
        'contributors',
        'releases',
        'issuesFixed',
      ].map((key) => [key, dayOf(key)]),
    ),
    today,
  );
  const outside = settle(
    {
      bestPractices: practices?.badge_level,
      baseline,
      scorecard: scorecard?.score,
      coverage: Number.isFinite(covered) ? covered : null,
      field,
    },
    before.assurance,
    Object.fromEntries(
      ['bestPractices', 'baseline', 'scorecard', 'coverage', 'field'].map((key) => [
        key,
        dayOf(key),
      ]),
    ),
    today,
  );
  const committers = people.length ? people : (before.people ?? []);
  const numbers = {
    ...counts.values,
    // The day each number above and each Verified value below was last read from its source.
    readOn: { ...counts.days, ...outside.days },
    people: committers,
    team: profiles,
    // Who is in the sheet of faces, in the order it draws them.
    faces: await writeFaces(product.slug, committers, profiles, before.faces),
    assurance: outside.values,
    // A list that could not be read in full keeps the last one found.
    disk: (fromReleases === null ? null : newestDisk(own)) ?? before.disk,
    translators: translators(root) ?? before.translators ?? [],
    world: await whereFrom(product.repo, before.world?.checked ? before.world : null, token),
  };
  writeFileSync(file, `${JSON.stringify(numbers, null, 2)}\n`);
}

export {
  appDownloads,
  communityNumbers,
  contributors,
  homebrewInstalls,
  newestDisk,
  settle,
  shouldCountCountries,
  withBranchAuthors,
};
