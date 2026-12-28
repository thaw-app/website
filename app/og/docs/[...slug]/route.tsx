import { notFound } from 'next/navigation';
import { shareImage } from '@/lib/og';
import { pageTitle } from '@/lib/releases';
import { getPageImageUrl } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { source } from '@/lib/source';

export const revalidate = false;
// An address that was not built is not there, and is not rendered on request.
export const dynamicParams = false;

export async function GET(_req: Request, { params }: RouteContext<'/og/docs/[...slug]'>) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  return shareImage({
    title: pageTitle(page),
    description: page.data.description,
    tone: page.slugs[0] === 'floe' ? 'floe' : 'thaw',
    // A release is a page of the changelog, which is not part of the docs.
    label: (page.slugs[1] === 'changelog' ? sitePages.changelog : sitePages.docs).label,
  });
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImageUrl(page).segments,
  }));
}
