import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment, type ReactNode } from 'react';
import iconDark from '@/assets/punkto-icon-dark.png';
import iconLight from '@/assets/punkto-icon-light.png';
import { pageAlternates } from '@/lib/releases';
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
  alternates: pageAlternates('/punkto'),
};

// Its droplet's own repo: the Store has no page for it until the droplets MR is merged
// (gitlab.com/droppyformac1/droplets, !383). After that, getdroppy.app/droplets#punkto.
const droplet = 'https://github.com/thaw-app/punkto-droplet';

// Checked against packages/Punkto in the Thaw repo. The demo above shows the rest (Punkto Bar, Hide
// Again After, the icon styles, the links), so the list keeps to what the demo can't.
const details: { title: string; text: ReactNode }[] = [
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
    text: (
      <>
        What it reads about your menu bar stays there. It goes online only to check for updates.{' '}
        <Link href="/trust#punkto" className={link}>
          See what it can access
        </Link>
        .
      </>
    ),
  },
  {
    title: 'Works with Droppy.',
    text: (
      <>
        <a href={droplet} className={link}>
          Punkto’s droplet
        </a>{' '}
        shows and hides your apps from{' '}
        <a href="https://getdroppy.app" className={link}>
          Droppy
        </a>
        ’s shelf or a keyboard shortcut.
      </>
    ),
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
          ...(build.size ? [build.size] : []),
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
        <>
          {/* Drawn as the install line is, so the two stack as a pair once there is a cask. */}
          <a
            href={release.download}
            className="group mt-6 flex w-full items-center gap-3 rounded-lg border border-(--punkto-rule) bg-(--punkto-bar) px-4 py-2.5 font-mono text-[0.8rem] leading-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--punkto-strong)"
          >
            <span className="text-(--punkto-muted)" aria-hidden="true">
              ↓
            </span>
            <span className="min-w-0 flex-1 truncate text-(--punkto-strong)">Punkto.dmg</span>
            <span className="shrink-0 text-(--punkto-muted) group-hover:text-(--punkto-strong)">
              download
            </span>
          </a>
          <p className="mt-4 text-[0.94rem] text-(--punkto-muted)">
            Punkto is built from{' '}
            <a href={release.source} className={link}>
              Thaw’s code
            </a>
            , so its bugs go in{' '}
            <a href={release.bugs} className={link}>
              Thaw’s issues
            </a>
            . Attach the details and the log from About Punkto. Questions go to{' '}
            <a href={links.discord} className={link}>
              Discord
            </a>
            .
          </p>
        </>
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
