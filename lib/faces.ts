import type { StaticImageData } from 'next/image';
import floeSheet from '@/assets/faces-floe.webp';
import thawSheet from '@/assets/faces-thaw.webp';
import thaw from './community.json';
import floe from './floe-community.json';

/** A person's picture: a place in a sheet of everyone's, or a file of its own. */
export interface Picture {
  src: string;
  /** Which of the sheet's pictures it is, and how many the sheet holds. */
  place?: { at: number; of: number };
}

const sheets: Record<'thaw' | 'floe', { image: StaticImageData; logins: string[] }> = {
  thaw: { image: thawSheet, logins: thaw.faces },
  floe: { image: floeSheet, logins: floe.faces },
};

/** Someone's picture from the sheet the sync made (scripts/sync/faces.mjs), if they are in it. */
export function pictureOf(product: keyof typeof sheets, login: string, avatar: string): Picture {
  const { image, logins } = sheets[product];
  const at = logins.indexOf(login);
  return at < 0 ? { src: avatar } : { src: image.src, place: { at, of: logins.length } };
}
