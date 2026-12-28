import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createMDX } from 'fumadocs-mdx/next';
import { licensedFonts } from './scripts/licensed-fonts.mjs';

const withMDX = createMDX();

const dev = process.env.NODE_ENV === 'development';

// What a page of this site may load, and from where. The site is its own only source:
// its scripts, styles and fonts are served from it, and it calls nothing but itself.
//
// Scripts and styles written into the page are allowed ('unsafe-inline'), because the
// pages are built once and served as files: the stricter way, a fresh nonce on every
// script, needs every page rendered on every request (see the Next.js guide on content
// security policy). What this still refuses is any script, style, frame or connection from
// somewhere else, which is what an injected tag would need.
//
// Pictures may come from any https address: the docs embed them from GitHub and other hosts.
const contentSecurityPolicy = [
  "default-src 'self'",
  // React's debugging in development needs eval; a built site does not.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  // Development also talks to the dev server over a socket, to reload what changed.
  `connect-src 'self'${dev ? ' ws: wss:' : ''}`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Only where the site is served over https, which is on Vercel. Run on this machine it
  // is http://localhost, and Safari would send every script to an https that is not there.
  ...(process.env.VERCEL ? ['upgrade-insecure-requests'] : []),
].join('; ');

// Sent with every response. Strict-Transport-Security is not here because Vercel adds
// it to everything it serves.
const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  // A file is what its type says it is, and is not guessed at.
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // The site is not to be shown inside another page (older browsers; frame-ancestors is the same for newer ones).
  { key: 'X-Frame-Options', value: 'DENY' },
  // Another site is told which site a visitor came from, and not which page.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // A window this site opens, or is opened from, shares nothing with it.
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // None of these is used, so none can be asked for, by the site or by anything in it.
  {
    key: 'Permissions-Policy',
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), serial=(), hid=(), midi=(), accelerometer=(), gyroscope=(), magnetometer=(), display-capture=(), browsing-topics=()',
  },
];

// The demo's cut-outs keep their names from one capture of the app to the next, while where
// each is drawn changes with the capture. A browser that kept yesterday's cut-outs drew them
// in today's places, so their addresses carry a mark of what the folder holds.
const demoCuts = 'public/desktop/thaw/img';
function demoCutsMark() {
  const hash = createHash('sha256');
  for (const name of readdirSync(demoCuts).sort()) {
    hash.update(name).update(readFileSync(`${demoCuts}/${name}`));
  }
  return hash.digest('hex').slice(0, 8);
}

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // Whether this build has the licensed font: app/layout.tsx.
  env: {
    INNOVATOR: licensedFonts.every((file) => existsSync(`public/fonts/${file}`)) ? 'yes' : '',
    // Which cut-outs the demo draws: components/desktop/thaw-pane.tsx.
    DEMO_CUTS: demoCutsMark(),
  },
  images: {
    // Contributors' pictures, made the size they are drawn at and kept for a week. Only a
    // GitHub avatar (/u/<id>) is let in: each picture the optimizer makes is billed, so it
    // is not open to anything else on GitHub.
    remotePatterns: [
      { protocol: 'https', hostname: 'avatars.githubusercontent.com', pathname: '/u/**' },
    ],
    minimumCacheTTL: 604800,
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // These keep their names when they change, so a browser keeps them a day, not forever.
      // So do the app icons browsers ask for by name (rewritten below), which were asked for
      // again on every visit.
      ...[
        '/fonts/:path*',
        '/icons/:path*',
        '/papel-picado/:path*',
        '/desktop/:path*',
        '/favicon.ico',
        '/apple-touch-icon.png',
        '/apple-touch-icon-precomposed.png',
        '/icon.png',
        '/apple-icon.png',
      ].map((source) => ({
        source,
        headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }],
      })),
      // A docs page is HTML or Markdown at one address, chosen by what the request accepts
      // (proxy.ts), so a cache keeps the two apart.
      { source: '/docs/:path*', headers: [{ key: 'Vary', value: 'Accept' }] },
      // So is each of the site's own pages that has a Markdown form (lib/site-markdown.ts).
      ...[
        '/',
        '/floe',
        '/floe/features',
        '/floe/roadmap',
        '/floe/community',
        '/features',
        '/faq',
        '/roadmap',
        '/roadmap/thawui',
        '/community',
        '/for/calls',
        '/for/notch',
        '/for/keyboard',
        '/for/profiles',
        '/trust',
        '/trust/punkto',
        '/trust/website',
        '/floe/trust',
        '/anatomy',
        '/built-with',
        '/changelog/:path*',
      ].map((source) => ({ source, headers: [{ key: 'Vary', value: 'Accept' }] })),
      // The home page names what an AI tool can read about the site (RFC 8288): the list of
      // its pages, its Markdown form, the docs, the search API's description and catalog, and the
      // skills for driving Thaw.
      {
        source: '/',
        headers: [
          {
            key: 'Link',
            value: [
              '</llms.txt>; rel="describedby"; type="text/plain"',
              '</index.md>; rel="alternate"; type="text/markdown"',
              '</docs/thaw>; rel="service-doc"',
              '</openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
              '</.well-known/api-catalog>; rel="api-catalog"',
              '</.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"',
            ].join(', '),
          },
        ],
      },
    ];
  },
  // Browsers and link previews ask for these by name, without reading the page's icon tags.
  async rewrites() {
    return {
      // thawsucks.app is Punkto's joke page at its root. Before the files, since / is the home
      // page; everything else on that domain (icons, pictures, scripts) is served as it is here.
      beforeFiles: [
        {
          source: '/',
          has: [{ type: 'host', value: '(www\\.)?thawsucks\\.app' }],
          destination: '/thawsucks',
        },
      ],
      afterFiles: [
        { source: '/favicon.ico', destination: '/icon.png' },
        { source: '/apple-touch-icon.png', destination: '/apple-icon.png' },
        { source: '/apple-touch-icon-precomposed.png', destination: '/apple-icon.png' },
      ],
    };
  },
  async redirects() {
    return [
      // What Verified means, for each product, and the site's privacy page were pages of their
      // own. They are parts of the trust center now, and so are their Markdown forms.
      { source: '/verified', destination: '/trust#verified', permanent: true },
      { source: '/floe/verified', destination: '/floe/trust#verified', permanent: true },
      { source: '/privacy', destination: '/trust/website', permanent: true },
      // Punkto's changelog was a page in Punkto's own frame before it joined the site's.
      { source: '/punkto/changelog', destination: '/changelog/punkto', permanent: true },
      { source: '/verified.md', destination: '/trust.md', permanent: true },
      { source: '/floe/verified.md', destination: '/floe/trust.md', permanent: true },
      { source: '/privacy.md', destination: '/trust/website.md', permanent: true },
      // The roadmap was a docs page first; links to it there still arrive.
      { source: '/docs/thaw/roadmap', destination: '/roadmap', permanent: true },
      // Each README had a docs page, though its product's own page was the one to read.
      { source: '/docs/thaw/readme', destination: '/', permanent: true },
      { source: '/docs/floe/readme', destination: '/floe', permanent: true },
      // A release was filed under its version first (/changelog/3.0.0/3.0.0-beta.2), in the
      // docs and then here. Its address is now its tag alone.
      {
        source: '/docs/thaw/changelog/:group/:tag',
        destination: '/changelog/:tag',
        permanent: true,
      },
      {
        source: '/docs/floe/changelog/:group/:tag',
        destination: '/changelog/floe/:tag',
        permanent: true,
      },
      {
        source: '/changelog/floe/:group/:tag',
        destination: '/changelog/floe/:tag',
        permanent: true,
      },
      {
        source: '/changelog/:group((?!floe)[^/]+)/:tag',
        destination: '/changelog/:tag',
        permanent: true,
      },
      // So was the changelog, under each product's docs.
      { source: '/docs/thaw/changelog/:path*', destination: '/changelog/:path*', permanent: true },
      {
        source: '/docs/floe/changelog/:path*',
        destination: '/changelog/floe/:path*',
        permanent: true,
      },
    ];
  },
};

export default withMDX(config);
