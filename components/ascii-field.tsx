'use client';

import { useEffect, useRef } from 'react';
import { onThemeChange } from '@/lib/on-theme-change';

/** Characters from faintest to boldest, and how strongly each is drawn. */
const marks = [
  ['.', 0.3],
  ['·', 0.42],
  [':', 0.46],
  ['-', 0.55],
  ['=', 0.62],
  ['+', 0.72],
] as const;
/** How long it keeps moving after it was last given a reason to, in milliseconds. */
const restAfter = 6000;
/** Characters lit as one, across: few enough to work out at every frame. */
const block = 3;

/**
 * The water the footer lies on: characters behind all of it, as faint as the ones round the
 * icon's cube, with light rolling over them in long waves, stronger from the name down. Each
 * character is drawn once, and a frame lays them in runs, so a whole footer costs little.
 * It rests after a few seconds, and with reduced motion it is one still frame.
 */
export function AsciiField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    const footer = canvas?.parentElement;
    if (!canvas || !context || !footer) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pause = window.matchMedia('(pointer: coarse)').matches ? 1000 / 12 - 4 : 1000 / 30 - 4;
    let stamps: (CanvasPattern | null)[] = [];
    let cell = { w: 0, h: 0 };
    // Where the name starts. Over it there is text to read, so the light stays low.
    let shore = 0;
    let pointer: { x: number; y: number } | null = null;
    let visible = false;
    let running = false;
    let awakeUntil = 0;
    let drawn = 0;
    let frame = 0;

    function prepare() {
      if (!canvas || !context) return;
      const scale = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * scale);
      canvas.height = Math.round(canvas.clientHeight * scale);
      cell = { w: Math.round(4 * scale), h: Math.round(8 * scale) };
      const name = canvas.parentElement?.querySelector('.foot-name');
      shore = name
        ? (name.getBoundingClientRect().top - canvas.getBoundingClientRect().top) * scale
        : canvas.height / 2;
      const colour = getComputedStyle(canvas).color;
      stamps = marks.map(([mark, strength]) => {
        const stamp = document.createElement('canvas');
        stamp.width = cell.w;
        stamp.height = cell.h;
        const ink = stamp.getContext('2d');
        if (!ink) return null;
        ink.font = `${cell.h * 0.86}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ink.textBaseline = 'middle';
        ink.textAlign = 'center';
        ink.fillStyle = colour;
        ink.globalAlpha = strength;
        ink.fillText(mark, cell.w / 2, cell.h / 2);
        return context.createPattern(stamp, 'repeat');
      });
    }

    function draw(time: number) {
      if (!canvas || !context || !cell.w) return;
      const seconds = time / 1000;
      const rows = Math.ceil(canvas.height / cell.h);
      const blocks = Math.ceil(canvas.width / (cell.w * block));
      const step = cell.w * block;
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (let row = 0; row < rows; row++) {
        const sway = Math.sin(row * 0.09 + seconds * 0.35) * 2.2;
        const y = row * cell.h;
        const deep = Math.max(0, Math.min(1, (y - shore) / (canvas.height - shore)));
        let from = 0;
        let last = -1;
        for (let at = 0; at <= blocks; at++) {
          let mark = -1;
          if (at < blocks) {
            const long = Math.sin(at * 0.055 + row * 0.13 - seconds * 0.9 + sway);
            const short = Math.sin(at * 0.19 - row * 0.31 + seconds * 0.6);
            let level = Math.max(0, long * 0.72 + short * 0.28) * (0.36 + 0.64 * deep);
            if (pointer) {
              const away = Math.hypot((at + 0.5) * step - pointer.x, y - pointer.y);
              level += 0.7 * Math.max(0, 1 - away / (cell.w * 34));
            }
            mark = Math.min(marks.length - 1, Math.floor(level * marks.length));
          }
          if (mark === last) continue;
          const stamp = stamps[last];
          if (stamp) {
            context.fillStyle = stamp;
            context.fillRect(from * step, y, (at - from) * step, cell.h);
          }
          from = at;
          last = mark;
        }
      }
    }

    function loop(time: number) {
      if (visible && time - drawn >= pause) {
        drawn = time;
        draw(time);
      }
      if (visible && time < awakeUntil) frame = requestAnimationFrame(loop);
      else running = false;
    }
    function wake() {
      awakeUntil = performance.now() + restAfter;
      if (running || still || !visible) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }
    function redraw() {
      prepare();
      if (visible) draw(still ? 0 : performance.now());
    }
    function onPointerMove(event: PointerEvent) {
      if (!canvas || event.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      const scale = canvas.width / box.width;
      pointer = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
      wake();
    }
    function onPointerLeave() {
      pointer = null;
      wake();
    }

    const sized = new ResizeObserver(redraw);
    sized.observe(canvas);
    const unthemed = onThemeChange(redraw);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) return;
      draw(still ? 0 : performance.now());
      wake();
    });
    seen.observe(canvas);
    footer.addEventListener('pointermove', onPointerMove);
    footer.addEventListener('pointerleave', onPointerLeave);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      unthemed();
      seen.disconnect();
      footer.removeEventListener('pointermove', onPointerMove);
      footer.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="foot-field" />;
}
