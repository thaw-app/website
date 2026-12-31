import { IntentLink as Link } from '@/components/intent-link';
import { thawFeatureCount } from '@/lib/thaw-all-features';
import { thawAbsent } from './absent';
import { ManifestoBar } from './manifesto-bar';
import './manifesto.css';

/**
 * What Thaw costs and asks for, said as a poster: the site's orange from edge to edge, black
 * type and nothing drawn but a menu bar that Thaw tidies. The last lines name no app: one
 * that is built on Thaw's work for macOS 27 says so in its own README.
 */
export function HomeManifesto() {
  return (
    <section className="home-manifesto" aria-labelledby="manifesto">
      <ManifestoBar startsWith="manifesto" />
      <h2 id="manifesto" className="manifesto-statement font-display" data-reveal="lines">
        <span>You bought the Mac.</span>
        <span>Why rent the menu bar?</span>
      </h2>
      <div className="manifesto-price">
        <p className="font-display">
          <Link href="/features" className="tap">
            {thawFeatureCount} features.
          </Link>{' '}
          $0.
        </p>
        <p>Introducing Thaw Pro. It’s just Thaw.</p>
        <p>
          <Link href="/trust" className="tap">
            {thawAbsent.map((fact) => `${fact}.`).join(' ')}
          </Link>
        </p>
      </div>
      <p>
        <span>Other menu bar managers are built on this work.</span>
        <span className="manifesto-aside">Some of them say so.</span>
      </p>
    </section>
  );
}
