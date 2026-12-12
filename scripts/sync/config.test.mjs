// Punkto is released from Thaw's repo: its releases are not Thaw's, but its downloads count with Thaw's.
import { expect, test } from 'bun:test';
import { countsDownloads, isOwnRelease, products } from './config.mjs';

test("Punkto's releases in Thaw's repo are not Thaw's", () => {
  const thaw = products.find((product) => product.slug === 'thaw');
  expect(isOwnRelease(thaw, '3.0.0-alpha.15')).toBe(true);
  expect(isOwnRelease(thaw, 'punkto-0.1.0')).toBe(false);
});

test('a product without other apps owns every release', () => {
  const floe = products.find((product) => product.slug === 'floe');
  expect(isOwnRelease(floe, 'punkto-0.1.0')).toBe(true);
});

test("Punkto's downloads count as Thaw's, and its releases stay out of Thaw's changelog", () => {
  const thaw = products.find((product) => product.slug === 'thaw');
  expect(countsDownloads(thaw, '3.0.0')).toBe(true);
  expect(countsDownloads(thaw, 'punkto-0.1.2')).toBe(true);
  expect(isOwnRelease(thaw, 'punkto-0.1.2')).toBe(false);
});
