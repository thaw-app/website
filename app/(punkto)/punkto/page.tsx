import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment } from 'react';
import iconDark from '@/assets/punkto-icon-dark.png';
import iconLight from '@/assets/punkto-icon-light.png';
import { links } from '@/lib/shared';
import { build, release } from '../build';
import { link, PunktoFrame } from './frame';
import { PunktoInstall } from './install';
import { PunktoMenuBar } from './menu-bar';

export const metadata: Metadata = {
  // Its own name alone: the page stands apart from Thaw's.
  title: { absolute: 'Punkto' },
  description:
    'Punkto is Thaw at its smallest: one menu bar item that hides the apps you choose. It’s feature complete, so updates only fix things.',
};

// Checked against packages/Punkto in the Thaw repo. The demo above shows the rest (Punkto Bar, Hide
// Again After, the icon styles, the links), so the list keeps to what the demo can't.
const details = [
  {
    title: 'Click to show, click to hide.',
    text: 'The apps you hid come back on the menu bar, then go again.',
  },
  { title: 'Right-click to choose.', text: 'Drag apps between Visible and Hidden.' },
  {
    title: 'Keeps their order.',
    text: 'macOS forgets where hidden items sat. Punkto puts them back where they were.',
  },
  {
    title: 'Stays on your Mac.',
    text: 'What it reads about your menu bar stays there. It goes online only to check for updates.',
  },
];

export default function PunktoPage() {
  return (
    <PunktoFrame current="/punkto">
      {/* The site's theme picks the icon, so both are drawn; unpreloaded, the hidden one isn't fetched. */}
      <Image src={iconLight} width={96} alt="" className="size-24 dark:hidden" />
      <Image src={iconDark} width={96} alt="" className="hidden size-24 dark:block" />

      <h1 className="mt-7 mb-6 text-[1.6rem] leading-tight font-normal tracking-[-0.025em] text-(--punkto-strong)">
        Hides the menu bar items you choose.
      </h1>

      <p className="text-(--punkto-muted)">
        Punkto is{' '}
        <Link href="/" className={`text-(--punkto-strong) ${link}`}>
          Thaw
        </Link>{' '}
        at its smallest.
      </p>

      {/* Wraps between facts, never inside one. */}
      <p className="mt-6 font-mono text-[0.8rem] leading-relaxed text-(--punkto-muted)">
        {[
          `v${build.version}`,
          build.size,
          'macOS 27',
          'free',
          'GPL-3.0',
          ...(release ? [] : ['not out yet']),
        ].map((fact, i) => (
          <Fragment key={fact}>
            {/* The non-breaking space keeps a line from starting with a dot. */}
            {i > 0 && ' · '}
            <span className="whitespace-nowrap">{fact}</span>
          </Fragment>
        ))}
      </p>

      {release?.cask && <PunktoInstall command={`brew install --cask ${release.cask}`} />}

      {release && (
        <ul className="mt-6 grid gap-1 text-(--punkto-muted)">
          {[
            { href: release.download, text: 'Download Punkto for macOS 27' },
            { href: release.source, text: 'Source' },
            { href: links.discord, text: 'Discord' },
          ].map((item) => (
            <li key={item.text}>
              <span aria-hidden="true">→ </span>
              <a href={item.href} className={link}>
                {item.text}
              </a>
            </li>
          ))}
        </ul>
      )}

      <PunktoMenuBar version={build.version} />

      <ul
        aria-label="What it does"
        className="mt-14 grid gap-3 border-t border-(--punkto-rule) pt-8 text-(--punkto-muted)"
      >
        {details.map((detail) => (
          <li key={detail.title}>
            <span className="text-(--punkto-strong)">{detail.title}</span> {detail.text}
          </li>
        ))}
      </ul>

      {/* The owner's words. */}
      <section className="mt-14 grid gap-4 border-t border-(--punkto-rule) pt-8 text-(--punkto-muted)">
        <h2 className="-mb-3.5 text-base font-normal text-(--punkto-strong)">The point</h2>
        <p>
          Punkto is built around a simple idea: reduce complexity without removing capability. The
          work can be complicated; using it shouldn’t have to be.
        </p>
        <p>
          The whole app is one item in your menu bar and the panel it opens. It’s meant to ship
          complete, with updates to keep it working rather than a growing list of features.
        </p>
      </section>
    </PunktoFrame>
  );
}
