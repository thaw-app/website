// Fetches the site's licensed font before a build. Innovator Grotesk may be used here but not
// handed out, so its files are never in this repo: they come from private storage into
// public/fonts, which git ignores.
//
//   FONTS_URL              the private folder the files are in
//   BLOB_READ_WRITE_TOKEN  what opens it
//
// A build without them (CI, a fork) is set in Schibsted Grotesk instead: next.config.mjs
// looks for the files and app/layout.tsx follows.

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { licensedFonts } from './licensed-fonts.mjs';
import { request } from './request.mjs';

/** Puts the missing files in `dir`, all or none, and says whether they are all there. */
export async function fetchFonts({ dir, url, token }) {
  const missing = licensedFonts.filter((file) => !existsSync(join(dir, file)));
  if (missing.length === 0) return true;
  if (!url || !token) return false;

  const files = await Promise.all(
    missing.map(async (file) => {
      const response = await request(`${url.replace(/\/$/, '')}/${file}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(`${file} answered ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.toString('latin1', 0, 4) !== 'wOF2') throw new Error(`${file} is not a font`);
      return [file, bytes];
    }),
  );
  mkdirSync(dir, { recursive: true });
  for (const [file, bytes] of files) writeFileSync(join(dir, file), bytes);
  return true;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = await fetchFonts({
    dir: 'public/fonts',
    url: process.env.FONTS_URL,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  }).catch((error) => {
    console.warn(`Fonts: ${error.message}`);
    return false;
  });
  console.log(found ? 'Fonts: Innovator Grotesk' : 'Fonts: no licensed files, Schibsted Grotesk');
}
