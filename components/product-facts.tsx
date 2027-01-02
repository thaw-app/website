import { Fragment } from 'react';
import { IntentLink as Link } from '@/components/intent-link';
import { latestStable } from '@/lib/releases';
import { docsRoute, type ProductSlug, products } from '@/lib/shared';

// What each product's download is for, in the words its own pages use, and where that is said
// at length. Thaw 3 is the one the button fetches; Thaw 2 is for macOS 15 and 26.
const runsOn: Record<ProductSlug, { text: string; href?: string }> = {
  thaw: { text: 'macOS 15 to 27', href: `${docsRoute}/thaw/versions` },
  floe: { text: 'macOS 26 or later' },
};

/**
 * What a download button fetches, in one line under it, as Punkto's page has: the version, the
 * size of its disk image, the macOS it is for, what it costs and its licence. The version and the
 * size are the newest stable release's, so a release updates the line.
 */
export function ProductFacts({ product }: { product: ProductSlug }) {
  const stable = latestStable(product);
  const system = runsOn[product];
  const facts = [
    stable && { text: `v${stable.tag}` },
    stable?.size && { text: `${(stable.size / 1_000_000).toFixed(1)} MB download` },
    system,
    { text: 'free' },
    { text: products[product].license },
  ].filter((fact) => !!fact);
  return (
    // Wraps between facts, never inside one.
    <p className="product-facts">
      {facts.map(({ text, href }, at) => (
        <Fragment key={text}>
          {at > 0 && ' · '}
          {href ? (
            <Link href={href} className="tap whitespace-nowrap underline-offset-4 hover:underline">
              {text}
            </Link>
          ) : (
            <span className="whitespace-nowrap">{text}</span>
          )}
        </Fragment>
      ))}
    </p>
  );
}
