'use client';

import type * as PageTree from 'fumadocs-core/page-tree';
import { useTreeContext } from 'fumadocs-ui/contexts/tree';
import { ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { type ComponentProps, useEffect, useRef, useState } from 'react';
import { IntentLink as Link } from '@/components/intent-link';
import { ProductName, ProductPages } from './product-switcher';

/** The headings of the docs being read (lib/docs-tabs.ts), as the header's own links. */
export function DocsTabs() {
  const { root, full } = useTreeContext();
  const product = full.children.find(
    (node): node is PageTree.Folder =>
      node.type === 'folder' && node.children.some((tab) => tab.$id === root.$id),
  );
  if (!product) return <ProductPages inDocs />;
  return (
    <nav aria-label="Docs" className="docs-tabs">
      {product.children.map((tab) => {
        const first =
          tab.type === 'folder' && tab.children.find((node) => node.type === 'page')?.url;
        return first ? (
          <Link key={tab.$id} href={first} data-active={tab.$id === root.$id}>
            {tab.name}
          </Link>
        ) : null;
      })}
    </nav>
  );
}

/**
 * The name in the docs' header, which holds the site's pages as Thaw holds hidden items: resting
 * the pointer on it brings them out in a bar underneath, over the page. The arrow does the same
 * for a finger or the keyboard. On a phone they are in the menu.
 */
export function DocsName(props: ComponentProps<'a'>) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const box = useRef<HTMLDivElement>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: another page closes it.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPress = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [open]);

  // A moment's wait each way, so passing over it opens nothing and a slip does not close it.
  const soon = (next: boolean, wait: number) => (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), wait);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the button in it does the same.
    <div
      ref={box}
      className="docs-name"
      data-open={open}
      onPointerEnter={soon(true, 90)}
      onPointerLeave={soon(false, 220)}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <ProductName {...props} />
      <button
        type="button"
        aria-label="Pages of the site"
        aria-expanded={open}
        aria-controls="docs-site-bar"
        onClick={() => {
          clearTimeout(timer.current);
          setOpen(!open);
        }}
      >
        <ChevronDown aria-hidden className="size-3.5" />
      </button>
      <div id="docs-site-bar" className="docs-site-bar" inert={!open}>
        <nav aria-label="Site">
          <ProductPages inDocs />
        </nav>
      </div>
    </div>
  );
}

/** The docs' title as the layout asks for it: a function it calls with the link's props. */
export function docsTitle(props: ComponentProps<'a'>) {
  return <DocsName {...props} />;
}
