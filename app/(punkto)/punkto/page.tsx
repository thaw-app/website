import { Download } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Fragment, type ReactNode } from 'react';
import iconDark from '@/assets/punkto-icon-dark.png';
import iconLight from '@/assets/punkto-icon-light.png';
import wallpaper from '@/assets/wallpaper-dark.jpg';
import { IntentLink as Link } from '@/components/intent-link';
import { pageAlternates } from '@/lib/releases';
import { changelogUrl, links } from '@/lib/shared';
import { build, droplet, release } from '../build';
import { PunktoInstall } from './install';
import { PunktoMenuBar } from './menu-bar';
import './home.css';

export const metadata: Metadata = {
  // Its own name alone: the page stands apart from Thaw's.
  title: { absolute: 'Punkto' },
  description:
    'Punkto is Thaw at its smallest: one menu bar item that hides the apps you choose. It’s feature complete, so updates only fix things.',
  alternates: pageAlternates('/punkto'),
};

// Checked against packages/Punkto in the Thaw repo. The demo above shows the rest (Punkto Bar, Hide
// Again After, the icon styles, the links), so the list keeps to what the demo can't, and to the
// two things of 0.2.0 the owner asked to have said: the badges and the override indicator.
// They are in three groups, each begun by the one marked: using it, what it watches for, and
// what is around it.
const details: { title: string; text: ReactNode; begins?: true }[] = [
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
    begins: true,
    title: 'Shows notifications.',
    text: 'When a hidden app has a badge on its Dock icon, such as unread messages, a dot appears on Punkto’s icon.',
  },
  {
    title: 'Hides the override indicator.',
    text: 'A switch in Settings keeps the System & App Protection Override indicator hidden while apps use the override.',
  },
  {
    begins: true,
    title: 'Stays on your Mac.',
    text: (
      <>
        What it reads about your menu bar stays there. It goes online only to check for updates.{' '}
        <Link href="/trust/punkto" className="link">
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
        <a href={droplet} className="link">
          Punkto’s droplet
        </a>{' '}
        shows and hides your apps from{' '}
        <a href="https://getdroppy.app" className="link">
          Droppy
        </a>
        ’s shelf or a keyboard shortcut.
      </>
    ),
  },
];

const facts = [
  `v${build.version}`,
  ...(build.size ? [build.size] : []),
  'macOS 27',
  'free',
  'GPL-3.0',
  ...(release ? [] : ['not out yet']),
];

function DownloadButton() {
  if (!release) return null;
  return (
    <a href={release.download} className="punkto-button press">
      <Download aria-hidden className="size-[1.125rem]" />
      Download Punkto
    </a>
  );
}

function InstallCommand() {
  if (!release) return null;
  return <PunktoInstall command={`brew install --cask ${release.cask}`} />;
}

/**
 * Punkto's front page, a design of its own in the two colours of its icon: flat paper, its icon
 * and what it is at the left, large; the app to try, on a strip of a Mac's screen from one side
 * of the window to the other; then what it does, why, and how to get it, each named small at
 * the left with what it holds beside it, as the site's other pages are. No hue, and no boxes.
 */
export default function PunktoPage() {
  return (
    <main id="content" data-tone="punkto" className="home punkto-home flex flex-1 flex-col">
      <section className="punkto-hero" aria-labelledby="home-title">
        {/* The site's theme picks the icon, so both are drawn; the hidden one isn't fetched. */}
        <Image
          src={iconLight}
          width={72}
          alt=""
          data-reveal="rise"
          className="size-18 dark:hidden"
        />
        <Image
          src={iconDark}
          width={72}
          alt=""
          data-reveal="rise"
          className="punkto-tile hidden size-18 dark:block"
        />
        <h1 id="home-title" className="font-display" data-reveal="lines">
          Hides the menu bar items you choose.
        </h1>
        <p className="punkto-lead" data-reveal="rise">
          Punkto is{' '}
          <Link href="/" className="link">
            Thaw
          </Link>{' '}
          at its smallest.
        </p>
        <div className="punkto-actions" data-reveal="rise">
          <DownloadButton />
          <Link href={changelogUrl('punkto')} className="tap link">
            Changelog
          </Link>
        </div>
        <div className="mt-5 w-full" data-reveal="rise">
          <InstallCommand />
        </div>
        {/* Wraps between facts, never inside one. */}
        <p className="punkto-facts" data-reveal="rise">
          {facts.map((fact, at) => (
            <Fragment key={fact}>
              {at > 0 && ' · '}
              <span className="whitespace-nowrap">{fact}</span>
            </Fragment>
          ))}
        </p>
      </section>

      <section id="try" className="punkto-try" aria-label="Try it">
        <div className="punkto-stage" data-reveal="rise">
          <Image
            src={wallpaper}
            alt=""
            fill
            preload
            sizes="(min-width: 1592px) 1512px, 100vw"
            placeholder="blur"
          />
          <PunktoMenuBar version={build.version} desk />
        </div>
      </section>

      <section className="punkto-part" aria-labelledby="does">
        <h2 id="does" data-reveal="rise">
          What it does
        </h2>
        <ul className="punkto-does">
          {details.map((detail) => (
            <li key={detail.title} data-begins={detail.begins} data-reveal="rise">
              <strong>{detail.title}</strong> {detail.text}
            </li>
          ))}
        </ul>
      </section>

      {/* The owner's words. */}
      <section className="punkto-part" aria-labelledby="point">
        <h2 id="point" data-reveal="rise">
          The point
        </h2>
        <div className="punkto-point">
          <p className="punkto-statement font-display" data-reveal="lines">
            Punkto is built around a simple idea: reduce complexity without removing capability.
          </p>
          <p data-reveal="lines">The work can be complicated; using it shouldn’t have to be.</p>
          <p data-reveal="lines">
            The whole app is one item in your menu bar and the panel it opens.
          </p>
          {/* The same paragraph's second sentence, set apart: it is what Punkto holds to. */}
          <p className="punkto-creed font-display" data-reveal="lines">
            It’s meant to ship complete, with updates to keep it working rather than a growing list
            of features.
          </p>
        </div>
      </section>

      <section className="punkto-part" aria-labelledby="install">
        <h2 id="install" data-reveal="rise">
          Install
        </h2>
        <div className="punkto-get" data-reveal="rise">
          <DownloadButton />
          <InstallCommand />
          {release && (
            <p>
              Punkto is built from{' '}
              <a href={release.source} className="link">
                Thaw’s code
              </a>
              , so its bugs go in{' '}
              <a href={release.bugs} className="link">
                Thaw’s issues
              </a>
              . Attach the details and the log from About Punkto. Questions go to{' '}
              <a href={links.discord} className="link">
                Discord
              </a>
              .
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
