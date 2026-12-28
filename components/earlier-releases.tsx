import type { ReactNode } from 'react';

/**
 * The changelog's earlier releases, a line each, under the name every section of the site has.
 * It had a table of the same rows as a second view, which showed nothing the list does not.
 */
export function EarlierReleases({ children }: { children: ReactNode }) {
  return (
    <section className="part">
      <h2 id="earlier-releases" className="section-label mb-3">
        Earlier releases
      </h2>
      {children}
    </section>
  );
}
