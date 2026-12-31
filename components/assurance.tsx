import { Heading } from 'fumadocs-ui/components/heading';
import { IntentLink as Link } from '@/components/intent-link';
import { WaitForView } from '@/components/wait-for-view';
import community from '@/lib/community.json';
import { compact } from '@/lib/shared';
import { type Verified, verifiedFrom } from '@/lib/verified';

// What outside bodies have verified about how Thaw is built and released.
const verified = verifiedFrom(community.assurance);

/** The counts from a product's community file that sit under its values. */
export const countsFrom = (
  counts: Record<'stars' | 'downloads' | 'contributors' | 'releases', number>,
) =>
  [
    { value: counts.stars, label: 'GitHub stars' },
    { value: counts.downloads, label: 'downloads' },
    { value: counts.contributors, label: 'contributors' },
    { value: counts.releases, label: 'releases' },
  ].filter((entry) => typeof entry.value === 'number');

/**
 * How a project is run, small enough to read in passing: what has been independently
 * verified about its releases, and how many people use and build it. The trust center
 * explains each one.
 */
export function VerifiedBlock({
  values,
  numbers,
  communityHref,
  meaningsHref,
}: {
  values: Verified[];
  numbers: ReturnType<typeof countsFrom>;
  communityHref: string;
  meaningsHref: string;
}) {
  const stepped = values.length === 5;
  return (
    <>
      {/* The ways further in are on the heading's own line, and not a row under the values. */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <Heading as="h2" id="verified">
          Privacy only works if the security around it does.
        </Heading>
        <p className="not-prose flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href={meaningsHref} className="tap link">
            What does this mean?
          </Link>
          <Link href={communityHref} className="tap link">
            Community
          </Link>
        </p>
      </div>
      <WaitForView className="verified-values not-prose my-6">
        {/* One row of five; on a phone they sit as two over three. Any other count falls back
            to even columns. */}
        <ul
          className={`crossed ${stepped ? 'grid-cols-6 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}
        >
          {values.map((entry, index) => (
            <li
              key={entry.id}
              className={stepped ? `${index < 2 ? 'col-span-3' : 'col-span-2'} sm:col-span-1` : ''}
            >
              <Link
                href={entry.href}
                title={entry.detail}
                className="flex h-full flex-col gap-1 p-3 transition-colors hover:bg-fd-accent"
              >
                <span className="text-xs text-fd-muted-foreground text-pretty">{entry.label}</span>
                <span className="mt-auto font-display text-lg leading-tight font-semibold tracking-tight">
                  {entry.value}
                </span>
                {/* How far up its scale the value is, in the colour its own badge has. */}
                <span aria-hidden className="mt-1 flex h-1 gap-1">
                  {entry.steps ? (
                    Array.from({ length: entry.steps }, (_, step) => (
                      <span
                        // biome-ignore lint/suspicious/noArrayIndexKey: fixed steps of one scale
                        key={step}
                        className="flex-1 bg-fd-foreground/10"
                      >
                        {step < (entry.reached ?? 0) && (
                          <span
                            className="verified-level block h-full"
                            style={{ background: entry.tone, transitionDelay: `${step * 70}ms` }}
                          />
                        )}
                      </span>
                    ))
                  ) : (
                    <span className="flex-1 bg-fd-foreground/10">
                      <span
                        className="verified-level block h-full"
                        style={{ width: `${(entry.share ?? 0) * 100}%`, background: entry.tone }}
                      />
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {numbers.length > 0 && (
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-fd-muted-foreground">
            {numbers.map((entry) => (
              <span key={entry.label}>
                <span className="font-medium text-fd-foreground">
                  {compact.format(entry.value)}
                </span>{' '}
                {entry.label}
              </span>
            ))}
          </p>
        )}
      </WaitForView>
    </>
  );
}

/** Thaw's, without the counts: the home page gives those at its top. */
export function Assurance() {
  return (
    <VerifiedBlock
      values={verified}
      numbers={[]}
      communityHref="/community"
      meaningsHref="/trust#verified"
    />
  );
}
