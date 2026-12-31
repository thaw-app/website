import { IntentLink as Link } from '@/components/intent-link';

// What Thaw has none of, because it has no licence to check: each can be confirmed in the
// code, and the Trust page lists everything the app does reach.
export const thawAbsent = ['No account', 'No licence key', 'No device ID'];

/** What an app does without, on one line, leading to the page that shows what it reaches.
 * A phone has one to a line, as Thaw's home has its own (facts.tsx). */
export function HomeAbsent({
  facts = thawAbsent,
  href = '/trust',
}: {
  /** Another app's own, in place of Thaw's. */
  facts?: readonly string[];
  /** Where that app's are shown. */
  href?: string;
}) {
  return (
    <Link
      href={href}
      className="group tap flex w-fit flex-wrap items-baseline gap-x-4 gap-y-1 max-sm:flex-col max-sm:items-start! font-display text-xl font-semibold tracking-tight text-fd-foreground sm:text-2xl"
    >
      {facts.map((fact, index) => (
        <span key={fact} className="flex items-baseline gap-x-4">
          {index > 0 && (
            <span aria-hidden className="text-fd-muted-foreground max-sm:hidden">
              ·
            </span>
          )}
          <span className="underline-offset-4 group-hover:underline">{fact}</span>
        </span>
      ))}
    </Link>
  );
}
