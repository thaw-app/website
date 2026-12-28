import { expect, test } from 'bun:test';
import { findFeatures } from './feature-groups';
import { allFeatures } from './thaw-all-features';
import { thawAlso, thawFeatures } from './thaw-features';

const names = allFeatures.flatMap((group) => group.features.map((feature) => feature.name));

test('every feature the home page has is on the features page, once', () => {
  const home = [
    ...thawFeatures.map((feature) => feature.title),
    ...thawAlso.flatMap((group) =>
      group.names.map((entry) => (typeof entry === 'string' ? entry : entry.name)),
    ),
  ];
  expect(home.filter((name) => !names.includes(name))).toEqual([]);
  expect(new Set(names).size).toBe(names.length);
});

test('a search needs every word, and takes a straight apostrophe', () => {
  const found = (query) =>
    findFeatures(allFeatures, query).flatMap((group) =>
      group.features.map((feature) => feature.name),
    );
  expect(found('zen calls')).toEqual(['Zen Mode on calls']);
  expect(found("don't fit")).toContain('Items that don’t fit');
  expect(found('zzz')).toEqual([]);
});
