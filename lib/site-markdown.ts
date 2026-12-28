import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { anatomySources, anatomySteps } from '@/lib/anatomy';
import { made, ours, packages, runsOn, thanks } from '@/lib/built-with';
import { callsFacts } from '@/lib/calls';
import community from '@/lib/community.json';
import {
  contributorNumbers,
  contributors,
  counted,
  ways as joinIn,
  numbers,
  translatorCount,
} from '@/lib/community-page';
import { type DocsGroup, type DocsLink, docsGroups, moreDocs } from '@/lib/docs-groups';
import { floeAllFeatures, floeFeaturesOf } from '@/lib/floe-all-features';
import {
  floeContributorNumbers,
  floeContributors,
  floeCounted,
  floeNumbers,
  floeWays,
} from '@/lib/floe-community';
import floeCommunity from '@/lib/floe-community.json';
import {
  floeAlso,
  floeAskAi,
  floeDownload,
  floeFeatures,
  floeInstallCommand,
  floeInstallFacts,
  floeWorksWith,
} from '@/lib/floe-features';
import floeRequests from '@/lib/floe-roadmap-requests.json';
import { type ForPage, forPages, forVersions } from '@/lib/for-pages';
import { installFacts, installWays } from '@/lib/install';
import { markdownLink } from '@/lib/markdown-link';
import { privacyFacts, privacyOthers } from '@/lib/privacy';
import { datedReleases } from '@/lib/releases';
import thawRequests from '@/lib/roadmap-requests.json';
import {
  changelogUrl,
  docsRoute,
  type ProductSlug,
  products,
  repoUrl,
  siteUrl,
} from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { docsLlms, source } from '@/lib/source';
import { allFeatures } from '@/lib/thaw-all-features';
import { thawFaq } from '@/lib/thaw-faq';
import { thawAlso, thawFeatures, thawWorksWith } from '@/lib/thaw-features';
import {
  labelled,
  partHref,
  platformTrust,
  punktoTrust,
  servicesOf,
  type TrustRow,
  trustChecks,
  trustFor,
  trustServices,
} from '@/lib/trust';
import { type TrustProduct, trustPages } from '@/lib/trust-pages';
import { meaningsFor, standing, verifiedFrom } from '@/lib/verified';

// The site's own pages as Markdown, for AI tools: what each page says, read from the same
// data the page is drawn from, so the two cannot come to say different things. A page
// asked for with `Accept: text/markdown`, or at its address plus .md, is given this
// (proxy.ts).

type Named = string | { name: string; about?: string };

const absolute = (href: string) => (href.startsWith('/') ? `${siteUrl}${href}` : href);
const link = (text: string, href: string) => markdownLink(text, absolute(href));
const named = (item: Named) =>
  typeof item === 'string' ? `- ${item}` : `- ${item.name}${item.about ? `: ${item.about}` : ''}`;
const facts = (list: readonly { label: string; value: string; detail: string }[]) =>
  list.map((fact) => `- ${fact.label}: ${fact.value}. ${fact.detail}`);

function page(title: string, summary: string, ...sections: (string | string[])[]) {
  return `${[
    `# ${title}`,
    `> ${summary}`,
    ...sections.map((s) => (Array.isArray(s) ? s.join('\n') : s)),
  ]
    .join('\n\n')
    // Links inside the site's own text point at the site, wherever the file is read.
    .replace(/\]\(\//g, `](${siteUrl}/`)}\n`;
}

function home() {
  const ways = installWays.map((way) =>
    'commands' in way
      ? [
          `### ${way.label}`,
          '',
          `${way.about} Run \`${way.commands.join(' && ')}\`.`,
          '',
          ...facts(installFacts[way.id]),
        ].join('\n')
      : [
          `### ${way.label}`,
          '',
          `${way.note} ${link('Releases', way.href)}`,
          '',
          ...facts(installFacts[way.id]),
        ].join('\n'),
  );
  return page(
    'Thaw',
    `${sitePages.home.title} ${sitePages.home.shared}`,
    '## Install',
    ways.join('\n\n'),
    '## Features',
    thawFeatures.map((feature) => `- **${feature.title}.** ${feature.detail}`),
    `Some of these features are only in Thaw 3. ${link('Which Thaw runs on which macOS', `${docsRoute}/thaw/versions`)}.`,
    ...thawAlso.flatMap((group) => [`### ${group.group}`, group.names.map(named)]),
    '## Works with',
    thawWorksWith.map((item) => `- ${link(item.name, item.href)}: ${item.how}`),
    '## Questions',
    thawFaq.slice(0, 4).map((entry) => `- **${entry.question}** ${entry.answer}`),
    `More in the ${link('frequently asked questions', '/faq')}, the ${link('documentation', `${docsRoute}/thaw`)} and the ${link('roadmap', '/roadmap')}.`,
  );
}

function floe() {
  const stable = datedReleases('floe').find((release) => release.channel === 'Stable');
  return page(
    'Floe',
    `${sitePages.floe.title} ${sitePages.floe.shared}`,
    '## Install',
    `${stable ? `Floe ${stable.tag}. ` : ''}Run \`${floeInstallCommand}\`, or open the disk image and move Floe to Applications: ${link('Download Floe', floeDownload)}.`,
    facts(floeInstallFacts),
    '## Features',
    floeFeatures.map((feature) => `- **${feature.title}.** ${feature.detail}`),
    ...floeAlso.flatMap((group) => [`### ${group.group}`, group.names.map(named)]),
    '## Works with',
    floeWorksWith.map((item) => `- ${link(item.name, item.href)}: ${item.how}`),
    '## Ask AI with',
    floeAskAi.map((item) => `- ${link(item.name, item.href)}`),
    `Raycast is a trademark of Raycast Technologies Inc. Floe is not affiliated with Raycast. More in the ${link('Floe documentation', `${docsRoute}/floe`)} and on the ${link('Floe roadmap', '/floe/roadmap')}.`,
    '## Verified',
    verifiedFrom(floeCommunity.assurance, 'floe').map(
      (entry) => `- ${link(entry.label, entry.href)}: ${entry.value}. ${entry.detail}`,
    ),
    `What each of these means: ${link('What Verified means', '/floe/trust#verified')}.`,
  );
}

function faq() {
  return page(
    sitePages.faq.title.replace(/\.$/, ''),
    sitePages.faq.shared,
    ...thawFaq.map((entry) =>
      [
        `## ${entry.question}`,
        '',
        entry.answer,
        ...(entry.steps ? ['', ...entry.steps.map((step, i) => `${i + 1}. ${step}`)] : []),
        ...(entry.more ? ['', link(entry.more.label, entry.more.href)] : []),
      ].join('\n'),
    ),
  );
}

const docsLine = ({ title, url, description }: DocsLink) =>
  `- ${link(title, url)}${description ? `: ${description}` : ''}`;

const docsGroupLines = (groups: DocsGroup[]) =>
  groups.flatMap((group) => [`### ${group.heading}`, group.pages.map(docsLine)]);

/** The docs' front page: both products' docs by their headings, then the pages that go with them. */
function docsHome() {
  return page(
    sitePages.docs.title.replace(/\.$/, ''),
    sitePages.docs.shared,
    ...(Object.keys(products) as ProductSlug[]).flatMap((slug) => {
      const { name, index, groups } = docsGroups(slug);
      return [`## ${name}`, ...(index ? [docsLine(index)] : []), ...docsGroupLines(groups)];
    }),
    '## More',
    ...docsGroupLines(moreDocs),
  );
}

/** A roadmap's MDX, with its components said as headings and lists. */
function roadmap(file: string, title: string, summary: string) {
  const issues = `${repoUrl('thaw')}/issues`;
  // Each product's requests, under its own repository's issues.
  const asked = (product: ProductSlug) =>
    (
      (product === 'floe' ? floeRequests : thawRequests) as {
        number: number;
        title: string;
        votes: number;
      }[]
    ).map(
      (request) =>
        `- ${link(request.title, `${repoUrl(product)}/issues/${request.number}`)} (${request.votes} ${request.votes === 1 ? 'vote' : 'votes'})`,
    );
  const body = readFileSync(join(process.cwd(), 'content/site', file), 'utf8')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/<\/?Roadmap>/g, '')
    .replace(/<RoadmapList title="([^"]+)"[^>]*?note="([^"]+)"[^>]*>/g, '## $1\n\n$2\n')
    .replace(/<RoadmapList title="([^"]+)"[^>]*>/g, '## $1')
    .replace(/<RoadmapGroup name="([^"]+)"[^>]*>/g, '\n### $1')
    .replace(/<\/Roadmap(List|Group)>/g, '')
    .replace(/<Issue n=\{(\d+)\} \/>/g, `([#$1](${issues}/$1))`)
    .replace(/\s*<Marks of="[^"]*" \/>/g, '')
    .replace(/<RoadmapUpdated on="([^"]+)" \/>/g, 'Last brought up to date on $1.')
    .replace(/<RoadmapRequests(?: product="(\w+)")? \/>/g, (_, product = 'thaw') =>
      [
        '## Asked for',
        '',
        'The feature requests open on GitHub, most wanted first.',
        '',
        ...asked(product as ProductSlug),
      ].join('\n'),
    )
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return page(title, summary, body);
}

function changelog(product: ProductSlug) {
  const { name } = products[product];
  return page(
    `${name} changelog`,
    `Every release of ${name}, newest first, with the macOS it runs on. Each links to its notes.`,
    datedReleases(product).map(
      (release) =>
        `- ${link(`${name} ${release.tag}`, release.url)} (${release.date}, ${[release.channel, release.os].filter(Boolean).join(', ')})${release.summary ? `: ${release.summary}` : ''}`,
    ),
  );
}

function communityPage() {
  return page(
    'Community',
    'Thaw is free and open source, and built by the people who use it: they report its bugs, write its fixes and translate it.',
    '## In numbers',
    [
      ...numbers.map(
        (number) => `- ${number.label}: ${number.value.toLocaleString('en')} (${number.unit})`,
      ),
      '',
      `${counted.day ? `Counted on ${counted.day}. ` : ''}${counted.older.map((entry) => `${entry.name} are from ${entry.day}. `).join('')}Downloads count each time the app or an update was fetched, not how many people use it. Punkto is Thaw set out another way, so its downloads and Homebrew installs are counted here too.`,
    ],
    '## The team',
    community.team.map(
      (member) => `- ${link(member.name ?? member.login, `https://github.com/${member.login}`)}`,
    ),
    `## Contributors (${contributors.length})`,
    [
      ...contributorNumbers.map(
        (number) => `- ${number.label}: ${number.value.toLocaleString('en')} (${number.unit})`,
      ),
      '',
      contributors
        .map((person) => link(person.login, `https://github.com/${person.login}`))
        .join(', '),
    ],
    `## Translators (${translatorCount} people across ${community.translators.length} languages)`,
    community.translators.map(
      (group) => `- ${group.language}: ${group.people.map((person) => person.name).join(', ')}`,
    ),
    '## Take part',
    joinIn.map((way) => `- ${link(way.title, way.href)}: ${way.detail}`),
  );
}

function floeCommunityPage() {
  return page(
    'Floe community',
    'Floe is free and open source, under AGPL-3.0. It began in October 2026, and these are the people who have worked on it so far.',
    '## In numbers',
    [
      ...floeNumbers.map(
        (number) => `- ${number.label}: ${number.value.toLocaleString('en')} (${number.unit})`,
      ),
      '',
      `${floeCounted.day ? `Counted on ${floeCounted.day}. ` : ''}${floeCounted.older.map((entry) => `${entry.name} are from ${entry.day}. `).join('')}`.trim(),
    ],
    '## The team',
    floeCommunity.team.map(
      (member) => `- ${link(member.name ?? member.login, `https://github.com/${member.login}`)}`,
    ),
    `## Contributors (${floeContributors.length})`,
    [
      ...floeContributorNumbers.map(
        (number) => `- ${number.label}: ${number.value.toLocaleString('en')} (${number.unit})`,
      ),
      '',
      floeContributors
        .map((person) => link(person.login, `https://github.com/${person.login}`))
        .join(', '),
    ],
    '## Take part',
    floeWays.map((way) => `- ${link(way.title, way.href)}: ${way.detail}`),
  );
}

function trustParts(slug: ProductSlug) {
  const { name } = products[slug];
  const { permissions, grant, network, risks } = trustFor(slug);
  const rows = (list: TrustRow[]) =>
    list.map(
      (row) =>
        `- **${row.term}.** ${row.details
          .filter((detail) => detail.value)
          .map((detail) => `${labelled(detail.label)} ${detail.value.replace(/([^.!?])$/, '$1.')}`)
          .join(' ')}`,
    );
  return [
    ...(permissions
      ? [
          '## What it asks macOS for',
          permissions.rows
            ? rows(permissions.rows)
            : (permissions.paragraphs?.slice(0, 2).join('\n\n') ?? []),
          grant?.paragraphs?.slice(0, 2).join('\n\n') ?? [],
          `In the docs: ${link(`${name}’s permissions`, partHref(slug, grant ?? permissions))}.`,
        ]
      : []),
    ...(network?.rows
      ? [
          '## What it sends over the network',
          rows(network.rows),
          network.paragraphs?.slice(0, 1) ?? [],
          `In the docs: ${link(`${name}’s network use`, partHref(slug, network))}.`,
        ]
      : []),
    ...(risks?.items
      ? [
          '## Risks that remain',
          risks.items.map((item) => `- ${item}`),
          `Each explained: ${link(`${name}’s assurance case`, partHref(slug, risks))}.`,
        ]
      : []),
    '## Check it yourself',
    trustChecks(slug).map((check) => `- ${link(check.text, check.href)}`),
  ];
}

function featuresPage() {
  return page(
    sitePages.features.title.replace(/\.$/, ''),
    `This is Thaw 3, for macOS 27. ${link('Which Thaw runs on which macOS', `${docsRoute}/thaw/versions`)}.`,
    ...allFeatures.flatMap((group) => [
      `## ${group.title}`,
      group.features.map(
        (feature) => `- **${feature.name}${feature.beta ? ' (3.1 beta)' : ''}.** ${feature.about}`,
      ),
    ]),
    '## Works with',
    thawWorksWith.map((item) => `- ${link(item.name, item.href)}: ${item.how}`),
  );
}

function floeFeaturesPage() {
  return page(
    sitePages.floeFeatures.title.replace(/\.$/, ''),
    `${floeFeaturesOf} ${link('What Floe does not do yet', `${docsRoute}/floe/limitations`)}.`,
    ...floeAllFeatures.flatMap((group) => [
      `## ${group.title}`,
      group.features.map((feature) => `- **${feature.name}.** ${feature.about}`),
    ]),
    '## Works with',
    floeWorksWith.map((item) => `- ${link(item.name, item.href)}: ${item.how}`),
  );
}

function callsPage() {
  return page(
    sitePages.calls.title.replace(/\.$/, ''),
    sitePages.calls.shared,
    ...callsFacts.map((fact) => `- **${fact.name}.** ${fact.said}`),
    `Zen Mode is off until you turn it on. ${link('Install Thaw', '/#install')}.`,
  );
}

function forPage({ page: name, moments, how, facts }: ForPage) {
  return page(
    sitePages[name].title.replace(/\.$/, ''),
    sitePages[name].shared,
    moments.map((moment) => `- **${moment.name}.** ${moment.text}`),
    `## ${how}`,
    facts.map(
      (fact) =>
        `- **${fact.name}.** ${fact.said}${fact.more ? ` ${link(fact.more.text, fact.more.href)}.` : ''}`,
    ),
    `${forVersions.said} ${link(forVersions.more.text, forVersions.more.href)}.`,
    `${link('Install Thaw', '/#install')}.`,
  );
}

function anatomyPage() {
  return page(
    sitePages.anatomy.title.replace(/\.$/, ''),
    sitePages.anatomy.shared,
    // The last step is something to do on the page, and says nothing the others do not.
    ...anatomySteps
      .filter((step) => step.id !== 'hide')
      .map((step) =>
        [
          `## ${step.title}`,
          '',
          step.said.join(' '),
          ...(step.layers
            ? ['', ...step.layers.map(({ name, does }) => `- ${name}: ${does}`)]
            : []),
        ].join('\n'),
      ),
    '## In the docs',
    anatomySources.map((entry) => `- ${link(entry.text, entry.href)}`),
  );
}

/** What outside bodies say about how a product is built: each check, its value and who says so. */
function trustChecked(slug: ProductSlug) {
  const assurance = slug === 'floe' ? floeCommunity.assurance : community.assurance;
  const { name } = products[slug];
  const now = verifiedFrom(assurance, slug);
  return [
    '## Verified',
    `These are the outside checks on how ${name} is built and released: what each one is, where ${name} stands, and who vouches for it. ${standing(assurance, slug)}`,
    ...meaningsFor(slug).map((entry) => {
      const value = now.find((item) => item.id === entry.id)?.value;
      return [
        `### ${entry.term}${value ? `: ${value}` : ''}`,
        '',
        entry.meaning,
        '',
        `Who says so: ${entry.checkedBy} ${link(new URL(entry.href).hostname.replace(/^www\./, ''), entry.href)}`,
      ].join('\n');
    }),
    `How to check a release yourself: ${link('Verifying releases', `${docsRoute}/${slug}/verifying-releases`)}.`,
  ];
}

// The trust center is a page for each app and one for this website. Every one says where the
// others are, and the page of an app that goes through thaw.run ends with those services.
function trustPage(product: TrustProduct) {
  const header = {
    thaw: sitePages.trust,
    punkto: sitePages.punktoTrust,
    floe: sitePages.floeTrust,
    website: sitePages.websiteTrust,
  }[product];
  const others = trustPages.filter((entry) => entry.product !== product);
  return page(
    header.title.replace(/\.$/, ''),
    `${header.shared} The trust center’s other pages: ${others.map((entry) => link(entry.name, entry.href)).join(', ')}.`,
    ...trustBody(product),
  );
}

function trustBody(product: TrustProduct): (string | string[])[] {
  if (product === 'website') {
    return [
      '## What the site collects',
      privacyFacts.map((fact) => `- **${fact.name}.** ${fact.said}`),
      '## Who else is involved',
      privacyOthers.map((other) => `- **${other.name}.** ${other.said}`),
      `The site’s code is public: ${link('thaw-app/website', 'https://github.com/thaw-app/website')}.`,
    ];
  }
  const through = servicesOf(product);
  return [
    ...(product === 'punkto'
      ? ['## What it can reach', punktoTrust.join('\n\n')]
      : [...trustChecked(product), ...trustParts(product)]),
    ...(through
      ? [
          '## Services',
          'The services behind the apps, which run on Vercel. Each one’s code is in `thaw-app/backend`.',
          trustServices.map(
            (service) =>
              `- **${service.address}.** ${service.does} ${link('Its code', service.code)}`,
          ),
        ]
      : []),
    ...(through?.platform
      ? [
          `### ${platformTrust.name} (${platformTrust.when.toLowerCase()})`,
          [...platformTrust.lines, platformTrust.status].join('\n\n'),
          link('Its code', platformTrust.code),
        ]
      : []),
  ];
}

function builtWith() {
  const tools = (list: typeof made) =>
    list.map(
      (tool) =>
        `- ${link(tool.name, tool.href)}: ${tool.use}${tool.users ? ` (${tool.users.join(', ')})` : ''}`,
    );
  return page(
    'Built with',
    'What Thaw and Floe are built with: the languages and tools behind the two apps and this site, the services the project runs on, the licences everything is under, and the people and projects it owes.',
    '## Made with',
    tools(made),
    '## Runs on',
    tools(runsOn),
    '## Licences',
    ours.map((item) => `- ${link(item.name, item.href)}: ${item.license}. ${item.detail}`),
    '## Thanks',
    thanks.map((item) => `- ${link(item.to, item.href)}: ${item.forWhat}`),
    ...packages.flatMap(({ title, list }) => [
      `## ${title}`,
      list.map((item) => `- ${link(item.name, item.url)}: ${item.license ?? 'see its repository'}`),
    ]),
  );
}

const pages: Record<string, () => string | Promise<string>> = {
  '/': home,
  '/floe': floe,
  '/faq': faq,
  '/docs': docsHome,
  '/roadmap': () =>
    roadmap(
      'roadmap.mdx',
      'Thaw roadmap',
      'What the Thaw team is working on now, what comes next, what macOS is holding back, and what has shipped.',
    ),
  '/roadmap/thawui': () =>
    roadmap('thawui-roadmap.mdx', 'ThawUI roadmap', sitePages.thawuiRoadmap.shared),
  '/floe/roadmap': () => roadmap('floe-roadmap.mdx', 'Floe roadmap', sitePages.floeRoadmap.shared),
  '/community': communityPage,
  '/floe/community': floeCommunityPage,
  '/features': featuresPage,
  '/floe/features': floeFeaturesPage,
  '/for/calls': callsPage,
  ...Object.fromEntries(Object.values(forPages).map((each) => [each.href, () => forPage(each)])),
  '/trust': () => trustPage('thaw'),
  '/trust/punkto': () => trustPage('punkto'),
  '/trust/website': () => trustPage('website'),
  '/floe/trust': () => trustPage('floe'),
  '/anatomy': anatomyPage,
  '/built-with': builtWith,
  [changelogUrl('thaw')]: () => changelog('thaw'),
  [changelogUrl('floe')]: () => changelog('floe'),
};

/** The site's own pages in Markdown, one after the other, for llms-full.txt. */
export async function allSiteMarkdown() {
  const texts = await Promise.all(Object.values(pages).map((made) => made()));
  return texts.join('\n\n');
}

/**
 * About how many tokens a Markdown text is, for the x-markdown-tokens header: about four
 * characters a token, which is close enough for a tool deciding whether to read it.
 */
export const roughTokens = (text: string) => String(Math.ceil(text.length / 4));

/** Every site address that has a Markdown version, release notes included. */
export function siteMarkdownPaths() {
  const releases = source
    .getPages()
    .filter((entry) => entry.url.startsWith(`${changelogUrl('thaw')}/`) && entry.data.release)
    .map((entry) => entry.url);
  return [...Object.keys(pages), ...releases];
}

/** A site page as Markdown, or nothing for an address that has none. */
export async function siteMarkdown(path: string) {
  const made = pages[path];
  if (made) return made();
  const release = source.getPages().find((entry) => entry.url === path && entry.data.release);
  return release ? docsLlms.page(release) : undefined;
}

/** What an address with no page says, for an AI tool that asked for Markdown. */
export function missingMarkdown(path: string) {
  return page('Not found', `There is no page at ${path} on this site.`, [
    `- ${link('Every page on the site, for AI tools', '/llms.txt')}`,
    `- ${link('Thaw documentation', `${docsRoute}/thaw`)}`,
    `- ${link('Floe documentation', `${docsRoute}/floe`)}`,
    `- ${link('Sitemap', '/sitemap.xml')}`,
  ]);
}
