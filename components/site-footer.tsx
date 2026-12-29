import { Figtree } from 'next/font/google';
import { droplet, release } from '@/app/(punkto)/build';
import community from '@/lib/community.json';
import floeCommunity from '@/lib/floe-community.json';
import { forLinks } from '@/lib/for-pages';
import { feedUrl } from '@/lib/releases';
import { changelogUrl, docsRoute, links, type ProductSlug, products, repoUrl } from '@/lib/shared';
import { AsciiField } from './ascii-field';
import { AsciiName } from './ascii-name';
import { FloeMark } from './floe-mark';
import { HalftoneField } from './halftone-field';
import { IntentLink } from './intent-link';
import { PapelBanner } from './papel-banner';
import { PapelPicado } from './papel-picado';
import { Snowfall } from './snowfall';
import { ThawMark } from './thaw-mark';
import './site-footer.css';

// The name at the end of Thaw's and Floe's pages is in Figtree, the face of Punkto's, in its
// regular weight (punkto-frame.tsx gives Punkto its own, SemiBold). It is at the foot of a
// page, so it is not fetched ahead of it.
const marks = { thaw: ThawMark, floe: FloeMark };

const nameLetters = Figtree({
  subsets: ['latin'],
  weight: '400',
  display: 'block',
  preload: false,
  adjustFontFallback: false,
});

// Punkto has a foot too, though it is not among the products with docs: it is built from
// Thaw's repo, so it has no repo to star and no numbers of its own.
type FootProduct = ProductSlug | 'punkto';

interface Foot {
  name: string;
  about: string;
  /** Its own repo, for the line that asks for a star. */
  repo?: string;
  licenseUrl: string;
  numbers: { value?: number; label: string; unit: string }[];
  license: string;
  columns: { title: string; links: { text: string; href: string }[] }[];
  policies: { text: string; href: string }[];
}

// A file (/llms.txt, a feed) gets a plain link: a Link prefetches when it comes into view,
// and for a file that runs its function on every footer seen.
const isFile = /\.[a-z]+$/i;

function FootLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  if (href.startsWith('/') && isFile.test(href)) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  // Prefetched on hover only: the footer is on every page, and prefetching its twenty
  // pages on sight was most of a visit's weight.
  return (
    <IntentLink href={href} className={className}>
      {children}
    </IntentLink>
  );
}

// Read by the sync when the site is built; one that could not be read is left out.
const numbers = (read: {
  stars?: number;
  downloads?: number;
  homebrewYear?: number;
  issuesFixed?: number;
}) =>
  [
    { value: read.stars, label: 'Stars', unit: 'on GitHub' },
    { value: read.downloads, label: 'Downloads', unit: 'updates included' },
    { value: read.homebrewYear, label: 'Homebrew', unit: 'installs in a year' },
    { value: read.issuesFixed, label: 'Issues fixed', unit: 'on GitHub' },
  ].filter(({ value }) => typeof value === 'number');

const grouped = new Intl.NumberFormat('en');

/** A number whose digits roll up to it as it comes into view. */
function Rolling({ value }: { value: number }) {
  const text = grouped.format(value);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="foot-roll">
        {[...text].map((mark, at) => {
          const place = text.length - at;
          return mark === ',' ? (
            <span key={place}>,</span>
          ) : (
            <span
              key={place}
              className="foot-digit"
              style={{ '--digit': mark } as React.CSSProperties}
            />
          );
        })}
      </span>
    </>
  );
}

const thawDocs = `${docsRoute}/thaw`;
const floeDocs = `${docsRoute}/floe`;

// The whole site at a glance, in columns, as a map of it: the product, its docs and the people.
// Thaw has a column more than Floe, as it has more pages.
const licenseUrl = (product: ProductSlug) =>
  `${repoUrl(product)}/blob/${products[product].branch}/LICENSE`;

const feet: Record<FootProduct, Foot> = {
  thaw: {
    name: products.thaw.name,
    repo: repoUrl('thaw'),
    licenseUrl: licenseUrl('thaw'),
    about:
      'The open source menu bar manager for macOS. It is free, it doesn’t track you, and you don’t need an account.',
    numbers: numbers(community),
    license: 'GPL-3.0',
    columns: [
      {
        title: 'Thaw',
        links: [
          { text: 'Install', href: '/#install' },
          // { text: 'Try it in your browser', href: '/#try' },
          { text: 'Features', href: '/features' },
          { text: 'The anatomy of the menu bar', href: '/anatomy' },
          ...forLinks,
          { text: 'Questions', href: '/faq' },
          { text: 'Floe, the launcher', href: '/floe' },
        ],
      },
      {
        title: 'Project',
        links: [
          { text: 'Changelog', href: '/changelog' },
          { text: 'Release feed', href: feedUrl('thaw') },
          { text: 'Roadmap', href: '/roadmap' },
          { text: 'Built with', href: '/built-with' },
          { text: 'Icon generator', href: '/generate' },
        ],
      },
      {
        title: 'Docs',
        links: [
          { text: 'Thaw documentation', href: thawDocs },
          { text: 'Getting started', href: `${thawDocs}/getting-started` },
          { text: 'Frequent issues', href: `${thawDocs}/frequent-issues` },
          { text: 'URL schemes', href: `${thawDocs}/uri-schemes` },
          { text: 'Verifying releases', href: `${thawDocs}/verifying-releases` },
          { text: 'What Verified means', href: '/trust#verified' },
          { text: 'What Thaw can reach', href: '/trust' },
          { text: 'Architecture', href: `${thawDocs}/architecture` },
          { text: 'All docs', href: docsRoute },
        ],
      },
      {
        title: 'Community',
        links: [
          { text: 'Who builds Thaw', href: '/community' },
          { text: 'Contributing', href: `${thawDocs}/contribute` },
          { text: 'Discord', href: links.discord },
          { text: 'GitHub', href: repoUrl('thaw') },
          { text: 'Report a problem', href: `${repoUrl('thaw')}/issues` },
          { text: 'Translate on Crowdin', href: links.crowdin },
          { text: 'Sponsor', href: links.sponsors },
        ],
      },
    ],
    policies: [
      { text: 'Privacy', href: '/trust/website' },
      { text: 'Security', href: `${thawDocs}/security` },
      { text: 'Code of Conduct', href: `${thawDocs}/contribute/code-of-conduct` },
      { text: 'Governance', href: `${thawDocs}/governance` },
      // The site's pages listed for AI tools, which look for it from the home page.
      { text: 'For AI tools', href: '/llms.txt' },
    ],
  },
  floe: {
    name: products.floe.name,
    repo: repoUrl('floe'),
    licenseUrl: licenseUrl('floe'),
    about:
      'The open source launcher for macOS. It is free, it has no analytics, and you don’t need an account.',
    numbers: numbers(floeCommunity),
    license: 'AGPL-3.0',
    columns: [
      {
        title: 'Floe',
        links: [
          { text: 'Install', href: '/floe#install' },
          { text: 'Try it in your browser', href: '/floe#try' },
          { text: 'Features', href: '/floe/features' },
          { text: 'Changelog', href: changelogUrl('floe') },
          { text: 'Release feed', href: feedUrl('floe') },
          { text: 'Roadmap', href: '/floe/roadmap' },
          { text: 'Thaw, the menu bar manager', href: '/' },
        ],
      },
      {
        title: 'Docs',
        links: [
          { text: 'Floe documentation', href: floeDocs },
          { text: 'What Floe does not do yet', href: `${floeDocs}/limitations` },
          { text: 'Developing Floe', href: `${floeDocs}/development` },
          { text: 'Security policy', href: `${floeDocs}/security` },
          { text: 'Verifying releases', href: `${floeDocs}/verifying-releases` },
          { text: 'What Verified means', href: '/floe/trust#verified' },
          { text: 'What Floe can reach', href: '/floe/trust' },
          { text: 'All docs', href: docsRoute },
        ],
      },
      {
        title: 'Community',
        links: [
          { text: 'Who builds Floe', href: '/floe/community' },
          { text: 'Contributing', href: `${floeDocs}/contribute` },
          { text: 'Discord', href: links.discord },
          { text: 'GitHub', href: repoUrl('floe') },
          { text: 'Report a problem', href: `${repoUrl('floe')}/issues` },
        ],
      },
    ],
    policies: [
      { text: 'Privacy', href: '/trust/website' },
      { text: 'Security', href: `${floeDocs}/security` },
      { text: 'Code of Conduct', href: `${floeDocs}/contribute/code-of-conduct` },
      {
        text: 'Governance',
        href: `${repoUrl('floe')}/blob/${products.floe.branch}/.github/GOVERNANCE.md`,
      },
      { text: 'For AI tools', href: '/llms.txt' },
    ],
  },
  // Every page Punkto has, and where it leads outside the site. What a release brings (its
  // download, its source, where its bugs go) is left out until there is one.
  punkto: {
    name: 'Punkto',
    licenseUrl: licenseUrl('thaw'),
    about: 'Punkto is Thaw at its smallest.',
    numbers: [],
    license: products.thaw.license,
    columns: [
      {
        title: 'Punkto',
        links: [
          ...(release ? [{ text: 'Download', href: release.download }] : []),
          { text: 'Changelog', href: changelogUrl('punkto') },
          { text: 'Trust', href: '/trust/punkto' },
        ],
      },
      {
        title: 'Community',
        links: [
          ...(release
            ? [
                { text: 'Source code', href: release.source },
                { text: 'Report a problem', href: release.bugs },
              ]
            : []),
          { text: 'Discord', href: links.discord },
        ],
      },
      {
        title: 'Works with',
        links: [
          { text: 'Droppy', href: 'https://getdroppy.app' },
          { text: 'Punkto’s droplet', href: droplet },
        ],
      },
      {
        title: 'More apps',
        links: [
          { text: 'Thaw', href: '/' },
          { text: 'Floe', href: '/floe' },
        ],
      },
    ],
    policies: [{ text: 'Privacy', href: '/trust/website' }],
  },
};

/**
 * The foot of every page outside the docs: the product and its numbers, the map of the site, and
 * at the very bottom its name, solid, from one edge of the window to the other, over dots that
 * drift like smoke. Thaw's and Floe's is signed as a company signs its page: the product's
 * mark in one colour and its name beside it, quiet, in the regular weight of Punkto's face.
 * Over it there is papel picado in its season, and snow falls on it at Christmas. Punkto's is
 * the same foot with neither: its name alone, heavier and in lower case.
 */
export function SiteFooter({
  product = 'thaw',
  drawn,
}: {
  product?: FootProduct;
  /** The name and the icon in characters, as the foot was before: for the not-found page. */
  drawn?: boolean;
}) {
  const {
    name,
    about,
    repo,
    licenseUrl,
    license,
    columns,
    policies,
    numbers: counted,
  } = feet[product];
  const Mark = product === 'punkto' ? null : marks[product];
  return (
    <footer className="site-footer" data-product={product}>
      {drawn && product !== 'punkto' && <AsciiField />}
      {product !== 'punkto' && <PapelBanner />}
      <div className="flex flex-col justify-between gap-x-16 gap-y-14 px-(--page-inset,1.5rem) pt-20 lg:pt-28 xl:flex-row">
        <div className="flex flex-col items-start gap-5">
          <p className="font-display text-3xl font-semibold tracking-tight">{name}</p>
          <p className="max-w-[26rem] text-sm leading-relaxed text-fd-muted-foreground text-pretty">
            {about}
            {repo && (
              <>
                {' '}
                <a href={repo} className="tap whitespace-nowrap text-fd-foreground link">
                  Star {name} on GitHub
                </a>
              </>
            )}
          </p>
          {counted.length > 0 && (
            <ul aria-label={`${name} in numbers`} className="foot-numbers">
              {counted.map(
                ({ value, label, unit }) =>
                  value !== undefined && (
                    <li key={label}>
                      <span className="text-lg leading-snug font-medium tracking-tight">
                        <Rolling value={value} />
                      </span>
                      <span className="text-sm">{label}</span>
                      <span className="text-xs text-fd-muted-foreground">{unit}</span>
                    </li>
                  ),
              )}
            </ul>
          )}
        </div>

        <nav
          aria-label="Site map"
          className="grid grid-cols-2 gap-x-6 gap-y-10 md:auto-cols-auto md:grid-flow-col md:grid-cols-none md:gap-x-10 2xl:gap-x-14"
        >
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <h2 className="text-sm text-fd-muted-foreground">{column.title}</h2>
              <ul className="flex flex-col gap-2 text-[0.9375rem] leading-snug">
                {column.links.map((link) => (
                  <li key={link.text}>
                    <FootLink
                      href={link.href}
                      className="tap transition-colors hover:text-fd-muted-foreground"
                    >
                      {link.text}
                    </FootLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="foot-rules mt-16 flex text-center flex-wrap items-baseline justify-center gap-x-6 gap-y-2 border-t px-6 pt-6 text-sm text-fd-muted-foreground">
        <p>
          © {new Date().getFullYear()} {name}. Open source under the{' '}
          <a href={licenseUrl} className="tap whitespace-nowrap text-fd-foreground link">
            {license} licence
          </a>
          .
        </p>
        <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {policies.map((policy) => (
            <li key={policy.text}>
              <FootLink
                href={policy.href}
                className="tap transition-colors hover:text-fd-foreground"
              >
                {policy.text}
              </FootLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="foot-name" data-product={product}>
        {product === 'punkto' ? (
          <>
            <HalftoneField className="foot-halftone" />
            <p aria-hidden className="foot-solid" data-reveal="chars">
              punkto
            </p>
          </>
        ) : drawn ? (
          <AsciiName product={product} name={name} />
        ) : (
          <>
            <HalftoneField className="foot-halftone" />
            <div className="in-season">
              <PapelPicado product={product} />
            </div>
            <Snowfall>
              <p
                aria-hidden
                className={`foot-solid foot-signed ${nameLetters.className}`}
                data-reveal="rise"
              >
                {Mark && <Mark className="foot-mark" />}
                {name}
              </p>
            </Snowfall>
          </>
        )}
      </div>
    </footer>
  );
}
