// The trust page reads the docs by their headings, so how a section is found and cut up is
// pinned here against Markdown shaped like the docs'.
import { expect, test } from 'bun:test';
import { anchorOf, cellsOf, itemsOf, paragraphsOf, sectionOf, tableOf } from './trust.mjs';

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
