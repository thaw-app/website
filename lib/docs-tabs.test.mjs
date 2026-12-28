import { expect, test } from 'bun:test';
import { withTabs } from './docs-tabs';

const page = (name) => ({ type: 'page', name, url: `/docs/app/${name}` });

test('each heading becomes a tab with its pages, and the pages ahead of them open the first', () => {
  const tree = withTabs({
    name: 'Docs',
    children: [
      {
        type: 'folder',
        $id: 'app',
        name: 'App',
        root: true,
        children: [
          page('index'),
          { type: 'separator', name: 'Get started' },
          page('install'),
          { type: 'separator', name: 'Develop' },
          page('build'),
        ],
      },
    ],
  });
  const [app] = tree.children;
  expect(app.root).toBe('product');
  expect(app.children).toEqual([
    {
      type: 'folder',
      $id: 'app:get-started',
      name: 'Get started',
      root: true,
      children: [page('index'), page('install')],
    },
    { type: 'folder', $id: 'app:develop', name: 'Develop', root: true, children: [page('build')] },
  ]);
});
