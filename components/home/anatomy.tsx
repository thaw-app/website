import { AnatomyPicture } from '@/components/anatomy';
import { IntentLink as Link } from '@/components/intent-link';
import { sitePages } from '@/lib/site-pages';

/** What is behind the bar, as its own page draws it, and the way to that page. */
export function HomeAnatomy() {
  return (
    <section className="home-section home-anatomy" aria-labelledby="anatomy">
      <div className="home-anatomy-said">
        <h2 id="anatomy" className="home-title font-display text-balance">
          <Link href="/anatomy" className="tap link">
            {sitePages.anatomy.title.replace(/\.$/, '')}
          </Link>
        </h2>
        <p className="home-text text-fd-muted-foreground">{sitePages.anatomy.shared}</p>
      </div>
      <Link href="/anatomy" aria-hidden tabIndex={-1} className="home-anatomy-picture">
        <AnatomyPicture />
      </Link>
    </section>
  );
}
