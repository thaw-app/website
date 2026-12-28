import type * as PageTree from 'fumadocs-core/page-tree';
import { slug } from './format.mjs';

/**
 * The docs' page tree with each heading of a product's sidebar as a folder of its own, which the
 * layout draws as a tab: the headings go in the header, and the sidebar lists one's pages. The
 * pages ahead of the first heading open the first tab. Only the layout reads this: the files,
 * their addresses and llms.txt keep the one list in each product's meta.json.
 */
export function withTabs(tree: PageTree.Root): PageTree.Root {
  return {
    ...tree,
    children: tree.children.map((product) => {
      if (product.type !== 'folder') return product;
      const ahead: PageTree.Node[] = [];
      const tabs: PageTree.Folder[] = [];
      for (const node of product.children) {
        if (node.type === 'separator') {
          tabs.push({
            type: 'folder',
            $id: `${product.$id}:${slug(String(node.name))}`,
            name: node.name,
            root: true,
            children: tabs.length === 0 ? ahead : [],
          });
        } else {
          (tabs.at(-1)?.children ?? ahead).push(node);
        }
      }
      if (tabs.length === 0) return product;
      // A root named by a word is a choice apart from the tabs: which product's docs these are.
      return { ...product, root: 'product', children: tabs };
    }),
  };
}
