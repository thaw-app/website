// Punkto's changelog, from its punkto- releases in Thaw's repo.
import { expect, test } from 'bun:test';
import { parseNotes, punktoChanges } from './punkto.mjs';

const release = (fields) => ({
  tag_name: 'punkto-0.1.0',
  published_at: '2026-12-10T18:00:00Z',
  html_url: 'https://github.com/thaw-app/Thaw/releases/tag/punkto-0.1.0',
  body: '',
  draft: false,
  prerelease: false,
  ...fields,
});

test("only Punkto's published releases are listed, newest first", () => {
  const changes = punktoChanges([
    release({ tag_name: '3.0.0-rc.3' }),
    release({ tag_name: 'punkto-0.1.0' }),
    release({ tag_name: 'punkto-0.1.1', published_at: '2026-12-20T09:00:00Z' }),
    release({ tag_name: 'punkto-0.1.2', draft: true, published_at: null }),
  ]);
  expect(changes.map((change) => change.version)).toEqual(['0.1.1', '0.1.0']);
  expect(changes[0].date).toBe('2026-12-20');
});

test('releases on the same day keep their order, and each carries its DMG', () => {
  const dmg = (tag, size) => ({
    name: 'Punkto.dmg',
    size,
    browser_download_url: `https://github.com/thaw-app/Thaw/releases/download/${tag}/Punkto.dmg`,
  });
  const changes = punktoChanges([
    release({ published_at: '2026-12-05T08:00:00Z', assets: [dmg('punkto-0.1.0', 1)] }),
    release({
      tag_name: 'punkto-0.1.1',
      published_at: '2026-12-05T17:00:00Z',
      assets: [{ name: 'Punkto_punkto-0.1.1.zip', size: 9 }, dmg('punkto-0.1.1', 2)],
    }),
    release({ tag_name: 'punkto-0.0.9', published_at: '2026-12-01T00:00:00Z' }),
  ]);
  expect(changes.map((change) => change.version)).toEqual(['0.1.1', '0.1.0', '0.0.9']);
  expect(changes[0]).toMatchObject({
    download: 'https://github.com/thaw-app/Thaw/releases/download/punkto-0.1.1/Punkto.dmg',
    size: 2,
  });
  expect(changes[2].download).toBeUndefined();
});

test('the notes become sections of items, with their bold leads apart', () => {
  const sections = parseNotes(
    [
      '**macOS 27 and later · Build 3**',
      '',
      '### New',
      '',
      '- **The panel can list apps as icons,** left to right in menu bar order.',
      '- **Punkto updates itself,** checking automatically',
      '  if you agree.',
      '',
      '### Fixed',
      '',
      '- `punkto://bar` opens the Punkto Bar.',
      '',
      '### Known issues',
    ].join('\n'),
  );
  expect(sections).toEqual([
    {
      title: 'New',
      items: [
        { lead: 'The panel can list apps as icons,', text: 'left to right in menu bar order.' },
        { lead: 'Punkto updates itself,', text: 'checking automatically if you agree.' },
      ],
    },
    { title: 'Fixed', items: [{ text: '`punkto://bar` opens the Punkto Bar.' }] },
  ]);
});

test("the changelog's own heading for the release is not a section", () => {
  expect(parseNotes('## [punkto-0.1.0] - 2026-12-02\n\n### New\n\n- One.')).toEqual([
    { title: 'New', items: [{ text: 'One.' }] },
  ]);
});
