'use client';

import { useEffect, useState } from 'react';
import { type SiteStatus, siteStatus } from '@/lib/site-status';
import { useNear } from './use-near';

const said: Record<SiteStatus, string> = {
  up: 'Everything is working',
  down: 'Something is not working',
  unknown: 'Status',
};

/**
 * The name of the link to the status page, with a dot for whether everything works. The answer is
 * asked for when the foot of the page is near.
 */
export function StatusName() {
  const { stage, near } = useNear<HTMLSpanElement>();
  const [status, setStatus] = useState<SiteStatus>('unknown');

  useEffect(() => {
    if (!near) return;
    const left = new AbortController();
    fetch('/api/status', { signal: left.signal })
      .then((response) => response.json())
      .then((answer) => setStatus(siteStatus(answer)))
      // Without an answer the dot stays as it was, and the link still leads to the page.
      .catch(() => {});
    return () => left.abort();
  }, [near]);

  return (
    <>
      <span ref={stage} aria-hidden className="status-dot" data-status={status} />
      {said[status]}
    </>
  );
}
