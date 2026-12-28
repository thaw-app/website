import type { ProductSlug } from '@/lib/shared';

/**
 * Whose trust center a page is. Punkto has one too, though it has no docs of its own, and so
 * does this website, which is trusted with other things than an app is.
 */
export type TrustProduct = ProductSlug | 'punkto' | 'website';

/** Each one's page, in the order the trust center offers them. */
export const trustPages: { product: TrustProduct; name: string; href: string }[] = [
  { product: 'thaw', name: 'Thaw', href: '/trust' },
  { product: 'punkto', name: 'Punkto', href: '/trust/punkto' },
  { product: 'floe', name: 'Floe', href: '/floe/trust' },
  { product: 'website', name: 'Website', href: '/trust/website' },
];

export const trustHref = (product: TrustProduct) =>
  trustPages.find((page) => page.product === product)?.href ?? '/trust';

/**
 * Where a link into the one page all three shared now leads: /trust#floe is Floe's page, and
 * /trust#thaw-network is the network part of Thaw's. Floe's Privacy page opens the first of
 * those, so it has to keep arriving. The website was a part of every page (/trust#website).
 * Nothing for a part that is still where the link says.
 */
export function movedTrustHash(path: string, hash: string): string | undefined {
  const [, product, part] = /^#(thaw|punkto|floe|website)(?:-([a-z]+))?$/.exec(hash) ?? [];
  if (!product) return;
  const href = trustHref(product as TrustProduct);
  if (!part) return href === path ? undefined : href;
  return `${href}#${part}`;
}
