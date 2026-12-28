'use client';

import { useEffect } from 'react';
import { movedTrustHash } from '@/lib/trust-pages';

/**
 * Sends a link into the page the three apps shared on to the app's own page
 * (lib/trust-pages.ts). And whoever arrives asking what Verified means finds the meanings
 * open, which are otherwise folded under the values.
 */
export function TrustHash() {
  useEffect(() => {
    const { pathname, hash } = window.location;
    const moved = movedTrustHash(pathname, hash);
    if (moved) window.location.replace(moved);
    else if (hash === '#verified')
      document.querySelector('#verified details')?.setAttribute('open', '');
  }, []);
  return null;
}
