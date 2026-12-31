import community from '@/lib/community.json';
import { pictureOf } from '@/lib/faces';
import { compact } from '@/lib/shared';
import { type Face, Faces } from './faces';

const contributors: Face[] = (Array.isArray(community.people) ? community.people : []).map(
  ({ login, avatar, commits }) => ({
    id: login,
    name: login,
    picture: pictureOf('thaw', login, avatar),
    note: `${commits} ${commits === 1 ? 'commit' : 'commits'}`,
  }),
);

// Everyone who translates Thaw, counted once however many languages they work on. Crowdin
// gives no picture of them, so they are a count and not a row of faces.
const translators = new Set(
  community.translators.flatMap(({ people }) =>
    people.map(({ name, username }) => username ?? name),
  ),
).size;
const languages = community.translators.length;

// Read when the site is built, and left out if they could not be. The community page says
// what each counts.
const figures = [
  { value: community.stars, unit: 'stars on GitHub' },
  { value: community.downloads, unit: 'downloads, updates included' },
  { value: community.contributors, unit: 'contributors' },
  { value: translators, unit: 'translators' },
  { value: languages, unit: 'languages' },
].filter(({ value }) => typeof value === 'number' && value > 0);

/**
 * Who uses Thaw and who made it, under what the project says of itself: five counts on the
 * five columns Verified has further down, and then the faces of everyone who has committed
 * to it, on the rows they take, which lead to their names on the community page.
 */
export function HomePeople() {
  if (figures.length === 0 && contributors.length === 0) return null;
  return (
    <div className="home-people">
      {figures.length > 0 && (
        <ul className="home-figures">
          {figures.map(({ value, unit }) => (
            <li key={unit}>
              <strong>{compact.format(value)}</strong> <span>{unit}</span>
            </li>
          ))}
        </ul>
      )}
      {contributors.length > 0 && (
        <Faces
          people={contributors}
          label={`${contributors.length} contributors`}
          href="/community#contributors"
          all
        />
      )}
    </div>
  );
}
