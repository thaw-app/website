import { Download } from 'lucide-react';
import type { Metadata } from 'next';
import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import { InstallTabs } from '@/components/install-tabs';
import { IntentLink as Link } from '@/components/intent-link';
import { ProductFacts } from '@/components/product-facts';
import { type ForPage, forVersions } from '@/lib/for-pages';
import { pageAlternates } from '@/lib/releases';
import { repoUrl } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { HomeInstall } from './parts';
import './home.css';

/** What a page on Thaw in one situation says of itself to a browser and to a card. */
export function forMetadata({ page, href }: ForPage): Metadata {
  return {
    alternates: pageAlternates(href, `${href}.md`),
    openGraph: { images: `/og/site/${page}/image.png` },
    title: sitePages[page].label,
    description: sitePages[page].shared,
  };
}

/**
 * A page on Thaw in one situation, as the page on calls is laid out: its sentence over a
 * photograph, its three moments, how the feature works with what it can't do, and Install.
 */
export function ForPageBody({
  page: { page, how, facts },
  picture,
  children,
}: {
  page: ForPage;
  picture: StaticImageData;
  /** Its three moments, with the piece that shows them (for-moments.tsx). */
  children: ReactNode;
}) {
  const { title, shared } = sitePages[page];
  return (
    <main id="content" className="home dark flex flex-1 flex-col">
      <section className="home-line home-line-cover" aria-labelledby={`${page}-title`}>
        <Image src={picture} alt="" fill preload sizes="100vw" placeholder="blur" />
        <h1 id={`${page}-title`} className="font-display">
          {title}
        </h1>
        <div className="flex flex-wrap items-start gap-x-8 gap-y-5">
          <p className="home-lead max-w-md text-lg leading-snug text-pretty">{shared}</p>
          <div className="flex flex-col items-start gap-3">
            <a href={`${repoUrl('thaw')}/releases/latest`} className="home-button press">
              <Download aria-hidden className="size-4" />
              Download Thaw
            </a>
            <ProductFacts product="thaw" />
          </div>
        </div>
      </section>

      {children}

      <section className="home-section" aria-labelledby={`${page}-how`}>
        <h2 id={`${page}-how`} className="home-heading font-display">
          {how}
        </h2>
        <div className="flex flex-col gap-10">
          <dl className="grid gap-x-16 gap-y-12 sm:grid-cols-2">
            {facts.map(({ name, said, more }) => (
              <div key={name} className="flex flex-col gap-2">
                <dt className="home-title font-display">{name}</dt>
                <dd className="home-text">
                  {said}
                  {more && (
                    <>
                      {' '}
                      <a href={more.href} className="tap font-medium link">
                        {more.text}
                      </a>
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-fd-muted-foreground text-pretty">
            {forVersions.said}{' '}
            <Link href={forVersions.more.href} className="tap text-fd-foreground link">
              {forVersions.more.text}
            </Link>
            .
          </p>
        </div>
      </section>

      <HomeInstall>
        <InstallTabs />
      </HomeInstall>
    </main>
  );
}
