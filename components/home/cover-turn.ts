import { flushSync } from 'react-dom';

// Where the cover is not held (cover.css): a phone, a window under 1024px and a tablet on its
// side have it as it is, with the features as scenes under it.
export const plainQuery = '(max-width: 1023.98px), (max-width: 64rem) and (orientation: portrait)';
// The room the header takes over the desktop, and what is left under it, in rem.
const over = 4.5;
const under = 1.25;

/** What a cover is told as the page is scrolled, and where its states start. */
export interface Turn {
  /**
   * Where each state starts, the first before anything is scrolled: in screens scrolled since
   * the cover became a desktop, or under zero in the share of that turn still to come.
   */
  starts: readonly number[];
  /** How much of what a state types is typed, that far into the page. */
  typed?: (state: number, into: number) => number;
  /** Each time the page is read, with how far the cover has gone past the top of the window. */
  scrolled?: (past: number) => void;
  /**
   * What to draw: the state, where the page has reached another one, whether the desktop is
   * there to be used, and how much is typed. It is drawn before the frame ends.
   */
  show: (now: { state: number | null; live: boolean; typed: number }) => void;
}

/**
 * Follows the page past a cover that is held in place and turned into a desktop (cover.css).
 * Scrolling is the browser's own: this reads how far the page has gone and sets one number,
 * which the stylesheet turns into transform, opacity and clip-path, and says which of the
 * cover's states the page has reached. Thaw's cover (desktop-cover.tsx) and Floe's
 * (floe-cover.tsx) both turn by it. It returns what stops it.
 */
export function followTurn(element: HTMLElement, { starts, typed, scrolled, show }: Turn) {
  const screen = element.querySelector<HTMLElement>('.home-screen');
  const parts = element.querySelectorAll<HTMLElement>(
    '.home-screen, .home-sky, .home-bar, .home-rim',
  );
  const plain = window.matchMedia(plainQuery);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let view = 0;
  let turn = 1;
  // What the page was last given, so that a frame which changes nothing costs nothing.
  let drawn = '';
  let at = -1;
  let wasLive = false;
  let letters = 0;

  // What only a new window size or setting changes is read then, and not on every frame.
  const measure = () => {
    view = window.innerHeight;
    turn = Number(getComputedStyle(element).getPropertyValue('--home-turn')) || 1;
    // A cover taller than the window still ends as a screen that fits under the header.
    if (screen) {
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
      const fits = (view - (over + under) * rem) / screen.offsetHeight;
      screen.style.setProperty('--home-s', Math.min(0.86, fits).toFixed(4));
    }
  };
  const read = () => {
    frame = 0;
    const past = Math.max(0, -element.getBoundingClientRect().top);
    const gone = past / view;
    scrolled?.(past);
    const turned = Math.min(1, gone / turn);
    const progress = plain.matches ? 0 : calm.matches ? 1 : turned;
    const value = progress.toFixed(4);
    if (value !== drawn) {
      drawn = value;
      for (const part of parts) part.style.setProperty('--home-p', value);
      // At rest the screen is not cut at all (cover.css), and the cover is the page's own.
      element.toggleAttribute('data-turning', progress > 0);
    }
    const into = gone < turn ? turned - 1 : gone - turn;
    let next = 0;
    if (!plain.matches) {
      while (next < starts.length - 1 && into >= starts[next + 1]) next += 1;
    }
    const nowLive = progress > 0.4;
    const nowLetters = typed?.(next, into) ?? 0;
    if (next === at && nowLive === wasLive && nowLetters === letters) return;
    const state = next === at ? null : next;
    // More than a state at once is a jump, and what it lands on is shown without the fades
    // that follow a step (cover.css): they would be seen ending over a page already still.
    if (at >= 0 && Math.abs(next - at) > 1) {
      element.toggleAttribute('data-jump', true);
      requestAnimationFrame(() => element.removeAttribute('data-jump'));
    }
    at = next;
    wasLive = nowLive;
    letters = nowLetters;
    // Drawn in this frame and not the next: after a jump from the foot of the page to its
    // head, a frame of the last step over the cover is a frame too many.
    flushSync(() => show({ state, live: nowLive, typed: nowLetters }));
  };
  const ask = () => {
    if (!frame) frame = requestAnimationFrame(read);
  };
  const resize = () => {
    measure();
    ask();
  };

  // It listens wherever the page is, and not only while it is on screen: a jump from the
  // far end of the page lands on it before anything could say it was coming.
  measure();
  ask();
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', resize);
  plain.addEventListener('change', resize);
  calm.addEventListener('change', resize);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', ask);
    window.removeEventListener('resize', resize);
    plain.removeEventListener('change', resize);
    calm.removeEventListener('change', resize);
  };
}
