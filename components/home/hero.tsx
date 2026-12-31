import { ArrowDown, Download } from 'lucide-react';
import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import { CopyCommand } from '@/components/copy-command';
import { MovingPicture } from '@/components/home/moving-picture';
import { IntentLink as Link } from '@/components/intent-link';
import { ProductFacts } from '@/components/product-facts';
import { latestStable } from '@/lib/releases';
import { compact, type ProductSlug, products } from '@/lib/shared';

/**
 * The first screen, after an artist's page in Apple Music: one picture that runs out into the
 * page, and the name in letters of its own, behind the ice or the mountains. They melt as the
 * page is scrolled. It fills the screen: what the app is at the left, how to get it at the right.
 */
export function HomeHero({
  product,
  picture,
  scene,
  letters,
  title,
  lead,
  terms,
  download,
  commands,
  proof,
}: {
  product: ProductSlug;
  picture: StaticImageData;
  /** Drawn in place of the picture and the name behind it. */
  scene?: ReactNode;
  /** The class of the face the name is set in, which has the letters of that name alone. */
  letters: string;
  title: string;
  lead: string;
  terms: string;
  download: string;
  commands: readonly string[];
  /** Numbers that say others use it, each explained on the community page. */
  proof?: readonly { value: number; unit: string }[];
}) {
  const { name } = products[product];
  const stable = latestStable(product);
  // Thaw's cover carries its title, one sentence, the two ways to get it and one line of what
  // is fetched (product-facts.tsx): the terms and the numbers are in the page's foot. Floe's is
  // the same. What a fuller cover holds is still below, for a product whose cover is not spare.
  // const spare: boolean = product === 'thaw';
  const spare: boolean = product === 'thaw' || product === 'floe';
  return (
    <section className={`home-hero home-hero-${product}`} aria-labelledby="home-title">
      {scene ?? (
        <div className="home-horizon">
          <MovingPicture
            name={product}
            picture={
              <Image
                src={picture}
                alt=""
                fill
                preload
                sizes="(max-width: 40rem) 130vw, 100vw"
                placeholder="blur"
              />
            }
          >
            <div aria-hidden className="home-sky">
              <p className={`home-name ${letters}`}>{name}</p>
            </div>
          </MovingPicture>
        </div>
      )}
      <div className="home-intro">
        <div className="flex flex-col gap-4">
          <h1 id="home-title" className="font-display">
            {title}
          </h1>
          <p className="home-lead max-w-md text-lg leading-snug text-pretty">{lead}</p>
        </div>
        <div className="home-get">
          <div className="flex flex-wrap items-center gap-3">
            <a href={download} className="home-button press">
              <Download aria-hidden className="size-4" />
              Download {name}
            </a>
            <div className="home-command">
              <CopyCommand commands={commands} />
            </div>
          </div>
          <ProductFacts product={product} />
          {!spare && <p className="max-w-lg text-fd-muted-foreground text-pretty">{terms}</p>}
          {!spare && proof && proof.length > 0 && (
            <Link href="/community" className="home-proof tap">
              {proof.map(({ value, unit }) => (
                <span key={unit}>
                  <strong>{compact.format(value)}</strong> {unit}
                </span>
              ))}
            </Link>
          )}
        </div>
        {!spare && (
          <div className="home-links">
            <a href="#features" className="tap">
              Features <ArrowDown aria-hidden className="size-4" />
            </a>
            {product !== 'thaw' && (
              <a href="#try" className="tap">
                Try it in your browser <ArrowDown aria-hidden className="size-4" />
              </a>
            )}
            {stable && (
              <Link
                href={`${product === 'thaw' ? '/changelog' : `/changelog/${product}`}/${stable.tag}`}
                className="tap home-release"
              >
                <span className="text-fd-muted-foreground">Latest release</span> {name} {stable.tag}
                <span className="link ml-2">What’s new</span>
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
