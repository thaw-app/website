import { wrongMethod } from '@/lib/api-errors';
import { links } from '@/lib/shared';
import { type SiteStatus, siteStatus } from '@/lib/site-status';

const patience = 3000;

async function read(): Promise<SiteStatus> {
  try {
    const response = await fetch(`${links.status}/status.json`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(patience),
    });
    return response.ok ? siteStatus(await response.json()) : 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * What the status page says, for the dot at the foot of a page. The site asks for it, so that a
 * visitor's browser talks to this site alone. An answer is kept for a minute.
 */
export async function GET() {
  return Response.json(
    { status: await read() },
    {
      headers: {
        'Cache-Control': 'public, max-age=60',
        'CDN-Cache-Control': 'public, max-age=60',
      },
    },
  );
}

export { wrongMethod as DELETE, wrongMethod as PATCH, wrongMethod as POST, wrongMethod as PUT };
