import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  icons: { icon: '/icons/punkto-96.png', apple: '/icons/punkto-180.png' },
  // Not Thaw's and Floe's release feeds, which the rest of the site points readers to.
  alternates: {},
};

// The browser's own bars take the page's ground (global.css, data-tone="punkto"), not the site's.
// thawsucks.app follows the reader's theme; Punkto's front page has one of its own.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f7f4' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0f0e' },
  ],
};

// What Punkto's pages share. The frame is each page's own: its front page has the site's header
// and footer (punkto/layout.tsx), and thawsucks.app stands outside them.
export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
