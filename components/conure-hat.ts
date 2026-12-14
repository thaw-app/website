// On some visits the conure wears a hat, one picked when the page loads and the same on
// every conure. This is only the choice, so that what asks for a hat does not have to
// load the pictures of the poses; the hats themselves are drawn in conure-poses.
import { inChristmas } from '@/lib/season';

export type Hat = 'sheriff' | 'outlaw' | 'bolero' | 'santa';
// The ones a visit can be given. The Santa hat is kept for Christmas.
const names: Hat[] = ['sheriff', 'outlaw', 'bolero'];
const all: Hat[] = [...names, 'santa'];

// `?conure-hat=sheriff` and the like puts one on.
function askedHat(): Hat | null {
  if (typeof window === 'undefined') return null;
  const asked = new URLSearchParams(window.location.search).get('conure-hat');
  return asked && (all as string[]).includes(asked) ? (asked as Hat) : null;
}
function anyHat() {
  return names[Math.floor(Math.random() * names.length)];
}
const asked = askedHat();
// Two visits in three it wears nothing.
let hat = asked ?? (typeof window === 'undefined' || Math.random() < 2 / 3 ? null : anyHat());
const listeners = new Set<() => void>();

/** The hat it wears, if any. At Christmas (lib/season.ts) that is a Santa hat, unless another was asked for. */
export function currentHat() {
  return !asked && inChristmas() ? 'santa' : hat;
}

/** For what keeps pictures of the bird: called when the hat changes, so they are drawn again. */
export function onHatChange(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Puts a hat on a bird that has none, for whoever has got its attention. Drawn from the next pose on. */
export function wearHat() {
  if (currentHat()) return;
  hat = anyHat();
  for (const listener of listeners) listener();
}
