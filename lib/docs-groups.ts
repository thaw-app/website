import type * as PageTree from 'fumadocs-core/page-tree';
import { type ProductSlug, products } from '@/lib/shared';
import { source } from '@/lib/source';

export interface DocsLink {
  title: string;
  url: string;
  description?: string;
}

export interface DocsGroup {
  heading: string;
  pages: DocsLink[];
}

/** How many pages are under a part of the sidebar, a folder's own first page among them. */
function pagesIn(nodes: PageTree.Node[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.type === 'page') count += 1;
    if (node.type === 'folder') count += (node.index ? 1 : 0) + pagesIn(node.children);
  }
  return count;
}

/** A page of the sidebar as a link. A folder is its own first page: what is in it is one click on. */
function linkOf(node: PageTree.Node): DocsLink | undefined {
  const item = node.type === 'folder' ? node.index : node.type === 'page' ? node : undefined;
  if (!item) return undefined;
  const page = source.getNodePage(item);
  return {
    title: page?.data.title ?? String(item.name),
    url: item.url,
    description: page?.data.description,
  };
}

/**
 * A product's docs as its sidebar has them (its meta.json): the page that opens them, then
 * each heading with the pages under it. The docs' front page (/docs) is drawn from this, so a
 * page added to the docs is on it without being written there.
 */
export function docsGroups(slug: ProductSlug) {
  const root = source
    .getPageTree()
    .children.find((node): node is PageTree.Folder => node.type === 'folder' && node.$id === slug);
  const groups: DocsGroup[] = [];
  let index: DocsLink | undefined;
  for (const node of root?.children ?? []) {
    if (node.type === 'separator') {
      groups.push({ heading: String(node.name ?? ''), pages: [] });
      continue;
    }
    const link = linkOf(node);
    if (!link) continue;
    const group = groups.at(-1);
    if (group) group.pages.push(link);
    else index ??= link;
  }
  return {
    name: products[slug].name,
    count: pagesIn(root?.children ?? []),
    index,
    groups: groups.filter((group) => group.pages.length > 0),
  };
}

/** What is about the products and is not in their docs: the site's own pages. */
export const moreDocs: DocsGroup[] = [
  {
    heading: 'Changelogs',
    pages: [
      { title: 'Thaw changelog', url: '/changelog' },
      { title: 'Floe changelog', url: '/changelog/floe' },
      { title: 'Punkto changelog', url: '/changelog/punkto' },
    ],
  },
  {
    heading: 'Roadmaps',
    pages: [
      { title: 'Thaw roadmap', url: '/roadmap' },
      { title: 'Floe roadmap', url: '/floe/roadmap' },
      { title: 'ThawUI roadmap', url: '/roadmap/thawui' },
    ],
  },
  {
    heading: 'Trust and answers',
    pages: [
      { title: 'Thaw trust center', url: '/trust' },
      { title: 'Floe trust center', url: '/floe/trust' },
      { title: 'Punkto trust center', url: '/trust/punkto' },
      { title: 'Frequently asked questions', url: '/faq' },
    ],
  },
];
