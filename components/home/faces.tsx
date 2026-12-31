'use client';

import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/avatar';
import { IntentLink as Link } from '@/components/intent-link';
import type { Picture } from '@/lib/faces';

export interface Face {
  id: string;
  name: string;
  /** What is said of them beside their name. */
  note?: string;
  picture: Picture;
}

// How long the pointer rests on a face before its name shows, and how long after one name
// went the next shows at once, in milliseconds.
const rest = 350;
const still = 300;

/**
 * People in one row: as many as the row has room for, and the number of those it has not.
 * Or every one of them, on as many rows as that takes. Either leads to the page that names
 * them all, and a pointer resting on one reads their name there and then.
 */
export function Faces({
  people,
  label,
  href = '/community',
  all = false,
}: {
  people: Face[];
  /** What the row is called for someone who cannot see it. */
  label: string;
  href?: string;
  /** Whether everyone is shown, on the rows they need, and nobody is left to a number. */
  all?: boolean;
}) {
  const row = useRef<HTMLAnchorElement>(null);
  // How many places the row has. Until it is measured the row is cut where it ends.
  const [room, setRoom] = useState<number>();
  const [named, setNamed] = useState<{ face: Face; left: number; top: number }>();
  const timer = useRef<number>(undefined);
  const gone = useRef(0);

  useEffect(() => {
    const element = row.current;
    if (!element || all) return;
    const measure = () => {
      const face = element.firstElementChild;
      if (!face) return;
      const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 0;
      const place = face.getBoundingClientRect().width + gap;
      setRoom(Math.max(2, Math.floor((element.clientWidth + gap) / place)));
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [all]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const name = (face: Face, target: HTMLElement) => {
    window.clearTimeout(timer.current);
    const show = () =>
      setNamed({ face, left: target.offsetLeft + target.offsetWidth / 2, top: target.offsetTop });
    if (named || performance.now() - gone.current < still) show();
    else timer.current = window.setTimeout(show, rest);
  };
  const leave = () => {
    window.clearTimeout(timer.current);
    if (named) gone.current = performance.now();
    setNamed(undefined);
  };

  // The number takes the last place.
  const shown = !all && room && room < people.length ? people.slice(0, room - 1) : people;
  const left = people.length - shown.length;
  return (
    <div className="home-faces-row">
      <Link
        ref={row}
        href={href}
        aria-label={label}
        className="home-faces tap"
        data-all={all || undefined}
        onPointerLeave={leave}
      >
        {shown.map((face) => (
          <Avatar
            key={face.id}
            picture={face.picture}
            size={36}
            onPointerEnter={(event) =>
              event.pointerType === 'mouse' && name(face, event.currentTarget)
            }
          />
        ))}
        {left > 0 && <span className="home-face-rest">+{left}</span>}
      </Link>
      {named && (
        <span
          aria-hidden
          className="home-face-name"
          style={{ '--at': `${named.left}px`, '--top': `${named.top}px` } as CSSProperties}
        >
          {named.face.name}
          {named.face.note && <span> · {named.face.note}</span>}
        </span>
      )}
    </div>
  );
}
