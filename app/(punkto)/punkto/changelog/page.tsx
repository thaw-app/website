import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Fragment, type ReactNode } from 'react';
import { longDate } from '@/lib/format.mjs';
import releases from '@/lib/punkto-releases.json';
import { pageAlternates } from '@/lib/releases';
import { hasChangelog, link, PunktoFrame } from '../frame';

export const metadata: Metadata = {
  title: { absolute: 'Punkto changelog' },
  description: 'What changed in each Punkto release.',
  alternates: pageAlternates('/punkto/changelog'),
};

// Its punkto- releases in Thaw's repo, newest first, kept by the sync (scripts/sync/punkto.mjs).
type Change = {
  version: string;
  date: string;
  url: string;
  prerelease?: boolean;
  sections: { title: string; items: { lead?: string; text: string }[] }[];
};
const changes: Change[] = releases;

/** The notes' inline markdown: code, bold and links, and nothing else they use. */
function inline(text: string): ReactNode[] {
  return text
    .split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/)
    .filter(Boolean)
    .map((part, i) => {
      const key = `${i}${part}`;
      // Only a whole span is drawn as one; an unclosed ` or ** stays text as written.
      if (/^`[^`]+`$/.test(part)) {
        return (
          <code key={key} className="font-mono text-[0.85em] text-(--punkto-strong)">
            {part.slice(1, -1)}
          </code>
        );
      }
      if (/^\*\*[^*]+\*\*$/.test(part)) {
        return (
          <strong key={key} className="font-normal text-(--punkto-strong)">
            {part.slice(2, -2)}
          </strong>
        );
      }
      const anchor = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (anchor) {
        return (
          <a key={key} href={anchor[2]} className={link}>
            {anchor[1]}
          </a>
        );
      }
      return <Fragment key={key}>{part}</Fragment>;
    });
}

export default function PunktoChangelog() {
  // Until the first release there is nothing to list, and no tab that leads here.
  if (!hasChangelog) notFound();

  return (
    <PunktoFrame current="/punkto/changelog">
      <h1 className="mb-6 text-[1.6rem] leading-tight font-normal tracking-[-0.025em] text-(--punkto-strong)">
        Changelog
      </h1>
      <p className="text-(--punkto-muted)">
        Punkto is feature complete, so after its first release, updates only fix things.
      </p>

      {changes.map((change) => (
        <article
          key={change.version}
          aria-labelledby={`v${change.version}`}
          className="mt-14 border-t border-(--punkto-rule) pt-8 text-(--punkto-muted)"
        >
          <h2
            id={`v${change.version}`}
            className="font-mono text-[0.82rem] leading-relaxed font-normal"
          >
            <a href={change.url} className={`text-(--punkto-strong) ${link}`}>
              v{change.version}
            </a>
            {' · '}
            <time dateTime={change.date}>{longDate(change.date)}</time>
            {change.prerelease && ' · pre-release'}
          </h2>
          {change.sections.map((section) => (
            <section key={section.title} className="mt-6">
              <h3 className="mb-2 text-base font-normal text-(--punkto-strong)">{section.title}</h3>
              <ul className="grid gap-3">
                {section.items.map((item) => (
                  <li key={`${item.lead ?? ''}${item.text}`}>
                    {item.lead && (
                      <span className="text-(--punkto-strong)">{inline(item.lead)} </span>
                    )}
                    {inline(item.text)}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </article>
      ))}
    </PunktoFrame>
  );
}
