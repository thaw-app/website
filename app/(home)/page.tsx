import { Download } from 'lucide-react';
import type { Metadata } from 'next';
import { Newsreader } from 'next/font/google';
import localFont from 'next/font/local';
import Image from 'next/image';
import Link from 'next/link';
import iceberg from '@/assets/iceberg.jpg';
import vercelOssDark from '@/assets/vercel-oss-dark.png';
import vercelOssLight from '@/assets/vercel-oss-light.png';
import { Assurance } from '@/components/assurance';
import { ClaudeMark } from '@/components/claude-mark';
import { FaqPrompt, faqData } from '@/components/faq';
import { HomeFeatures } from '@/components/home/features';
import { HomeHero } from '@/components/home/hero';
import { CallMoments } from '@/components/home/moments';
import { HomeInstall } from '@/components/home/parts';
import '@/components/home/home.css';
import { InstallTabs } from '@/components/install-tabs';
import { JsonLd } from '@/components/json-ld';
import { ProductHuntMark } from '@/components/product-hunt-mark';
import { TryIt } from '@/components/product-landing';
import community from '@/lib/community.json';
import { installWays } from '@/lib/install';
import { latestStable, pageAlternates } from '@/lib/releases';
import { links, products, repoUrl, siteName, siteUrl } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { homeFaq, thawFaq } from '@/lib/thaw-faq';

// A free serif in the manner of the one Claude's own wordmark is set in.
// Three words low on the page: not worth a place in line ahead of the stylesheet.
const badgeFont = Newsreader({ subsets: ['latin'], weight: ['500'], preload: false });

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

// Read when the site is built, and left out if they could not be. The community page says what each counts.
const proof = [
  { value: community.stars, unit: 'stars on GitHub' },
  { value: community.downloads, unit: 'downloads, updates included' },
].filter(({ value }) => typeof value === 'number');

export default function HomePage() {
  return (
    <main id="content" className="home dark flex flex-1 flex-col">
      <JsonLd data={structuredData()} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: siteName,
          url: siteUrl,
        }}
      />
      {/* The questions at the foot of the page, as the FAQ page gives them all. */}
      <JsonLd data={faqData(homeFaq)} />
      <HomeHero
        product="thaw"
        picture={iceberg}
        letters={letters.className}
        title={sitePages.home.title}
        lead="Thaw is the open source menu bar manager for macOS. Keep the icons you need in view and the rest a click away."
        terms="Free under GPL-3.0, with no tracking and no account. When a new macOS comes out, you get an update, not an upgrade to buy."
        download={`${repoUrl('thaw')}/releases/latest`}
        commands={installWays[0].commands}
        proof={proof}
      />

      <HomeFeatures />

      <CallMoments>
        <Link href="/for/calls" className="tap text-lg font-medium link">
          Thaw on a call
        </Link>
      </CallMoments>

      {/* The programmes that support Thaw's development, and where it was featured: one
          under another, as three side by side do not fit the column. */}
      <div className="home-section !flex-row flex-wrap items-center !gap-x-10 !gap-y-3">
        <a
          href="https://vercel.com/open-source-program"
          aria-label="Vercel OSS Program"
          className="tap transition-opacity hover:opacity-70"
        >
          <Image src={vercelOssLight} alt="" width={240} className="h-5 w-auto dark:hidden" />
          <Image src={vercelOssDark} alt="" width={240} className="hidden h-5 w-auto dark:block" />
        </a>
        {/* Anthropic has no badge for this programme, so this one is laid out like
          Vercel's. The wording is the one the maintainers' READMEs use. */}
        <a
          href="https://claude.com/contact-sales/claude-for-oss"
          aria-label="Claude Open Source Program"
          className="tap flex items-center gap-2.5 text-fd-foreground transition-opacity hover:opacity-70"
        >
          <ClaudeMark className="size-5" />
          <span className={`${badgeFont.className} text-base leading-none font-medium`}>
            Claude Open Source Program
          </span>
        </a>
        <a
          href="https://www.producthunt.com/products/thaw-2"
          aria-label="Featured on Product Hunt"
          className="tap flex items-center gap-2.5 text-fd-foreground transition-opacity hover:opacity-70"
        >
          <ProductHuntMark className="size-5" />
          <span className="text-[15px] leading-none font-medium">Featured on Product Hunt</span>
        </a>
      </div>

      <TryIt
        product="thaw"
        things={[
          'Click the dot in the menu bar',
          'Drag an item on the Layout pane',
          'Switch on the Thaw Bar',
        ]}
        phone="This is Thaw, rebuilt in the browser. It is too small to use on a phone: open this page on a Mac to click around in it."
      />

      <HomeInstall>
        <InstallTabs />
      </HomeInstall>

      <section className="home-section">
        <div className="flex flex-col gap-6">
          <h2 id="trust" className="home-heading font-display">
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
        <div className="home-verified">
          <Assurance />
        </div>
      </section>

      {/* What people ask before installing has a page of its own; these are the first of
            them, and the way to it. */}
      <FaqPrompt questions={homeFaq} total={thawFaq.length} />

      <section className="home-close" aria-labelledby="close">
        <h2 id="close" className="home-heading font-display">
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
