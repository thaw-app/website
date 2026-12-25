import { Heading } from 'fumadocs-ui/components/heading';
import { DesktopLazy } from '@/components/desktop-lazy';
import type { ProductSlug } from '@/lib/shared';

/**
 * Under the page itself: the app, rebuilt in the browser, to use before installing. It
 * needs the full width, so it is not in the columns above.
 */
export function TryIt({
  product,
  things,
  phone,
}: {
  /** Whose window the desktop opens on. */
  product: ProductSlug;
  /** Three things to do in it, said as shortly as they can be. */
  things: string[];
  /** What a phone is told, which gets a picture and not the demo. */
  phone: string;
}) {
  return (
    <section className="border-t px-(--page-inset) py-14">
      {/* As wide as the window allows, up to the real width of that screen. */}
      <div className="mx-auto flex w-full max-w-[1512px] flex-col gap-6">
        {/* The section answers to #try by its heading, which can be linked to like any other. */}
        <Heading
          as="h2"
          id="try"
          className="scroll-mt-20 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          Try it before you install it.
        </Heading>
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2 max-sm:hidden">
          <p className="text-sm text-fd-muted-foreground">Things to try</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {things.map((thing) => (
              <li key={thing}>{thing}</li>
            ))}
          </ul>
        </div>
        {/* A phone is too small to work the controls, so there it is a picture and says so. */}
        <p className="text-lg text-fd-muted-foreground text-pretty sm:hidden">{phone}</p>
        <DesktopLazy product={product} />
      </div>
    </section>
  );
}
