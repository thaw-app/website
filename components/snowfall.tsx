'use client';

import dynamic from 'next/dynamic';
import { type ReactNode, useEffect, useState } from 'react';
import { inChristmas } from '@/lib/season';

/** The snow, fetched only at Christmas. */
const Snow = dynamic(() => import('./snow').then((module) => module.Snow), { ssr: false });

/**
 * At Christmas (lib/season.ts), snow falls round a product's mark and name, in characters.
 * Out of season it is the mark and name alone: the snow (components/snow.tsx) is not loaded or
 * run. A flake the pointer comes near melts.
 */
export function Snowfall({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState(false);
  useEffect(() => setSeason(inChristmas()), []);
  return (
    <div className="relative">
      {children}
      {season && <Snow />}
    </div>
  );
}
