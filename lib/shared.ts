import { createGetUrl } from 'fumadocs-core/source';
import floeIcon from '@/assets/floe-icon.png';
import thawIcon from '@/assets/thaw-icon.png';
import project from './project.json';

// Vercel names the production domain at build time; SITE_URL overrides it.
export const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');
export const siteName = 'Thaw';

/**
 * A page's title for the browser tab: "Permissions | Thaw", or the title alone where it
 * names Thaw already ("Thaw 2.2.0", "Developing Thaw"), so the tab does not say it twice.
 */
export function tabTitle(title: string) {
  return new RegExp(`\\b${siteName}\\b`).test(title) ? { absolute: title } : title;
}
export const siteDescription = 'Open source menu bar manager and launcher for macOS.';
export const docsRoute = '/docs';
export const changelogRoute = '/changelog';
const docsImageRoute = '/og/docs';
export const docsContentRoute = '/llms.mdx/docs';

// Each product's app repo, which is also where its docs are written: see
// scripts/sync-docs.mjs. The key is the product's folder under content/docs. What a product
// is called, where it lives and its colour are in lib/project.json, which the scripts read
// too; what only a page needs is added here.
export const products = {
  thaw: {
    ...project.products.thaw,
    icon: thawIcon,
    description: 'The open source menu bar manager for macOS.',
    license: 'GPL-3.0',
    branch: process.env.THAW_DOCS_REF || project.products.thaw.ref,
  },
  floe: {
    ...project.products.floe,
    icon: floeIcon,
    description: 'The open source launcher for macOS.',
    license: 'AGPL-3.0',
    branch: process.env.FLOE_DOCS_REF || project.products.floe.ref,
  },
} as const;

export type ProductSlug = keyof typeof products;

/**
 * The picture in the browser's tab on Floe's pages. Every other page has Thaw's, from
 * app/icon.png, which a page takes unless it names another.
 */
export const floeTabIcons = { icon: '/icons/floe-96.png', apple: '/icons/floe-180.png' };

export function productOf(slugs: string[]) {
  const slug = slugs[0];
  return slug && slug in products ? products[slug as ProductSlug] : undefined;
}

/**
 * Where a product's changelog is, and a page under it. The changelog is the site's own
 * page and not part of the docs: Thaw's is at its top, and Floe's hangs off it by name.
 * A release's address is its tag alone (/changelog/3.0.0-beta.2), whatever folder its
 * version keeps it in: the tag already says which version it belongs to.
 */
export function changelogUrl(product: string, rest: string[] = []) {
  return [changelogRoute, ...(product === 'thaw' ? [] : [product]), ...rest.slice(-1)].join('/');
}

const getContentUrl = createGetUrl(docsContentRoute);

export function getPageMarkdownUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'content.md'];

  return { segments, url: getContentUrl(segments, page.locale) };
}

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}

/** A product's repository on GitHub. */
export function repoUrl(product: keyof typeof products) {
  return `https://github.com/${products[product].repo}`;
}

/** Where the project lives outside this site. Each is written once, here or in project.json. */
export const links = {
  ...project.links,
  github: `https://github.com/${project.org}`,
  discord: `https://discord.gg/${project.discordInvite}`,
  /** Whether the site, the downloads and the updates work. It is hosted apart from this site. */
  status: 'https://status.getthaw.app',
  /** The project's entry with OpenSSF, which holds its Best Practices badge and Baseline level. */
};

/** A count as people say it: 11.8K, 365.4K. */
export const compact = new Intl.NumberFormat('en', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export { longDate, slug } from './format.mjs';
