import { notFound } from 'next/navigation';
import { Fragment } from 'react';
import { Lead, PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { ProductChoice } from '@/components/product-choice';
import { changelogChoices } from '@/components/release-list';
import { inlineSpans } from '@/lib/inline-markdown';
import { punktoReleases } from '@/lib/punkto-releases';
import { longDate } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';

/** A line of Punkto's notes, with its code, bold and links drawn. */
function Inline({ text }: { text: string }) {
  return inlineSpans(text).map((span, index) => {
    const key = `${index}${span.text}`;
    if (span.kind === 'code') return <code key={key}>{span.text}</code>;
    if (span.kind === 'strong') return <strong key={key}>{span.text}</strong>;
    if (span.kind === 'link') {
      return (
        <a key={key} href={span.href}>
          {span.text}
        </a>
      );
    }
    return <Fragment key={key}>{span.text}</Fragment>;
  });
}

/**
 * Punkto's changelog among the site's, in Punkto's colour. Its releases are few and short, and
 * are kept as data rather than pages, so every one is written out as the others' newest is.
 */
export function PunktoChangelog() {
  // Until the first release there is nothing to list, and nothing that leads here.
  if (punktoReleases.length === 0) notFound();

  return (
    <PageShell tone="punkto">
      <PageHeader label={sitePages.changelog.label} title="Every release of Punkto.">
        <Lead>
          Punkto is feature complete, so after its first release, updates only fix things.
        </Lead>
        <ProductChoice label="Whose changelog" choices={changelogChoices()} current="Punkto" />
      </PageHeader>
      {punktoReleases.map((release) => (
        <article key={release.version} className="release-entry part part-latest">
          <div className="not-prose flex flex-col items-start gap-2 self-start lg:sticky lg:top-20">
            <a
              href={release.url}
              className="release-version underline-offset-8 hover:underline hover:decoration-1"
            >
              {release.version}
            </a>
            <time dateTime={release.date} className="text-sm text-fd-muted-foreground">
              {longDate(release.date)}
            </time>
            {release.prerelease && (
              <span className="text-sm text-fd-muted-foreground">Pre-release</span>
            )}
          </div>
          <div className="prose release-notes max-w-none min-w-0">
            {release.sections.map((section) => (
              <Fragment key={section.title}>
                <h2>{section.title}</h2>
                <ul>
                  {section.items.map((item) => (
                    <li key={`${item.lead ?? ''}${item.text}`}>
                      {item.lead && (
                        <strong>
                          <Inline text={item.lead} />
                        </strong>
                      )}
                      {item.lead && item.text && ' '}
                      <Inline text={item.text} />
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
          </div>
        </article>
      ))}
    </PageShell>
  );
}
