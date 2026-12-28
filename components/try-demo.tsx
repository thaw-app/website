'use client';

import type { StaticImageData } from 'next/image';
import { useState } from 'react';
import { Choice } from '@/components/choice';
import type { ThawPane } from '@/components/desktop/thaw-window';
import { DesktopLazy } from '@/components/desktop-lazy';
import type { ProductSlug } from '@/lib/shared';

const modes: { id: 'simple' | 'all'; label: string }[] = [
  { id: 'simple', label: 'Simple' },
  { id: 'all', label: 'All Settings' },
];

/**
 * The demo under what there is to try in it. Thaw's has the choice its own settings give, of
 * one page of essentials or every page, which the window's own switch and button change too.
 */
export function TryDemo({
  product,
  things,
  wallpaper,
  pane,
}: {
  product: ProductSlug;
  things: string[];
  wallpaper?: StaticImageData;
  pane?: ThawPane;
}) {
  const [simple, setSimple] = useState(false);
  const chooses = product === 'thaw';
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 max-sm:hidden">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <p className="text-sm text-fd-muted-foreground">Things to try</p>
          <ul className="flex flex-wrap gap-x-8 gap-y-2">
            {things.map((thing) => (
              <li key={thing}>{thing}</li>
            ))}
          </ul>
        </div>
        {chooses && (
          <div className="flex items-center gap-3">
            <p className="text-sm text-fd-muted-foreground">Settings</p>
            <Choice
              legend="How much of Thaw’s settings to show"
              options={modes}
              value={simple ? 'simple' : 'all'}
              onChange={(id) => setSimple(id === 'simple')}
            />
          </div>
        )}
      </div>
      <DesktopLazy
        product={product}
        wallpaper={wallpaper}
        pane={pane}
        simple={chooses ? simple : undefined}
        onSimple={setSimple}
      />
    </>
  );
}
