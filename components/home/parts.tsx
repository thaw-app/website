import type { ReactNode } from 'react';

/** A name at the left and what it holds beside it. */
export function HomeRow({
  as: Heading = 'h2',
  title,
  panel = false,
  children,
}: {
  as?: 'h2' | 'h3';
  title: string;
  /** On a ground of its own. */
  panel?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] ${panel ? 'home-panel' : ''}`}
    >
      <Heading className="home-title font-display">{title}</Heading>
      {children}
    </div>
  );
}

/** How to get a product. */
export function HomeInstall({ children }: { children: ReactNode }) {
  return (
    <section className="home-section home-install" aria-labelledby="install">
      <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <h2 id="install" className="home-heading font-display" data-reveal="lines">
          Install
        </h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
