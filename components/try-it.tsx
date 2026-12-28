import { Heading } from 'fumadocs-ui/components/heading';
import type { StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import type { ThawPane } from '@/components/desktop/thaw-window';
import { TryDemo } from '@/components/try-demo';
import type { ProductSlug } from '@/lib/shared';

/**
 * Under the page itself: the app, rebuilt in the browser, to use before installing. It
 * needs the full width, so it is not in the columns above.
 */
export function TryIt({
  product,
  things,
  phone,
  wallpaper,
  pane,
  children,
}: {
  /** Whose window the desktop opens on. */
  product: ProductSlug;
  /** Three things to do in it, said as shortly as they can be. */
  things: string[];
  /** What a phone is told, which gets a picture and not the demo. */
  phone: string;
  /** A photograph for the desktop, in place of its own two. */
  wallpaper?: StaticImageData;
  /** The pane Thaw's settings open on, where it is not General. */
  pane?: ThawPane;
  /** One line under the demo, for whoever it was too much for. */
  children?: ReactNode;
}) {
  return (
    <section className="border-t px-(--page-inset) py-14">
      {/* As wide as the window allows, up to the real width of that screen. */}
      <div className="mx-auto flex w-full max-w-[1512px] flex-col gap-6">
        {/* The section answers to #try by its heading, which can be linked to like any other. */}
        <Heading
          as="h2"
          id="try"
          data-reveal="lines"
          className="scroll-mt-20 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
        >
          Try it before you install it.
        </Heading>
        {/* A phone is too small to work the controls, so there it is a picture and says so. */}
        <p className="text-lg text-fd-muted-foreground text-pretty sm:hidden">{phone}</p>
        <TryDemo product={product} things={things} wallpaper={wallpaper} pane={pane} />
        {children && <p className="text-lg text-fd-muted-foreground text-pretty">{children}</p>}
      </div>
    </section>
  );
}
