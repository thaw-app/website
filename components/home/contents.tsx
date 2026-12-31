import { IntentLink as Link } from '@/components/intent-link';
import community from '@/lib/community.json';
import { changelogRoute } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import { thawFaq } from '@/lib/thaw-faq';

/** A count read when the site was built, or nothing where it could not be read. */
const counted = (value: unknown, unit: string) =>
  typeof value === 'number' && value > 0 ? `${value.toLocaleString('en-US')} ${unit}` : undefined;

// Each page under the headline it has itself, with the line said of it where its link is
// shared, and a figure where the page counts something.
const pages = [
  { page: sitePages.features, href: '/features' },
  { page: sitePages.anatomy, href: '/anatomy' },
  {
    page: sitePages.changelog,
    href: changelogRoute,
    figure: counted(community.releases, 'releases'),
  },
  { page: sitePages.roadmap, href: '/roadmap' },
  {
    page: sitePages.community,
    href: '/community',
    figure: counted(community.world?.stargazers?.list.length, 'countries'),
  },
  { page: sitePages.trust, href: '/trust' },
  { page: sitePages.faq, href: '/faq', figure: counted(thawFaq.length, 'questions') },
];

/**
 * The rest of the site, as a magazine's contents page: the home page shows two things Thaw
 * does and says what the project holds to, and everything else has a page of its own.
 */
export function HomeContents() {
  return (
    <nav aria-label="More about Thaw" className="home-contents">
      <ul>
        {pages.map(({ page, href, figure }) => (
          <li key={href}>
            <Link href={href} className="tap">
              <span className="home-contents-label">{page.label}</span>
              <span className="home-contents-title">{page.title}</span>
              <span className="home-contents-said">
                {page.shared}
                {figure && <span className="home-contents-figure">{figure}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
