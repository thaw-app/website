// Reading everyone's location again is about a hundred and fifty requests, so when it is
// worth doing is pinned here: what is skipped, and what still asks for the whole crawl.
import { expect, test } from 'bun:test';
import { homebrewInstalls, newestDisk, shouldCountCountries } from './numbers.mjs';

const today = '2026-05-01';
const before = { checked: '2026-04-20' };

test('nothing is counted without a token', () => {
  expect(shouldCountCountries({ token: undefined, before, today, env: {} })).toBe(false);
  expect(shouldCountCountries({ token: '', before: null, today, env: {} })).toBe(false);
});

test('nothing is counted twice on the same day', () => {
  expect(shouldCountCountries({ token: 'gh', before: { checked: today }, today, env: {} })).toBe(
    false,
  );
});

test('a Vercel build keeps the count it was committed', () => {
  expect(shouldCountCountries({ token: 'gh', before, today, env: { VERCEL: '1' } })).toBe(false);
});

test('a Vercel build counts when SYNC_WORLD=1 asks it to', () => {
  expect(
    shouldCountCountries({ token: 'gh', before, today, env: { VERCEL: '1', SYNC_WORLD: '1' } }),
  ).toBe(true);
});

test('a Vercel build with no count behind it counts anyway', () => {
  expect(shouldCountCountries({ token: 'gh', before: null, today, env: { VERCEL: '1' } })).toBe(
    true,
  );
});

test('elsewhere a count from an earlier day is read again', () => {
  expect(shouldCountCountries({ token: 'gh', before, today, env: {} })).toBe(true);
  expect(shouldCountCountries({ token: 'gh', before: null, today, env: {} })).toBe(true);
});

test('the download is the newest full release that has a disk image', () => {
  const release = (tag, day, assets, flags = {}) => ({
    tag_name: tag,
    published_at: `2026-12-${day}T00:00:00Z`,
    assets,
    ...flags,
  });
  const image = (size) => ({ name: 'Thaw.dmg', size });
  const releases = [
    release('3.0.1', '15', [image(1)]),
    release('3.1.0-beta.2', '26', [image(4)], { prerelease: true }),
    release('3.0.3', '27', [{ name: 'Thaw.dmg.sha256', size: 75 }]),
    release('3.0.2', '23', [{ name: 'Thaw135-134.delta', size: 9 }, image(2)]),
    release('3.0.4', '28', [image(5)], { draft: true }),
  ];
  expect(newestDisk(releases)).toEqual({ tag: '3.0.2', size: 2 });
  expect(newestDisk([])).toBeNull();
});

const cask = (token, installs) => ({
  token,
  analytics: { install: { '365d': { [token]: installs } } },
});

test('the installs of every cask are added up', () => {
  expect(homebrewInstalls([cask('thaw', 100), cask('thaw@beta', 20), cask('punkto', 3)])).toBe(123);
});

test('a cask that could not be read leaves no sum', () => {
  expect(homebrewInstalls([cask('thaw', 100), null])).toBeNull();
  expect(homebrewInstalls([cask('thaw', 100), { token: 'punkto' }])).toBeNull();
});
