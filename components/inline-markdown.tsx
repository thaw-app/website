import type { ReactNode } from 'react';
import { IntentLink as Link } from '@/components/intent-link';

// What a line from the docs uses inside itself: `code`, **bold** and [links](…). The text is
// the project's own docs, read when the site is built, and is drawn as elements, never as HTML.
const marks = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;

export function InlineMarkdown({ children }: { children: string }) {
  const parts: ReactNode[] = [];
  let at = 0;
  for (const match of children.matchAll(marks)) {
    const [mark] = match;
    const index = match.index ?? 0;
    if (index > at) parts.push(children.slice(at, index));
    if (mark.startsWith('`')) {
      parts.push(
        <code key={index} className="[overflow-wrap:anywhere]">
          {mark.slice(1, -1)}
        </code>,
      );
    } else if (mark.startsWith('**')) {
      parts.push(
        <strong key={index} className="font-medium text-fd-foreground">
          {mark.slice(2, -2)}
        </strong>,
      );
    } else {
      const [, text, href] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(mark) ?? [];
      parts.push(
        href.startsWith('/') ? (
          <Link key={index} href={href} className="tap link">
            {text}
          </Link>
        ) : (
          <a key={index} href={href} className="tap link">
            {text}
          </a>
        ),
      );
    }
    at = index + mark.length;
  }
  if (at < children.length) parts.push(children.slice(at));
  return <>{parts}</>;
}
