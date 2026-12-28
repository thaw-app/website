import { docsRoute, type ProductSlug, repoUrl } from '@/lib/shared';
import trust from '@/lib/trust.json';
import type { TrustProduct } from '@/lib/trust-pages';

// What the trust pages show, read from each product's docs when the site is built
// (scripts/sync/trust.mjs). The docs are the full text; these are the parts the page shortens.

export type TrustRow = { term: string; details: { label: string; value: string }[] };
export type TrustPart = {
  page: string;
  anchor: string;
  rows?: TrustRow[];
  items?: string[];
  paragraphs?: string[];
  /** The last copy, kept when the docs could not be read: its anchor may be gone. */
  stale?: boolean;
};
type TrustParts = Partial<Record<'permissions' | 'grant' | 'network' | 'risks', TrustPart>>;

export const trustFor = (product: ProductSlug): TrustParts => trust[product];

/** The services on thaw.run, from thaw-app/backend's README. */
export const trustServices: { address: string; does: string; code: string }[] = trust.services;

/**
 * Which apps go through thaw.run, and which of them will sign in through the platform. Thaw
 * goes through neither: its update checks go to GitHub (its network docs), so its page has
 * no services to show.
 */
const throughServices: Partial<Record<TrustProduct, { platform: boolean }>> = {
  punkto: { platform: false },
  floe: { platform: true },
};

export const servicesOf = (product: TrustProduct) => throughServices[product];

/** Where a part is in full: its section of the docs page, or the page alone for a stale copy. */
export const partHref = (product: ProductSlug, part: TrustPart) =>
  `${docsRoute}/${product}/${part.page}${part.stale ? '' : `#${part.anchor}`}`;

/** A detail's label before its value: "Goes to: …", but "Do you need it? Yes". */
export const labelled = (label: string) => (/[?:]$/.test(label) ? label : `${label}:`);

// Punkto has no docs of its own yet, so these lines are written here, from its code in
// Thaw's repo (packages/Punkto): PunktoAccessibility.swift for the grant, its Privacy page
// for what it reads, PunktoOverrideIndicator.swift and PunktoModel+OverrideIndicator.swift
// for the one setting it changes and the file it asks for, and SUFeedURL in its Info.plist
// for where it checks for updates. Punkto's panel and its Privacy section open this page,
// so it has to stay true to each release.
export const punktoTrust = [
  'Punkto is Thaw at its smallest, and needs the same access to move menu bar items. From macOS 27.3 that is **System & App Protection Override**, where you add Punkto yourself with **+**. A grant limited to chosen apps is not enough, because Punkto reads every app’s items.',
  'It also reads the menu bar layout table and, with Native hiding, Control Center’s app list. What it reads stays on your Mac.',
  'It changes one macOS setting, and only if you turn on **Hide the Protection Override Indicator**: each app’s switch for that Live Activity, in `com.apple.universalaccess.plist`. That needs the file, which you pick, or Full Disk Access. Turning it off puts your own choices back.',
  'It goes online only to check for updates, at `updates.thaw.run`.',
];

/** Where to check what the page says, for each product. */
export function trustChecks(product: ProductSlug) {
  const docs = `${docsRoute}/${product}`;
  return [
    { text: 'Verifying releases', href: `${docs}/verifying-releases` },
    { text: 'Security assurance case', href: `${docs}/assurance-case` },
    { text: 'Security policy', href: `${docs}/security` },
    { text: 'The code on GitHub', href: repoUrl(product) },
  ];
}

// The Thaw platform, the API in thaw-app/backend that Floe's sign-ins will go through, on Vercel. It is
// written here from its code (src/oauth on the development branch) until it is deployed and
// has a row in the backend README, which the Services list is read from.
export const platformTrust = {
  name: 'Thaw platform',
  when: 'Live in a future release',
  status: 'Floe’s releases still sign in through raycast.com.',
  lines: [
    'Floe’s sign-ins to GitHub, Linear and Notion will go through it. It sends your browser to that service’s sign-in page, then sends the answer back to Floe.',
    'It swaps the answer for a token, and later renews the token, with Floe’s client secret. The secret stays on the server, and the token goes to Floe.',
    'It has no database and keeps no tokens. When a swap fails, it logs the service’s error and the status, never a token. It runs on Vercel.',
  ],
  code: 'https://github.com/thaw-app/backend/tree/development/src/oauth',
};
