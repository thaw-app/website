'use client';

import dynamic from 'next/dynamic';
import { type ReactNode, useEffect, useState } from 'react';
import { inChristmas, inNewYear } from '@/lib/season';

/** The snow, fetched only at Christmas, and the fireworks, only at New Year. */
const Snow = dynamic(() => import('./snow').then((module) => module.Snow), { ssr: false });
const Fireworks = dynamic(() => import('./fireworks').then((module) => module.Fireworks), {
  ssr: false,
});

/**
 * At Christmas (lib/season.ts), snow falls round a product's mark and name, in characters, and
 * for the two days of New Year fireworks go up there instead. Out of season it is the mark and
 * name alone: neither (components/snow.tsx, components/fireworks.tsx) is loaded or run. A flake
 * the pointer comes near melts.
 */
export function Snowfall({ children }: { children: ReactNode }) {
  const [sky, setSky] = useState<'snow' | 'fireworks' | null>(null);
  useEffect(() => {
    if (inNewYear()) setSky('fireworks');
    else if (inChristmas()) setSky('snow');
  }, []);
  return (
    <div className="relative">
      {children}
      {sky === 'snow' && <Snow />}
      {sky === 'fireworks' && <Fireworks />}
    </div>
  );
}
