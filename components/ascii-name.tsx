'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { ProductSlug } from '@/lib/shared';
import { AsciiCube } from './ascii-cube';
import { cubeMask, floeMask } from './ascii-cube-mask';
import { PapelPicado } from './papel-picado';
import { Snowfall } from './snowfall';

const icons = {
  thaw: { mask: cubeMask, label: 'Thaw’s icon, an ice cube, drawn in text characters' },
  floe: { mask: floeMask, label: 'Floe’s icon, a floe of ice, drawn in text characters' },
};

/** The narrowest a character can be and still read as one, in pixels. */
const narrowest = 2;

/** Half as many characters each way, each as strong as the strongest of the four it stands for. */
const halved = (mask: readonly string[]) =>
  Array.from({ length: Math.floor(mask.length / 2) }, (_, row) =>
    Array.from({ length: Math.floor(mask[0].length / 2) }, (_, column) =>
      [0, 1]
        .flatMap((down) => [0, 1].map((across) => mask[row * 2 + down][column * 2 + across]))
        .reduce((strongest, mark) => (mark > strongest ? mark : strongest)),
    ).join(''),
  );

/** The letters of an element as a grid of characters, where and how the page sets them. */
function lettersMask(word: HTMLElement, cell: number) {
  const text = word.firstChild;
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  if (!text?.textContent || !context) return null;
  const box = word.getBoundingClientRect();
  const columns = Math.round(box.width / cell);
  const rows = Math.round(box.height / (cell * 2));
  if (!columns || !rows) return null;

  const [across, down] = [4, 8];
  const { canvas } = context;
  canvas.width = columns * across;
  canvas.height = rows * down;
  context.scale(canvas.width / box.width, canvas.height / box.height);
  const style = getComputedStyle(word);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: under } = context.measureText('T');
  const baseline = (box.height - up - under) / 2 + up;
  const range = document.createRange();
  for (const [at, letter] of [...text.textContent].entries()) {
    range.setStart(text, at);
    range.setEnd(text, at + 1);
    context.fillText(letter, range.getBoundingClientRect().left - box.left, baseline);
  }

  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: columns }, (_, column) => {
      let ink = 0;
      for (let y = 0; y < down; y++)
        for (let x = 0; x < across; x++)
          ink += data[((row * down + y) * canvas.width + column * across + x) * 4 + 3];
      const covered = ink / (255 * across * down);
      return covered < 0.2 ? ' ' : String(Math.round(covered * 9));
    }).join(''),
  );
}

/** How many characters stand in one em of a name drawn alone: as many as beside its icon. */
const perEm = 105;

/**
 * A product's name alone, drawn in characters from the letters the page sets it in. It is those
 * letters until their font is here to be drawn from.
 */
export function AsciiLetters({ name, className = '' }: { name: string; className?: string }) {
  const word = useRef<HTMLParagraphElement>(null);
  const [letters, setLetters] = useState<string[] | null>(null);

  useEffect(() => {
    const element = word.current;
    if (!element) return;
    let gone = false;
    const measure = () => {
      if (gone) return;
      const cell = Number.parseFloat(getComputedStyle(element).fontSize) / perEm;
      setLetters(lettersMask(element, cell < narrowest ? cell * 2 : cell));
    };
    const sized = new ResizeObserver(() => document.fonts.ready.then(measure));
    sized.observe(element);
    return () => {
      gone = true;
      sized.disconnect();
    };
  }, []);

  return (
    <p ref={word} aria-hidden className={className} data-drawn={letters !== null}>
      {name}
      {letters && <AsciiCube mask={letters} label="" />}
    </p>
  );
}

/**
 * A product's name and its icon, drawn in the same characters. The name is text until its font is
 * here to be drawn from. In the icon's place there is papel picado in its season, and snow falls
 * round it at Christmas.
 */
export function AsciiName({ product, name }: { product: ProductSlug; name: string }) {
  const { mask, label } = icons[product];
  const word = useRef<HTMLSpanElement>(null);
  const icon = useRef<HTMLDivElement>(null);
  const [letters, setLetters] = useState<string[] | null>(null);
  const [small, setSmall] = useState(false);

  // The tile round the drawing is left out: the footer's own field of characters is there.
  const drawn = useMemo(
    () => (small ? halved(mask) : mask).map((row) => row.replaceAll('0', ' ')),
    [mask, small],
  );

  useEffect(() => {
    if (!word.current || !icon.current) return;
    let gone = false;
    const measure = () => {
      if (gone || !word.current || !icon.current) return;
      const cell = icon.current.clientWidth / mask[0].length;
      const half = cell < narrowest;
      setSmall(half);
      setLetters(lettersMask(word.current, half ? cell * 2 : cell));
    };
    const sized = new ResizeObserver(() => document.fonts.ready.then(measure));
    sized.observe(word.current);
    return () => {
      gone = true;
      sized.disconnect();
    };
  }, [mask]);

  const floe = product === 'floe';
  return (
    <div className="foot-word">
      <span ref={word} aria-hidden className="font-display" data-drawn={letters !== null}>
        {name}
        {letters && <AsciiCube mask={letters} label="" className={floe ? 'ascii-floe' : ''} />}
      </span>
      <div ref={icon} className="foot-icon">
        <div className="in-season">
          <PapelPicado product={product} />
        </div>
        <div className="off-season">
          <Snowfall>
            <AsciiCube
              mask={drawn}
              label={label}
              className={floe ? 'ascii-floe' : ''}
              drift={floe}
            />
          </Snowfall>
        </div>
      </div>
    </div>
  );
}
