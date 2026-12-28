import { Download } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import iceWindow from '@/assets/ice-window.jpg';
import { CallMoments } from '@/components/home/moments';
import { HomeInstall } from '@/components/home/parts';
import '@/components/home/home.css';
import { InstallTabs } from '@/components/install-tabs';
import { callsFacts } from '@/lib/calls';
import { pageAlternates } from '@/lib/releases';
import { repoUrl } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';

export const metadata: Metadata = {
  alternates: pageAlternates('/for/calls', '/for/calls.md'),
  openGraph: { images: '/og/site/calls/image.png' },
  title: sitePages.calls.label,
  description: sitePages.calls.shared,
};

export default function CallsPage() {
  return (
    <main id="content" className="home dark flex flex-1 flex-col">
      <section className="home-line home-line-cover" aria-labelledby="calls-title">
        <Image src={iceWindow} alt="" fill preload sizes="100vw" placeholder="blur" />
        <h1 id="calls-title" className="font-display">
          {sitePages.calls.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
          <p className="home-lead max-w-md text-lg leading-snug text-pretty">
            {sitePages.calls.shared}
          </p>
          <a href={`${repoUrl('thaw')}/releases/latest`} className="home-button press">
            <Download aria-hidden className="size-4" />
            Download Thaw
          </a>
        </div>
      </section>

      <CallMoments />

      <section className="home-section" aria-labelledby="zen">
        <h2 id="zen" className="home-heading font-display">
          How Zen Mode works
        </h2>
        <dl className="grid gap-x-16 gap-y-12 sm:grid-cols-2">
          {callsFacts.map(({ name, said }) => (
            <div key={name} className="flex flex-col gap-2">
              <dt className="home-title font-display">{name}</dt>
              <dd className="home-text">{said}</dd>
            </div>
          ))}
        </dl>
      </section>

      <HomeInstall>
        <InstallTabs />
      </HomeInstall>
    </main>
  );
}
