// The contributors' pictures, joined into one image per product. A page that shows eighty
// people then asks for one file, where a file each was most of what the home page requested.

import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { request } from '../request.mjs';
import { root } from './config.mjs';

// Each face's side in the sheet: over twice the 36px it is drawn at, and a multiple of the 16px
// blocks WebP works in, so a block never holds two people.
const side = 80;
// WebP goes no wider than this. People past it keep a picture of their own.
const widest = 16_383;
const most = Math.floor(widest / side);
const quality = 75;

/** Everyone who gets a place, once each: those with commits, then any of the team without. */
function facesOf(people, team) {
  const byLogin = new Map([...people, ...team].map((person) => [person.login, person.avatar]));
  return [...byLogin].slice(0, most).map(([login, avatar]) => ({ login, avatar }));
}

async function picture({ login, avatar }) {
  try {
    const url = new URL(avatar);
    url.searchParams.set('s', String(side));
    const response = await request(url);
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const input = await sharp(Buffer.from(await response.arrayBuffer()))
      .resize(side, side)
      .png()
      .toBuffer();
    return { login, input };
  } catch (error) {
    console.warn(`${login}: no picture (${error.message}).`);
    return null;
  }
}

/** The pictures side by side in one row, in the order given. */
function joined(pictures) {
  return sharp({
    create: {
      width: side * pictures.length,
      height: side,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(pictures.map(({ input }, place) => ({ input, left: place * side, top: 0 })))
    .webp({ quality })
    .toBuffer();
}

/**
 * Writes a product's sheet of faces and returns the logins in it, in the order they are drawn.
 * Someone whose picture could not be read is left out, and the pages load theirs by itself. If
 * most could not be, the last sheet stands, with the list that goes with it.
 */
async function writeFaces(slug, people, team, before) {
  const file = join(root, 'assets', `faces-${slug}.webp`);
  const wanted = facesOf(people, team);
  const read = (await Promise.all(wanted.map(picture))).filter(Boolean);
  if (before?.length && existsSync(file) && read.length < wanted.length / 2) return before;
  if (read.length === 0) return [];
  writeFileSync(file, await joined(read));
  return read.map(({ login }) => login);
}

export { facesOf, joined, most, side, writeFaces };
