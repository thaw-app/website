import { afterEach, expect, test } from 'bun:test';
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fetchFonts } from './fetch-fonts.mjs';
import { licensedFonts } from './licensed-fonts.mjs';

const dirs = [];
const folder = () => {
  const dir = mkdtempSync(join(tmpdir(), 'fonts-'));
  dirs.push(dir);
  return dir;
};
const serve = (answer) => Bun.serve({ port: 0, fetch: answer });

afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true });
});

test('a build with nowhere to fetch from goes on without the files', async () => {
  const dir = folder();
  expect(await fetchFonts({ dir })).toBe(false);
  expect(readdirSync(dir)).toEqual([]);
});

test('files already there are kept and not fetched', async () => {
  const dir = folder();
  for (const file of licensedFonts) writeFileSync(join(dir, file), 'mine');
  expect(await fetchFonts({ dir, url: 'http://127.0.0.1:1', token: 't' })).toBe(true);
});

test('the files are fetched with the token', async () => {
  const dir = join(folder(), 'fonts');
  const server = serve((request) =>
    request.headers.get('authorization') === 'Bearer t'
      ? new Response('wOF2 and the rest')
      : new Response('no', { status: 403 }),
  );
  expect(await fetchFonts({ dir, url: `${server.url}fonts/`, token: 't' })).toBe(true);
  for (const file of licensedFonts) expect(existsSync(join(dir, file))).toBe(true);
  server.stop(true);
});

test('one file refused, or not a font, leaves none behind', async () => {
  const dir = folder();
  const server = serve((request) =>
    request.url.includes('Medium') ? new Response('<html>') : new Response('wOF2'),
  );
  await expect(fetchFonts({ dir, url: `${server.url}`, token: 't' })).rejects.toThrow('not a font');
  expect(readdirSync(dir)).toEqual([]);
  server.stop(true);
});
