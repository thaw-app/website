'use client';

import dynamic from 'next/dynamic';

// The 404 page's root not-found goes into every route's first load, so what it draws is
// fetched after the page instead. It draws on a canvas once scripts run, so the server HTML
// has nothing to lose.
export const Frost = dynamic(() => import('./frost').then((module) => module.Frost), {
  ssr: false,
});
