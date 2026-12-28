import './global.css';
import type { Metadata, Viewport } from 'next';
import { Fragment_Mono, Schibsted_Grotesk } from 'next/font/google';
import { Providers } from '@/components/providers';
import { pointerScript } from '@/lib/pointer-before';
import { pageAlternates } from '@/lib/releases';
import { seasonScript } from '@/lib/season';
import { siteDescription, siteName, siteUrl } from '@/lib/shared';

// All three are open fonts, fetched at build time and served from the site itself.
const text = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-text' });
// Fragment Mono is drawn in one weight only. It is not fetched ahead of the page: on a slow
// line a preloaded font shares the connection with the stylesheet the first paint waits for,
// and no page opens on code.
const code = Fragment_Mono({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-code',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${siteName}` },
  description: siteDescription,
  // Pages that do not name a picture of their own are shared with the site's.
  openGraph: { type: 'website', images: '/og/site/home/image.png' },
  // Each product's releases, for a feed reader to find from any page.
  alternates: { types: pageAlternates('/').types },
};

// The colour a browser gives its own bars round the page: the page's ground in each theme.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      // In-page links glide (global.css); a move to another page still opens at its top.
      data-scroll-behavior="smooth"
      className={`${text.variable} ${code.variable} ${process.env.INNOVATOR ? 'innovator' : ''}`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: fixed lines of ours, which have to run before the first paint and before the page's own script */}
        <script dangerouslySetInnerHTML={{ __html: seasonScript + pointerScript }} />
      </head>
      <body className="flex flex-col min-h-dvh">
        {/* The first stop for the keyboard: past the banner and the header to the page. */}
        <a href="#content" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
