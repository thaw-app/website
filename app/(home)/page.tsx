import { Download } from 'lucide-react';
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import iceberg from '@/assets/iceberg.jpg';
import { Assurance } from '@/components/assurance';
// import { FaqPrompt, faqData } from '@/components/faq';
import { MarkRow } from '@/components/feature-list';
// import { HomeAnatomy } from '@/components/home/anatomy';
import { HomeBackers } from '@/components/home/backers';
// import { HomeContents } from '@/components/home/contents';
import { DesktopCover } from '@/components/home/desktop-cover';
import { HomeFacts } from '@/components/home/facts';
import { FeatureScenes, type SceneFeatures } from '@/components/home/feature-scenes';
import { HomeHero } from '@/components/home/hero';
import { HomeManifesto } from '@/components/home/manifesto';
import { HomeInstall } from '@/components/home/parts';
import { HomePeople } from '@/components/home/people';
import { IntentLink as Link } from '@/components/intent-link';
import '@/components/home/home.css';
import '@/components/home/cover.css';
import { InstallTabs } from '@/components/install-tabs';
import { JsonLd } from '@/components/json-ld';
import { ProductHuntMark } from '@/components/product-hunt-mark';
import { TryIt } from '@/components/try-it';
import { installWays } from '@/lib/install';
import { latestStable, pageAlternates } from '@/lib/releases';
import { docsRoute, links, products, repoUrl, siteName, siteUrl } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { thawFeatures, thawWorksWith } from '@/lib/thaw-features';

// import { homeFaq, thawFaq } from '@/lib/thaw-faq';

// Climate Crisis, by Helsingin Sanomat: its letters melt along one axis, YEAR. Cut down to the
// four letters of the name (pyftsubset --text=Thaw), so it is 2 KB and can set nothing else.
const letters = localFont({
  src: '../../assets/fonts/ClimateCrisis-Thaw.woff2',
  display: 'block',
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  // What Thaw is, beside its name, in the tab and in a search result.
  title: { absolute: `${products.thaw.name}: the open source menu bar manager for macOS` },
  // One address for the page, whichever domain it was reached on.
  alternates: pageAlternates('/', '/index.md'),
};

/**
 * What Thaw is, in the form search engines read (schema.org), so a result can show it as
 * an app: its name, that it is for macOS and free, its licence and where to get it. Only
 * what is true and on the page: no rating is given, because there is none to give.
 */
function structuredData() {
  const stable = latestStable('thaw');
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: products.thaw.name,
    description: products.thaw.description,
    url: siteUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'macOS',
    ...(stable && { softwareVersion: stable.tag, datePublished: stable.date }),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    isAccessibleForFree: true,
    downloadUrl: `${repoUrl('thaw')}/releases`,
    codeRepository: repoUrl('thaw'),
    image: `${siteUrl}/icons/thaw-512.png`,
    // The same app elsewhere, so a reader of this data can tell which Thaw it is.
    sameAs: [repoUrl('thaw'), links.raycast, 'https://www.producthunt.com/products/thaw-2'],
  };
}

/** A feature as the home page tells it. */
const told = (title: string) => {
  const feature = thawFeatures.find((candidate) => candidate.title === title);
  if (!feature) throw new Error(`No feature called "${title}" in lib/thaw-features.ts.`);
  return feature;
};

const features: SceneFeatures = {
  hide: told('Hide what you don’t need'),
  search: told('Search from the keyboard'),
  zen: told('Zen Mode'),
  notch: told('Made for the notch'),
  groups: told('Groups and folders'),
  profiles: told('Profiles'),
  layout: told('Layout editor'),
  style: told('Style the bar'),
};

export default function HomePage() {
  return (
    <main id="content" className="home home-with-desk dark flex flex-1 flex-col">
      <JsonLd data={structuredData()} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteName,
          url: siteUrl,
        }}
      />
      {/* The questions are no longer on this page, so they are not given to search engines
          from it: /faq gives them all.
      <JsonLd data={faqData(homeFaq)} /> */}
      <div className="home-features">
        {/* The cover is a Mac's desktop from the start: its menu bar is where the header of
            the site would be, crowded, and scrolling tidies it. */}
        <DesktopCover features={[features.hide, features.search, features.zen]} bar>
          <HomeHero
            product="thaw"
            picture={iceberg}
            letters={letters.className}
            title={sitePages.home.title}
            lead="Take back your menu bar. Hide what you don’t need, and find anything in a keystroke."
            terms="Free under GPL-3.0, with no tracking and no account. When a new macOS comes out, you get an update, not an upgrade to buy."
            download={`${repoUrl('thaw')}/releases/latest`}
            commands={installWays[0].commands}
          />
        </DesktopCover>

        <section className="home-section home-rest" aria-labelledby="features">
          <h2 id="features" className="sr-only">
            Features
          </h2>
          {/* Where the cover is not turned into a desktop, the three it would have shown. */}
          <div className="home-plain">
            <FeatureScenes features={features} part="shown" />
          </div>
          {/* The rest of the app, each in a small piece that works: what is said of them at
              length is on /features. */}
          <FeatureScenes features={features} part="rest" />
          <div className="home-more">
            <Link href="/features" className="home-title font-display tap link">
              {sitePages.features.title.replace(/\.$/, '')}
            </Link>
            <div className="flex flex-col gap-3">
              <h3 className="text-sm text-fd-muted-foreground">Works with</h3>
              <MarkRow items={thawWorksWith} />
            </div>
          </div>
          <p className="text-sm text-fd-muted-foreground text-pretty">
            Some of these features are only in Thaw 3.{' '}
            <Link href={`${docsRoute}/thaw/versions`} className="tap text-fd-foreground link">
              See which Thaw your Mac gets
            </Link>
            .
          </p>
        </section>
      </div>

      {/* The whole desktop, to be used and not scrolled through. Its wallpaper is the cover's
          photograph, and its window opens on the pane one of the three things to try is on. */}
      <TryIt
        product="thaw"
        things={[
          'Click the dot in the menu bar',
          'Drag an item on the Layout pane',
          'Switch on the Thaw Bar',
        ]}
        phone="This is Thaw, rebuilt in the browser. It is too small to use on a phone: open this page on a Mac to click around in it."
        wallpaper={iceberg}
        pane="layout"
      >
        Too complex? Here’s{' '}
        <Link href="/punkto" className="text-fd-foreground link">
          Punkto
        </Link>
        : the same engine, at its smallest.
      </TryIt>

      {/* <HomeAnatomy /> */}

      <HomeManifesto />

      <section className="home-section home-said">
        <div className="flex flex-col gap-6">
          <h2 id="trust" className="home-heading home-statement font-display" data-reveal="lines">
            We won’t tell you we’re the best.
          </h2>
          <p className="home-text text-xl">
            <a href={repoUrl('thaw')} className="text-fd-foreground link">
              Read the code
            </a>
            ,{' '}
            <Link href="/trust" className="text-fd-foreground link">
              see everything Thaw can reach
            </Link>
            , meet the{' '}
            <Link href="/community" className="text-fd-foreground link">
              people who built it
            </Link>
            .
          </p>
        </div>
        {/* Being featured is a notice and not backing: it is at the end of the programmes'
            row beside Built with, apart from their logos. */}
        <HomePeople />
        <HomeFacts />
        <HomeBackers>
          <a
            href="https://www.producthunt.com/products/thaw-2"
            aria-label="Featured on Product Hunt"
            className="home-noticed tap text-fd-foreground transition-opacity hover:opacity-70"
          >
            <ProductHuntMark className="size-5" />
            <span className="text-[15px] leading-none font-medium">Featured on Product Hunt</span>
          </a>
        </HomeBackers>
        <div className="home-verified">
          <Assurance />
        </div>
      </section>

      {/* The page's contents were here until the features under the desktop came back: they
          repeat the header's navigation.
      <HomeContents />
      */}

      <HomeInstall>
        <InstallTabs />
      </HomeInstall>

      {/* What people ask before installing has a page of its own.
      <FaqPrompt questions={homeFaq} total={thawFaq.length} /> */}

      <section className="home-close" aria-labelledby="close">
        <h2 id="close" className="home-heading home-statement font-display" data-reveal="lines">
          Nothing to hide.
          <br />
          Except your icons.
        </h2>
        <a href={`${repoUrl('thaw')}/releases/latest`} className="home-button press">
          <Download aria-hidden className="size-4" />
          Download Thaw
        </a>
      </section>
    </main>
  );
}
