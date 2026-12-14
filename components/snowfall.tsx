'use client';

import dynamic from 'next/dynamic';
import { type ReactNode, useEffect, useState } from 'react';
import { inChristmas } from '@/lib/season';

/** The snow, fetched only at Christmas. */
const Snow = dynamic(() => import('./snow').then((module) => module.Snow), { ssr: false });

/**
 * At Christmas (lib/season.ts), snow falls round a product's icon, in characters as the icon is
 * drawn. Out of season it is the icon alone: the snow (components/snow.tsx) is not loaded or
 * run. A flake the pointer comes near melts, as frost does on the not-found page.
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
