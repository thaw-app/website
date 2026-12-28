import type { Theme } from '@pierre/highlights/core';

/**
 * How code is coloured: in the site's own colours, which are the product's accent on
 * neutral ground (DESIGN.md: no other hues). Every colour here is the end of a CSS
 * variable's name (`keyword` is `--code-keyword`), set per theme and per product in
 * global.css, so Floe's docs colour their code in Floe's blue and a change of theme needs
 * no second set of colours here. Text that is none of these is `--code-foreground`.
 */
export const codeTheme: Theme = {
  name: 'site',
  appearance: 'light',
  cssVariables: { prefix: '--code-' },
  style: {
    'editor.foreground': 'foreground',
    'editor.background': 'ground',
    syntax: {
      comment: { color: 'comment', font_style: 'italic' },
      keyword: 'keyword',
      string: 'string',
      number: 'keyword',
      boolean: 'keyword',
      'constant.builtin': 'keyword',
      punctuation: 'quiet',
      operator: 'quiet',
      'keyword.operator': 'quiet',
    },
  },
};
