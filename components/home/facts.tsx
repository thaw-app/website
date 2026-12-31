import { IntentLink as Link } from '@/components/intent-link';
import community from '@/lib/community.json';
import { docsRoute } from '@/lib/shared';

// A fact that is a value, as a version range is, is set a weight up from one that is a sentence.
type Fact = { text: string; href?: string; value?: boolean };

// How many projects hold OpenSSF's Gold badge, read when the site is built.
const gold = community.assurance?.field?.gold;

// What can only be true of Thaw, under two names: how it came to be and what it asks of a
// Mac. What it costs and has none of is the orange section's, just before (manifesto.tsx).
// What other menu bar managers say too (no Screen Recording, no
// moving the pointer) is not here: Install and the questions answer those. The thread is
// where support for macOS 27 was worked out in the open. The processor figure was measured
// by the project on the owner's Mac on 26 and 27 December 2026, with the build then
// installed: 1.3% of one core on average over 4 hours 44 minutes of use, on an M4 with macOS
// 27.4 beta. Memory is left out: it rose as the menu and the panel were opened, and a figure
// for the main process alone would leave out its helpers.
const columns: { title: string; facts: Fact[] }[] = [
  {
    title: 'Worked out in public',
    facts: [
      {
        text: 'Where the macOS 27 menu bar was figured out',
        href: 'https://github.com/thaw-app/Thaw/issues/687',
      },
      {
        text: 'Releases ship proof of how they were built',
        href: `${docsRoute}/thaw/verifying-releases`,
      },
      ...(typeof gold === 'number'
        ? [{ text: `One of ${gold} projects with OpenSSF Gold`, href: '/trust#verified' }]
        : []),
    ],
  },
  {
    title: 'Runs on your Mac',
    facts: [
      { text: 'macOS 15 to 27', href: `${docsRoute}/thaw/versions`, value: true },
      { text: 'About 1% CPU over nearly five hours on an M4' },
      { text: 'Works with VoiceOver', href: '/features#everyday', value: true },
    ],
  },
];

/** What Thaw is, in two named columns of plain type, each line leading to where it is shown. */
export function HomeFacts() {
  return (
    <div className="home-facts">
      {columns.map(({ title, facts }) => (
        <div key={title}>
          <h3>{title}</h3>
          <ul>
            {facts.map(({ text, href, value }) => (
              <li key={text} data-value={value}>
                {href ? (
                  <Link href={href} className="tap underline-offset-4 hover:underline">
                    {text}
                  </Link>
                ) : (
                  text
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
