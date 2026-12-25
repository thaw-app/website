import type { ReactNode } from 'react';

/**
 * The frame of every page that is neither the home page nor the docs, which
 * are laid out by hand: one column on the page (open-page.css).
 */
export function PageShell({
  children,
  tone,
}: {
  children: ReactNode;
  /** Whose accent the page is drawn in, where it is not Thaw's (global.css). */
  tone?: string;
}) {
  return (
    <main id="content" data-tone={tone} className="open-page dark flex-1 content-start">
      {children}
    </main>
  );
}
