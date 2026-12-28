import { expect, test } from 'bun:test';
import { findFeatures } from './feature-groups';
import { floeAllFeatures } from './floe-all-features';
import { floeAlso, floeFeatures } from './floe-features';

const names = floeAllFeatures.flatMap((group) => group.features.map((feature) => feature.name));

test('every feature Floe’s page has is on its features page, once', () => {
  // "The basics, built in" is a list of features that each have a card of their own.
  const home = [
    ...floeFeatures
      .map((feature) => feature.title)
      .filter((title) => title !== 'The basics, built in'),
    ...floeAlso.flatMap((group) => group.names.map((entry) => entry.name)),
  ];
  expect(home.filter((name) => !names.includes(name))).toEqual([]);
  expect(new Set(names).size).toBe(names.length);
});

test('each group has an address of its own', () => {
  const ids = floeAllFeatures.map((group) => group.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('a search looks through every group of Floe’s', () => {
  const found = (query) =>
    findFeatures(floeAllFeatures, query).flatMap((group) =>
      group.features.map((feature) => feature.name),
    );
  expect(found('restore tiled')).toEqual(['Restore Window']);
  expect(findFeatures(floeAllFeatures, 'clipboard').length).toBeGreaterThan(1);
  expect(found('zzz')).toEqual([]);
});
