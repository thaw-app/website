/** Whether everything the status page checks works, or `unknown` when it cannot tell. */
export type SiteStatus = 'up' | 'down' | 'unknown';

/** The status in an answer of /api/status, or of the status page's own /status.json. */
export function siteStatus(answer: unknown): SiteStatus {
  const status = (answer as { status?: unknown } | null)?.status;
  return status === 'up' || status === 'down' ? status : 'unknown';
}
