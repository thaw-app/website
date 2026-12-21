// The trust page reads the docs by their headings, so how a section is found and cut up is
// pinned here against Markdown shaped like the docs'.
import { expect, test } from 'bun:test';
import {
  anchorOf,
  cellsOf,
  chosenPart,
  itemsOf,
  paragraphsOf,
  sectionOf,
  servicesFrom,
  tableOf,
} from './trust.mjs';

const doc = `## Accessibility

Thaw needs it.

### macOS 27.3 and later

From macOS 27.3, it is granted elsewhere.

1. Click **OK**.
2. Enter your password.

\`\`\`sh
# not a heading
tccutil reset Accessibility com.stonerl.Thaw
\`\`\`

## 6. Residual risks

1. **Extensions aren’t contained.** An extension can read your files.
2. Update delivery depends on a GitHub Pages path. The appcast is served from
   \`github.io\`.

   A second paragraph of the same item.

## 7. Evidence pointers
`;

test('a section runs to the next heading of its level, past code and headings under it', () => {
  const section = sectionOf(doc, 'Accessibility');
  expect(section.heading).toBe('Accessibility');
  expect(section.body).toContain('### macOS 27.3 and later');
  expect(section.body).toContain('tccutil reset');
  expect(section.body).not.toContain('Residual risks');
  expect(sectionOf(doc, 'macOS 27.3 and later').body).not.toContain('Residual');
});

test('a numbered heading is found by its words, and keeps its number in the anchor', () => {
  const section = sectionOf(doc, 'Residual risks');
  expect(section.heading).toBe('6. Residual risks');
  expect(anchorOf(section.heading)).toBe('6-residual-risks');
  expect(anchorOf('macOS 27.3 and later')).toBe('macos-273-and-later');
  expect(sectionOf(doc, 'Not there')).toBeNull();
});

test('a list item is cut to its bold opening, or else its first sentence', () => {
  expect(itemsOf(sectionOf(doc, 'Residual risks').body)).toEqual([
    'Extensions aren’t contained.',
    'Update delivery depends on a GitHub Pages path.',
  ]);
});

test('paragraphs leave out lists, code and what is indented under a list item', () => {
  expect(paragraphsOf(sectionOf(doc, 'macOS 27.3 and later').body)).toEqual([
    'From macOS 27.3, it is granted elsewhere.',
  ]);
  expect(paragraphsOf(sectionOf(doc, 'Residual risks').body)).toEqual([]);
});

test('a table row is named by the column asked for, the others kept under their headers', () => {
  const table = `| Address | Why |
| --- | --- |
| \`a.example\`, \`b|c\` | Updates |`;
  expect(cellsOf('| `a|b` | two |')).toEqual(['`a|b`', 'two']);
  expect(tableOf(table, 1)).toEqual([
    { term: 'Updates', details: [{ label: 'Address', value: '`a.example`, `b|c`' }] },
  ]);
  expect(tableOf('no table here')).toEqual([]);
});

test('a table is the first one in its section, not every table run together', () => {
  const two =
    '| A | B |\n| --- | --- |\n| one | 1 |\n\ntext\n\n| C | D |\n| --- | --- |\n| two | 2 |';
  expect(tableOf(two).map((row) => row.term)).toEqual(['one']);
});

test('a section without what the page draws from keeps the last copy, marked stale', () => {
  const where = { page: 'assurance-case', heading: 'Residual risks', needs: 'items' };
  const before = { anchor: '6-residual-risks', items: ['An old risk.'] };
  const warn = console.warn;
  console.warn = () => {};
  try {
    expect(chosenPart({ anchor: 'x', items: ['New.'] }, before, where, 'thaw')).toEqual({
      anchor: 'x',
      items: ['New.'],
    });
    expect(chosenPart({ anchor: 'x', paragraphs: ['Prose now.'] }, before, where, 'thaw')).toEqual({
      ...before,
      stale: true,
    });
    expect(chosenPart(null, before, where, 'thaw')).toEqual({ ...before, stale: true });
    expect(chosenPart(null, { anchor: 'y', paragraphs: ['p'] }, where, 'thaw')).toBeUndefined();
  } finally {
    console.warn = warn;
  }
});

test('the services come only from the table with their columns, and every row whole', () => {
  const readme = `| Other | Table |
| --- | --- |
| a | b |

| Folder | Address | What it does |
| --- | --- | --- |
| [\`updates\`](updates) | \`updates.thaw.run\` | Redirects update checks |`;
  expect(servicesFrom(readme)).toEqual([
    {
      address: '`updates.thaw.run`',
      does: 'Redirects update checks',
      code: 'https://github.com/thaw-app/backend/tree/main/updates',
    },
  ]);
  expect(() => servicesFrom('| Other | Table |\n| --- | --- |\n| a | b |')).toThrow();
  expect(() =>
    servicesFrom(
      '| Folder | Address | What it does |\n| --- | --- | --- |\n| [`x`](x) | `x.run` |  |',
    ),
  ).toThrow();
});
