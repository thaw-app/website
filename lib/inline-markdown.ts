/** A span of a line of notes: text as written, or one of the three things the notes mark up. */
export type InlineSpan =
  { kind: 'text' | 'code' | 'strong'; text: string } | { kind: 'link'; text: string; href: string };

/**
 * A line of release notes as its spans: code, bold and links, and nothing else the notes use.
 * Only a whole span is taken as one, so an unclosed ` or ** stays text as written.
 */
export function inlineSpans(text: string): InlineSpan[] {
  return text
    .split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/)
    .filter(Boolean)
    .map((part): InlineSpan => {
      if (/^`[^`]+`$/.test(part)) return { kind: 'code', text: part.slice(1, -1) };
      if (/^\*\*[^*]+\*\*$/.test(part)) return { kind: 'strong', text: part.slice(2, -2) };
      const anchor = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (anchor) return { kind: 'link', text: anchor[1], href: anchor[2] };
      return { kind: 'text', text: part };
    });
}
