'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

/** How far across an h the middle of its upright is. The SVG knows the letter's box, not its shape. */
const stemOfH = 0.2;

// The words' own picture: a box this wide and tall, the line they sit on this far down it,
// the size and weight of the type, and how far above the line its capitals stand as a
// share of that size. The conure's perches are worked out from the same numbers.
const box = { width: 1000, height: 200 };
const baseline = 162;
const type = { size: 168, weight: 600, capHeight: 0.72 };
const wordStyle = {
  fontSize: type.size,
  fontWeight: type.weight,
  letterSpacing: '0.01em',
  wordSpacing: '0.12em',
};

// Where the opening in the ampersand's lower bowl is, per typeface: it depends on the
// letter's shape and not on the window, so it is found once and kept.
const bowls = new Map<string, { across: number; floor: number } | null>();

/**
 * The middle of the floor of the ampersand's lower bowl, in the words' own units from the
 * letter's left edge and the top of the box. The glyph is drawn on its own and read a
 * pixel at a time, since nothing else says where a letter's ink is. Everything not ink is
 * flooded from the edges of the picture; what the flood cannot reach is enclosed by the
 * letter, and the largest such space is the lower bowl's.
 */
function bowlOf(fontFamily: string, signWidth: number) {
  const key = `${fontFamily} ${Math.ceil(signWidth)}`;
  const known = bowls.get(key);
  if (known !== undefined) return known;
  const margin = 20;
  const probe = document.createElement('canvas');
  probe.width = Math.ceil(signWidth) + margin * 2;
  probe.height = box.height;
  const ink = probe.getContext('2d', { willReadFrequently: true });
  if (!ink) return null;
  ink.font = `${type.weight} ${type.size}px ${fontFamily}`;
  ink.fillText('&', margin, baseline);
  const { width: wide, height: tall } = probe;
  const pixels = ink.getImageData(0, 0, wide, tall).data;
  const inked = (index: number) => pixels[index * 4 + 3] > 128;
  const seen = new Uint8Array(wide * tall);
  const flood = (from: number) => {
    const reached = [from];
    seen[from] = 1;
    for (let next = 0; next < reached.length; next++) {
      const here = reached[next];
      const x = here % wide;
      for (const to of [
        here - wide,
        here + wide,
        x > 0 ? here - 1 : -1,
        x < wide - 1 ? here + 1 : -1,
      ]) {
        if (to < 0 || to >= wide * tall || seen[to] || inked(to)) continue;
        seen[to] = 1;
        reached.push(to);
      }
    }
    return reached;
  };
  for (let x = 0; x < wide; x++) {
    for (const edge of [x, (tall - 1) * wide + x]) if (!seen[edge] && !inked(edge)) flood(edge);
  }
  for (let y = 0; y < tall; y++) {
    for (const edge of [y * wide, y * wide + wide - 1])
      if (!seen[edge] && !inked(edge)) flood(edge);
  }
  let bowl: number[] = [];
  for (let index = 0; index < wide * tall; index++) {
    if (seen[index] || inked(index)) continue;
    const space = flood(index);
    if (space.length > bowl.length) bowl = space;
  }
  let found: { across: number; floor: number } | null = null;
  if (bowl.length > 0) {
    const xs = bowl.map((index) => index % wide);
    const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
    // The floor under the middle of the opening, not its lowest point anywhere.
    const floor = Math.max(
      ...bowl
        .filter((index) => Math.abs((index % wide) - middle) < 2)
        .map((index) => Math.floor(index / wide)),
    );
    found = { across: middle - margin, floor: floor + 1 };
  }
  bowls.set(key, found);
  return found;
}

/**
 * The names as type, with what the conure has eaten cut out of them. Drawn twice, once
 * whole and once as the ampersand alone, and the two only line up while they are the same.
 */
function Words({ children }: { children: ReactNode }) {
  return (
    <text
      mask="url(#footer-bites)"
      x={box.width / 2}
      y={baseline}
      textAnchor="middle"
      className="font-display"
      style={wordStyle}
    >
      {children}
    </text>
  );
}

/**
 * "thaw & floe" on the page for an address that is no page: the two names in the site's own
 * type, in a quiet tone of the page, for the conure to land on. It says where the letters are,
 * so the bird knows where to put its feet.
 */
export function FooterWordmark() {
  const wordsRef = useRef<SVGSVGElement>(null);

  // The conure says where it bit, in the window's own pixels; here that becomes a hole
  // in the words, in the words' own units. When it has flown off, the holes close.
  const [bites, setBites] = useState<{ x: number; y: number; r: number }[]>([]);
  useEffect(() => {
    const words = wordsRef.current;
    const stage = words?.parentElement;
    if (!words || !stage) return;
    const onBite = (event: Event) => {
      const matrix = words.getScreenCTM();
      const { x, y, radius } = (event as CustomEvent<{ x: number; y: number; radius: number }>)
        .detail;
      if (!matrix) return;
      const at = new DOMPoint(x, y).matrixTransform(matrix.inverse());
      setBites((before) => [...before, { x: at.x, y: at.y, r: radius / matrix.a }]);
    };
    const onMend = () => setBites([]);
    stage.addEventListener('conure:bite', onBite);
    stage.addEventListener('conure:mend', onMend);
    return () => {
      stage.removeEventListener('conure:bite', onBite);
      stage.removeEventListener('conure:mend', onMend);
    };
  }, []);

  useEffect(() => {
    const words = wordsRef.current;
    const stage = words?.parentElement;
    if (!words || !stage) return;

    // Everything is measured first and written after, so the page is laid out once.
    function place() {
      if (!words || !stage) return;
      // The conure lands on the letters: this is how far down their tops are, and the
      // size of one of its pixels, which follows the size of the words.
      // The tops of the capitals are where the conure's feet go.
      const drawn = words.getBoundingClientRect();
      const origin = stage.getBoundingClientRect();
      const top = drawn.top - origin.top;
      const capitals = (drawn.height * type.capHeight * type.size) / box.height;
      const places: [string, string][] = [
        ['--perch-y', `${top + (drawn.height * baseline) / box.height - capitals}px`],
        ['--pixel', `${Math.max(2, drawn.height / 62)}px`],
      ];
      // And where across: the middle of the ampersand, which is not the middle of the
      // page, since "thaw" and "floe" are not the same width.
      const text = words.querySelector('text');
      const matrix = text?.getScreenCTM();
      if (text && matrix && text.getNumberOfChars() > 8) {
        // A point some way across one character of "thaw & floe", from the stage's left edge.
        const across = (index: number, part: number) => {
          const letter = text.getExtentOfChar(index);
          const point = new DOMPoint(letter.x + letter.width * part, letter.y);
          return `${point.matrixTransform(matrix).x - origin.left}px`;
        };
        places.push(['--perch-x', across(5, 0.5)]);
        // It calls at each name too, on a letter as tall as the ampersand: the h of
        // "thaw", whose upright is at the left of the letter and not in its middle,
        // and the l of "floe", which is nothing but an upright.
        places.push(['--perch-thaw', across(1, stemOfH)], ['--perch-floe', across(8, 0.5)]);
        // And the floor: the line the words stand on, in the gap between the ampersand
        // and "floe", where there is no letter to stand in.
        places.push(['--floor-x', across(6, 0.5)], ['--floor-drop', `${capitals}px`]);
        // The opening in the ampersand's lower bowl, which the conure looks out of when it
        // has gone behind the letter: the middle of its floor is where the bird's chin goes.
        const sign = text.getExtentOfChar(5);
        const bowl = bowlOf(getComputedStyle(text).fontFamily, sign.width);
        if (bowl && matrix.a > 0) {
          const spot = new DOMPoint(bowl.across + sign.x, bowl.floor).matrixTransform(matrix);
          places.push(
            ['--peek-x', `${spot.x - origin.left}px`],
            ['--peek-y', `${spot.y - origin.top}px`],
          );
        }
      }
      for (const [name, value] of places) stage.style.setProperty(name, value);
    }

    const sized = new ResizeObserver(place);
    sized.observe(words);
    // The letters change width when the display face arrives, and nothing resizes then:
    // the words move a little, and the conure has to follow.
    document.fonts?.ready.then(place);
    place();
    return () => sized.disconnect();
  }, []);

  return (
    <>
      <svg
        ref={wordsRef}
        aria-hidden
        viewBox={`0 0 ${box.width} ${box.height}`}
        className="footer-wordmark pointer-events-none absolute inset-x-0 bottom-[6%] w-full"
      >
        {/* What the conure has eaten out of the letters: holes in the words, through which
            the page shows. */}
        <mask
          id="footer-bites"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={box.width}
          height={box.height}
        >
          <rect width={box.width} height={box.height} fill="white" />
          {bites.map((bite) => (
            <circle key={`${bite.x}-${bite.y}`} cx={bite.x} cy={bite.y} r={bite.r} fill="black" />
          ))}
        </mask>
        <Words>thaw &amp; floe</Words>
      </svg>
      {/* The ampersand once more, in front of the conure, for when it goes down behind the
          letter: the same words in the same place with only the ampersand drawn, and the
          same holes in it. Shown only while the bird is behind (see footer-conure.tsx). */}
      <svg
        aria-hidden
        viewBox={`0 0 ${box.width} ${box.height}`}
        className="footer-cover pointer-events-none absolute inset-x-0 bottom-[6%] w-full"
      >
        <Words>
          <tspan fillOpacity={0}>thaw </tspan>&amp;<tspan fillOpacity={0}> floe</tspan>
        </Words>
      </svg>
    </>
  );
}
