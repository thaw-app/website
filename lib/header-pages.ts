import { changelogRoute, changelogUrl, docsRoute } from './shared';

// Where each product's header goes: its own pages, its trust center, then the
// other products, which the header sets apart at its far end (app/global.css). Docs is the front
// page of both products' docs (app/(home)/docs). Thaw's roadmap and the anatomy page are reached
// from the home page and the footer.
export const pagesOf = {
  thaw: [
    { text: 'Features', url: '/features' },
    { text: 'Docs', url: docsRoute, active: 'nested-url' as const },
    { text: 'Changelog', url: changelogRoute, active: 'nested-url' as const },
    { text: 'Community', url: '/community' },
    { text: 'Trust', url: '/trust', active: 'nested-url' as const },
    { text: 'Floe', url: '/floe' },
    { text: 'Punkto', url: '/punkto' },
  ],
  floe: [
    { text: 'Features', url: '/floe/features' },
    { text: 'Docs', url: docsRoute, active: 'nested-url' as const },
    { text: 'Changelog', url: changelogUrl('floe'), active: 'nested-url' as const },
    { text: 'Roadmap', url: '/floe/roadmap' },
    { text: 'Community', url: '/floe/community' },
    { text: 'Trust', url: '/floe/trust' },
    { text: 'Thaw', url: '/' },
    { text: 'Punkto', url: '/punkto' },
  ],
  // Punkto's own pages are its front page and two of the site's.
  punkto: [
    { text: 'Changelog', url: changelogUrl('punkto') },
    { text: 'Trust', url: '/trust/punkto' },
    { text: 'Thaw', url: '/' },
    { text: 'Floe', url: '/floe' },
  ],
};

/** A product with a header of its own. */
export type HeaderProduct = keyof typeof pagesOf;

// Punkto's pages: its front page, and its changelog and trust page among the site's. They are
// under its header and foot (components/punkto-frame.tsx) and are dark in both themes.
export const punktoPaths: ReadonlySet<string> = new Set([
  '/punkto',
  '/changelog/punkto',
  '/trust/punkto',
]);
