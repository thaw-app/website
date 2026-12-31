import { expect, test } from 'bun:test';
import { siteStatus } from './site-status.ts';

test('the status page’s answer is read', () => {
  expect(siteStatus({ status: 'up', monitors: [] })).toBe('up');
  expect(siteStatus({ status: 'down' })).toBe('down');
});

test('anything else says nothing about the services', () => {
  for (const answer of [{ status: 'unknown' }, { status: 'fine' }, {}, null, 'up']) {
    expect(siteStatus(answer)).toBe('unknown');
  }
});
