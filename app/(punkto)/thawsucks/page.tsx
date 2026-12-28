import type { Metadata } from 'next';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import iconDark from '@/assets/punkto-icon-dark.png';
import iconLight from '@/assets/punkto-icon-light.png';
import { build, release } from '../build';
import { PunktoMenuBar } from '../punkto/menu-bar';

// Served at thawsucks.app's root (next.config.mjs), so every link out of it is a full address:
// a bare "/" there is this page again.
const thaw = 'https://www.getthaw.app';
const punkto = `${thaw}/punkto`;

export const metadata: Metadata = {
  title: { absolute: 'Thaw sucks.' },
  description:
    'So we made Thaw, but smaller. Meet Punkto: one menu bar item and a panel to choose what stays visible. Unfortunately, made by Thaw.',
  alternates: { canonical: 'https://thawsucks.app' },
  openGraph: { url: 'https://thawsucks.app', siteName: 'Punkto' },
};

// The punkto page's column and colours (global.css, data-tone="punkto").
const column = 'mx-auto w-[min(100%-2.5rem,38rem)] sm:w-[min(100%-3rem,38rem)]';
const link =
  'underline decoration-(--punkto-muted) underline-offset-[0.22em] hover:text-(--punkto-strong) hover:decoration-current';
const beat = (n: number) => ({ '--beat': n }) as CSSProperties;

export default function ThawSucksPage() {
  return (
    <div
      data-tone="punkto"
      className="flex flex-1 flex-col bg-(--punkto-ground) font-sans text-[17px] leading-[1.7] text-(--punkto-ink)"
    >
      <header
        className={`${column} pt-7 font-mono text-[0.82rem] leading-normal text-(--punkto-muted) sm:pt-10`}
      >
        <a href={punkto} className="flex items-baseline gap-2.5 text-(--punkto-strong)">
          <span className="text-(--punkto-muted)" aria-hidden="true">
            p.
          </span>
          punkto
        </a>
      </header>

      <main id="content" className={`${column} pt-16 sm:pt-24`}>
        <h1 className="thawsucks-beat text-[clamp(2.75rem,9vw,4.5rem)] leading-[1.02] font-normal tracking-[-0.045em] text-(--punkto-strong)">
          Thaw sucks.
        </h1>

        <p
          style={beat(1)}
          className="thawsucks-beat mt-5 text-[clamp(1.25rem,3.6vw,1.6rem)] leading-snug tracking-[-0.025em] text-(--punkto-muted)"
        >
          So we made Thaw, but smaller.
        </p>

        <div style={beat(2)} className="thawsucks-beat mt-14">
          <h2 className="flex items-center gap-4 text-[clamp(1.25rem,3.6vw,1.6rem)] leading-snug font-normal tracking-[-0.025em] text-(--punkto-strong)">
            {/* The site's theme picks the icon, so both are drawn; unpreloaded, the hidden one isn't fetched. */}
            <Image src={iconLight} width={56} alt="" className="size-14 dark:hidden" />
            <Image
              src={iconDark}
              width={56}
              alt=""
              className="punkto-tile hidden size-14 dark:block"
            />
            Meet Punkto.
          </h2>

          <PunktoMenuBar version={build.version} />

          <p className="mt-6 text-(--punkto-muted)">
            One item in the menu bar, and a panel to choose what stays visible.{' '}
            <a href={punkto} className={`text-(--punkto-strong) ${link}`}>
              More about Punkto
            </a>
            .
          </p>
          <p className="mt-2 font-mono text-[0.8rem] leading-relaxed text-(--punkto-muted)">
            {['macOS 27', 'free', 'GPL-3.0', ...(release ? [] : ['not out yet'])].join(' · ')}
          </p>
        </div>
      </main>

      {/* The punchline, and what keeps a screenshot of the headline from being taken at its word. */}
      <footer
        style={beat(3)}
        className={`${column} thawsucks-beat mt-14 pb-10 text-(--punkto-muted) sm:mt-16`}
      >
        Unfortunately, made by{' '}
        <a href={thaw} className={`text-(--punkto-strong) ${link}`}>
          Thaw
        </a>
        .
      </footer>
    </div>
  );
}
