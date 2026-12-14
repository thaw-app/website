'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';
import { onThemeChange } from '@/lib/on-theme-change';
import { inChristmas } from '@/lib/season';

/** A flake from far to near: the cube's own characters, each nearer one larger, brighter and faster. */
const depths = [
  { marks: '.·', size: 9, speed: 11, alpha: 0.35, sway: 6 },
  { marks: '·+', size: 12, speed: 19, alpha: 0.55, sway: 9 },
  { marks: '*+', size: 15, speed: 28, alpha: 0.8, sway: 12 },
];
/** How close to the pointer a flake melts, in pixels. */
const reach = 56;

type Flake = {
  x: number;
  y: number;
  depth: number;
  mark: string;
  phase: number;
  /** How far it has melted, from 0 to 1. */
  melt: number;
};

/**
 * At Christmas (lib/season.ts), snow falls round a product's icon, in characters as the icon is
 * drawn. Out of season it is the icon alone and nothing more is loaded or run. A flake the
 * pointer comes near melts, as frost does on the not-found page.
 */
export function Snowfall({ children }: { children: ReactNode }) {
  const [season, setSeason] = useState(false);
  useEffect(() => setSeason(inChristmas()), []);
  return (
    <div className="relative">
      {children}
      {season && <Snow />}
    </div>
  );
}

/**
 * The snow, over the icon and the width of its column, fading in at the top and out above the
 * headline. It takes no clicks: the icon under it keeps its own. It falls slowly and sparsely, is
 * not drawn while it is out of view, and with reduced motion it is one still frame.
 */
function Snow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    const area = canvas?.parentElement;
    if (!canvas || !context || !area) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // As the cube: a dozen and a half frames a second on a phone, thirty with a mouse.
    const pause = window.matchMedia('(pointer: coarse)').matches ? 1000 / 18 - 4 : 1000 / 30 - 4;
    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let colour = '';
    let strength = 1;
    let pointer: { x: number; y: number } | null = null;
    let visible = true;
    let frame = 0;
    let drawn = 0;
    let last = 0;

    const spawn = (y: number): Flake => {
      const depth = Math.floor(Math.random() * depths.length);
      const marks = depths[depth].marks;
      return {
        x: Math.random() * width,
        y,
        depth,
        mark: marks[Math.floor(Math.random() * marks.length)],
        phase: Math.random() * Math.PI * 2,
        melt: 0,
      };
    };

    function resize() {
      if (!canvas || !context) return;
      const scale = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      // About one flake to every seventy pixels square, scattered down the whole height at first.
      const count = Math.min(90, Math.round((width * height) / 4900));
      flakes = Array.from({ length: count }, () => spawn(Math.random() * height));
    }

    function draw(time: number) {
      if (!context) return;
      const seconds = time / 1000;
      const step = last ? Math.min(0.1, seconds - last) : 0;
      last = seconds;
      context.clearRect(0, 0, width, height);
      context.textBaseline = 'middle';
      context.textAlign = 'center';
      context.fillStyle = colour;
      for (let index = 0; index < flakes.length; index++) {
        let flake = flakes[index];
        const depth = depths[flake.depth];
        flake.y += depth.speed * step;
        // A little wind, and each flake swinging on its own as it falls.
        const x = flake.x + Math.sin(seconds * 0.6 + flake.phase) * depth.sway + seconds * 4;
        const wrapped = ((x % width) + width) % width;
        if (pointer && Math.hypot(wrapped - pointer.x, flake.y - pointer.y) < reach) {
          flake.melt = Math.min(1, flake.melt + step * 4);
        }
        if (flake.y > height + depth.size || flake.melt >= 1) {
          flake = flakes[index] = spawn(-depth.size);
        }
        context.globalAlpha = Math.min(1, depth.alpha * strength) * (1 - flake.melt);
        context.font = `${depth.size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        context.fillText(flake.mark, wrapped, flake.y);
      }
      context.globalAlpha = 1;
    }

    function loop(time: number) {
      if (visible && time - drawn >= pause) {
        drawn = time;
        draw(time);
      }
      frame = requestAnimationFrame(loop);
    }

    // The colour is set per theme in global.css, and read only when the theme changes.
    const read = () => {
      const style = getComputedStyle(canvas);
      colour = style.getPropertyValue('--snow').trim();
      strength = Number(style.getPropertyValue('--snow-alpha')) || 1;
    };
    function onPointerMove(event: PointerEvent) {
      if (!canvas) return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    }
    function onPointerLeave() {
      pointer = null;
    }

    read();
    resize();
    draw(0);
    const sized = new ResizeObserver(() => {
      resize();
      if (still) draw(0);
    });
    sized.observe(canvas);
    const unthemed = onThemeChange(() => {
      read();
      if (still) draw(0);
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      // Picks up where it was, not where it would have fallen to while away.
      last = 0;
    });
    seen.observe(canvas);
    if (!still) {
      area.addEventListener('pointermove', onPointerMove);
      area.addEventListener('pointerleave', onPointerLeave);
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      unthemed();
      seen.disconnect();
      area.removeEventListener('pointermove', onPointerMove);
      area.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      // A canvas keeps its own size whatever its edges are set to, so it is given one: the
      // column's full width, padding included, and from a little above the icon to its foot.
      className="snowfall pointer-events-none absolute -top-10 -left-6 h-[calc(100%+2.5rem)] w-[calc(100%+3rem)] lg:-left-10 lg:w-[calc(100%+5rem)]"
      style={{
        maskImage: 'linear-gradient(to bottom, transparent, #000 18%, #000 78%, transparent)',
      }}
    />
  );
}
