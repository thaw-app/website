import { changelogRoute, changelogUrl, docsRoute } from './shared';

// Where each product's header goes: its docs, changelog, roadmap and community page, the trust
// page both share, then the other product, then Punkto.
export const pagesOf = {
  thaw: [
    { text: 'Docs', url: `${docsRoute}/thaw`, active: 'nested-url' as const },
    { text: 'Features', url: '/features' },
    { text: 'Anatomy', url: '/anatomy' },
    { text: 'Changelog', url: changelogRoute, active: 'nested-url' as const },
    { text: 'Roadmap', url: '/roadmap' },
    { text: 'Community', url: '/community' },
    { text: 'Trust', url: '/trust' },
    { text: 'Floe', url: '/floe' },
    { text: 'Punkto', url: '/punkto' },
  ],
  floe: [
    { text: 'Docs', url: `${docsRoute}/floe`, active: 'nested-url' as const },
    { text: 'Changelog', url: changelogUrl('floe'), active: 'nested-url' as const },
    { text: 'Roadmap', url: '/floe/roadmap' },
    { text: 'Community', url: '/floe/community' },
    { text: 'Trust', url: '/trust' },
    { text: 'Thaw', url: '/' },
    { text: 'Punkto', url: '/punkto' },
  ],
};
