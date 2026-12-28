import Link from 'next/link';
import { FooterArt } from '@/components/footer-art';
import { Frost } from '@/components/frost-lazy';
import { Lead, PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { SiteFooter } from '@/components/site-footer';
import { SiteFrame } from '@/components/site-frame';
import { docsRoute } from '@/lib/shared';

export const metadata = { title: 'Not found' };

/** For an address that is no page: say so, and offer the places most people wanted. */
export default function NotFound() {
  return (
    <SiteFrame>
      <PageShell plain>
        {/* Frost on the ground behind the words, which melts where the pointer goes. */}
        <Frost />
        <PageHeader label="404" title="There is no page at this address." bare className="relative">
          <Lead>It may have moved, or the link that brought you here was mistyped.</Lead>
          <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-2">
            <li>
              <Link href="/" className="tap link">
                Home
              </Link>
            </li>
            <li>
              <Link href={`${docsRoute}/thaw`} className="tap link">
                Thaw documentation
              </Link>
            </li>
            <li>
              <Link href={'/changelog'} className="tap link">
                Changelog
              </Link>
            </li>
            <li>
              <Link href={`${docsRoute}/thaw/frequent-issues`} className="tap link">
                Frequent issues
              </Link>
            </li>
          </ul>
        </PageHeader>
      </PageShell>
      <FooterArt />
      <SiteFooter drawn />
    </SiteFrame>
  );
}
