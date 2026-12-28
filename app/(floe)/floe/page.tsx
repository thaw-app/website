import type { Metadata } from 'next';
import localFont from 'next/font/local';
import iceFloes from '@/assets/ice-floes.jpg';
import { FloeAbsent, FloeAssurance, FloeInstall, FloePeople } from '@/components/floe-parts';
import { FloeDesk } from '@/components/home/floe-features';
import { HomeHero } from '@/components/home/hero';
import { HomeInstall } from '@/components/home/parts';
import '@/components/home/home.css';
// After home.css, as on Thaw's page: what it says of the cover is said over the page's own rules.
import '@/components/home/cover.css';
import { JsonLd } from '@/components/json-ld';
import { TryIt } from '@/components/try-it';
import { floeDownload, floeInstallCommand } from '@/lib/floe-features';
import { latestStable, pageAlternates } from '@/lib/releases';
import { products, repoUrl, siteUrl } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';

// Climate Crisis, as on Thaw's page, with the letters of this name (pyftsubset --text=Floe).
const letters = localFont({
  src: '../../../assets/fonts/ClimateCrisis-Floe.woff2',
  display: 'block',
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  // One address for the page, whichever domain it was reached on.
  alternates: pageAlternates('/floe', '/floe.md'),
  openGraph: { images: '/og/site/floe/image.png' },
  // Its own name first, as Thaw's page has its own: Floe is a product and not a page of Thaw's.
  title: { absolute: `${products.floe.name}: the open source launcher for macOS` },
  description:
    'Floe is the open source launcher for macOS: one hotkey opens a search over your apps, commands and settings, and it runs Raycast extensions unmodified.',
};

/**
 * What Floe is, in the form search engines read (schema.org), as the home page says it of
 * Thaw. Only what is true and on the page.
 */
function structuredData() {
  const stable = latestStable('floe');
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: products.floe.name,
    description: products.floe.description,
    url: `${siteUrl}/floe`,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'macOS',
    ...(stable && { softwareVersion: stable.tag, datePublished: stable.date }),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    isAccessibleForFree: true,
    downloadUrl: `${repoUrl('floe')}/releases`,
    codeRepository: repoUrl('floe'),
  };
}

export default function FloePage() {
  return (
    <main id="content" data-tone="floe" className="home home-with-desk dark flex flex-1 flex-col">
      <JsonLd data={structuredData()} />
      {/* The cover turns into a desktop as the page is scrolled, as Thaw's does, and Floe
          searches in it. Under it is the rest of the app, small. */}
      <FloeDesk>
        <HomeHero
          product="floe"
          picture={iceFloes}
          letters={letters.className}
          title={sitePages.floe.title}
          lead="One hotkey, one search: your apps, commands, quicklinks and System Settings, and Raycast extensions, unmodified."
          terms="Free under AGPL-3.0, with no analytics and no account. Floe is early, and made by the people who make Thaw."
          download={floeDownload}
          commands={[floeInstallCommand]}
        />
      </FloeDesk>

      {/* Six scenes on the page's own ground under the cover, until the cover became a desktop
          (December 2026). FloeFeatures and FloeMore are still where they were.
      <FloeFeatures /> */}

      {/* The features as six short texts in three columns, until December 2026.
      <section className="home-section" aria-labelledby="features">
        <h2 id="features" className="home-heading font-display" data-reveal="lines">
          Features
        </h2>
        <ul className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {floeFeatures.map(({ title, detail }) => (
            <li key={title} className="flex flex-col gap-2">
              <h3 className="home-title font-display">{title}</h3>
              <p className="home-text">{detail}</p>
            </li>
          ))}
        </ul>
      </section> */}

      <TryIt
        product="floe"
        things={[
          'Type “settings” and press Return',
          'Search the web with a quicklink',
          'Press Control-Option-Space to close and reopen it',
        ]}
        phone="This is Floe, rebuilt in the browser. It is too small to use on a phone: open this page on a Mac to type into it."
      />

      {/* Everything else by name, what Floe works with and who answers Ask AI were three rows
          here. They are under the features now, the names shut until asked for.
      <section className="home-section">
        <FloeMore />
      </section> */}

      {/* What can be checked about Floe comes before how to install it, as on Thaw's page. It
          was after it until December 2026.
      <HomeInstall>
        <FloeInstall />
      </HomeInstall> */}

      {/* Where Thaw's page has its counts. Floe is new and has none to set large: what it says
          of itself is the title of its community page, over the people who make it, what it
          does without and what can be checked, in the order Thaw's page credits its own. It
          has no row of backers: the page never had one. */}
      <section className="home-section home-said">
        <div className="flex flex-col gap-6">
          <h2 id="trust" className="home-heading home-statement font-display" data-reveal="lines">
            {sitePages.floeCommunity.title}
          </h2>
        </div>
        <FloePeople />
        <FloeAbsent />
        <div className="home-verified">
          <FloeAssurance />
        </div>
      </section>

      <HomeInstall>
        <FloeInstall />
      </HomeInstall>
    </main>
  );
}
