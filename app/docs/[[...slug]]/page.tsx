import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/notebook/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Card, Cards, getMDXComponents } from '@/components/mdx';
import { MorphArrow } from '@/components/morph-arrow';
import { nextSteps } from '@/lib/next-steps';
import { pageAlternates, pageTitle } from '@/lib/releases';
import {
  docsRoute,
  floeTabIcons,
  getPageImageUrl,
  getPageMarkdownUrl,
  productOf,
  tabTitle,
} from '@/lib/shared';
import { source } from '@/lib/source';

/** The product whose copy of a shared page is the one search engines are pointed to. */
const sharedHome = 'thaw';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  // The changelog is the site's own page (app/(home)/changelog), not a docs page.
  if (!page || page.slugs[1] === 'changelog') notFound();

  const { body: MDX, toc } = await page.data.load();
  const markdownUrl = getPageMarkdownUrl(page).url;
  const product = productOf(page.slugs);
  const next = (nextSteps[page.slugs.join('/')] ?? []).flatMap(
    (slugs) => source.getPage(slugs.split('/')) ?? [],
  );

  return (
    <>
      {/* All the room between the sidebar and the list of headings, up to a width where a
          line can still be followed back to the next one. */}
      <DocsPage
        // Headings to the third level: a fourth makes the list longer than the window.
        toc={toc.filter((heading) => heading.depth <= 3)}
        full={page.data.full}
        // A page with no headings to list gives that column back to its text.
        tableOfContent={{ enabled: toc.some((heading) => heading.depth <= 3) }}
        className="max-w-[72rem]"
      >
        {/* global.css reads this to give the page its product's colour. */}
        <span hidden data-product={page.slugs[0]} />
        {/* Where the link that skips the header lands (app/layout.tsx). */}
        <span id="content" />
        {/* The title, with what can be done with the page beside it and not on a row of its own. */}
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <DocsTitle className="text-4xl leading-[1.1] tracking-tight sm:text-5xl">
            {pageTitle(page)}
          </DocsTitle>
          <div className="flex flex-row items-center gap-2 pt-1">
            <MarkdownCopyButton markdownUrl={markdownUrl} />
            <ViewOptionsPopover
              markdownUrl={markdownUrl}
              githubUrl={
                page.data.sourceUrl ??
                (product &&
                  page.data.source &&
                  `https://github.com/${product.repo}/blob/${product.branch}/${page.data.source}`)
              }
            />
          </div>
        </div>
        {/* A synced page opens with the paragraph its description was taken from. */}
        {!page.data.source && (
          <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
        )}
        {/* No rule parts the head from the page: a little room does it. */}
        <DocsBody className="mt-4">
          <MDX
            components={getMDXComponents({
              // this allows you to link to other pages with relative file paths
              a: createRelativeLink(source, page),
            })}
          />
        </DocsBody>
        {/* Where to go from here, so a page never ends at a dead end (lib/next-steps.ts). */}
        {next.length > 0 && (
          <nav aria-labelledby="next-steps" className="mt-14">
            <h2 id="next-steps" className="section-label">
              Next steps
            </h2>
            <Cards>
              {next.map((step) => (
                <Card
                  key={step.url}
                  title={
                    <span className="flex items-center gap-1.5">
                      {pageTitle(step)} <MorphArrow />
                    </span>
                  }
                  href={step.url}
                >
                  {step.data.description}
                </Card>
              ))}
            </Cards>
          </nav>
        )}
      </DocsPage>
    </>
  );
}

// An address that was not built is not there, and is not rendered on request.
export const dynamicParams = false;

export async function generateStaticParams() {
  return source.generateParams().filter((params) => params.slug[1] !== 'changelog');
}

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: tabTitle(pageTitle(page)),
    description: page.data.description,
    // One address for the page, whichever domain it was reached on. A shared page is the
    // same under every product, so search engines are given the one copy's.
    alternates: pageAlternates(
      page.data.shared
        ? `${docsRoute}/${[sharedHome, ...page.slugs.slice(1)].join('/')}`
        : page.url,
      // The same page in Markdown, which proxy.ts serves at the page's address plus .md.
      `${page.url}.md`,
    ),
    openGraph: {
      images: getPageImageUrl(page).url,
    },
    ...(page.slugs[0] === 'floe' && { icons: floeTabIcons }),
  };
}
