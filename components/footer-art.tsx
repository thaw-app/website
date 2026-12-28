'use client';

import dynamic from 'next/dynamic';
import { useGallery } from './conure-greeting';
import { useNear } from './use-near';

// The moving wordmark brings a shader library and measures its own letters, and the conure
// is six hundred lines of drawing. Neither is in the first load, which every route shares with
// the root not-found.
const FooterConure = dynamic(
  () => import('./footer-conure').then((module) => module.FooterConure),
  { ssr: false },
);
// The game the conure opens, fetched only if someone opens it.
const FooterShootout = dynamic(
  () => import('./footer-shootout').then((module) => module.FooterShootout),
  { ssr: false },
);
const FooterWordmark = dynamic(
  () => import('./footer-wordmark').then((module) => module.FooterWordmark),
  { ssr: false },
);

/**
 * The art of the page for an address that is no page: "thaw & floe" in moving type, and the
 * conure that comes by to sit on it, and that opens a shooting gallery if it is touched. Its room is kept from the start (the stylesheet gives it a
 * height), so nothing moves when it arrives.
 */
export function FooterArt() {
  const { stage, near } = useNear<HTMLDivElement>();
  const { playing, close } = useGallery();

  return (
    <div
      ref={stage}
      data-shootout={playing || undefined}
      className="footer-art relative w-full overflow-hidden"
    >
      {near && (
        <>
          <FooterConure />
          <FooterWordmark />
          {playing && <FooterShootout onDone={close} />}
        </>
      )}
    </div>
  );
}
