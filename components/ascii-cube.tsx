'use client';

import { useEffect, useRef } from 'react';
import { onThemeChange } from '@/lib/on-theme-change';
import { cubeMask } from './ascii-cube-mask';

/** Characters from faintest to boldest. */
const ramp = ' .·:-=+*#%@';
/** How long the cube keeps moving after it was last given a reason to, in milliseconds. */
const restAfter = 6000;
/** How long a ripple from a click on a drifting icon lasts, in milliseconds. */
const rippleFor = 1600;

/** "#rrggbb" as three numbers. */
function channels(hex: string) {
  const value = Number.parseInt(hex.trim().slice(1), 16) || 0;
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/**
 * Thaw's icon drawn in characters. A band of light crosses it slowly, as if
 * the cube were catching the sun and starting to melt, and the characters
 * near the pointer brighten. Every character is one of the logo's own colours.
 * It moves for a few seconds and then rests, so it does not pull at the eye for good. With reduced motion it is a single still frame.
 * Given another icon's grid it draws that one, in the colours its class sets (global.css).
 * A drifting icon, Floe's, bobs as a floe does on water instead of melting, and a click
 * sends a ripple out across it.
 */
export function AsciiCube({
  className = '',
  mask = cubeMask,
  label = 'Thaw’s icon, an ice cube, drawn in text characters',
  drift = false,
}: {
  /** The class that sets another icon's colours, such as `ascii-floe`. */
  className?: string;
  mask?: readonly string[];
  /** What the drawing is, for someone who cannot see it. Empty if it is said elsewhere. */
  label?: string;
  /** Bob on water and ripple from a click, instead of melting in a band of light. */
  drift?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const rows = mask.length;
    const columns = mask[0].length;
    // The light and the pointer's reach were set on a grid of 30 rows, and keep their size on
    // a finer one.
    const fine = 30 / rows;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let visible = true;
    let pointer: { x: number; y: number } | null = null;
    let ripples: { x: number; y: number; at: number }[] = [];
    let cell = { w: 0, h: 0 };

    // The colours, set per theme in global.css. Read when the size or the theme changes, not on
    // every frame: reading them asks the browser to bring its styles up to date first.
    let look = read();
    function read() {
      const style = getComputedStyle(canvas as HTMLCanvasElement);
      // Four tones from the logo, faintest to boldest.
      const tones = [1, 2, 3, 4].map((step) => style.getPropertyValue(`--cube-${step}`).trim());
      // The two ends of the light icon's fill, when the theme asks for the filled drawing.
      const top = style.getPropertyValue('--cube-fill-top');
      const bottom = channels(style.getPropertyValue('--cube-fill-bottom'));
      const from = channels(top);
      return {
        tones,
        floor: Number(style.getPropertyValue('--cube-floor')) || 0.4,
        filled: top.trim() !== '',
        // The fill changes only down the icon, so each row's colour is worked out once.
        rowFill: mask.map((_, row) => {
          const down = row / (mask.length - 1);
          return `rgb(${from.map((start, part) => Math.round(start + (bottom[part] - start) * down)).join(' ')})`;
        }),
      };
    }

    function resize() {
      if (!canvas || !context) return;
      const scale = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      // A character is about twice as tall as it is wide, so the grid is square.
      cell = { w: width / columns, h: (width / columns) * 2 };
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(cell.h * rows * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
    }

    function draw(time: number) {
      if (!canvas || !context) return;
      const seconds = time / 1000;
      const { tones, floor, filled, rowFill } = look;
      // Heavier strokes where the tile is filled in, so it reads as a solid.
      context.font = `${filled ? 700 : 400} ${cell.h * 0.82}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.textBaseline = 'top';
      // A floe rises and falls a little on the water, all of a piece.
      const bob = drift ? Math.sin(seconds * 0.9) * cell.h * 0.08 : 0;
      ripples = ripples.filter((ripple) => time - ripple.at < rippleFor);

      for (let row = 0; row < rows; row++) {
        if (filled) {
          context.globalAlpha = 1;
          context.fillStyle = rowFill[row];
        }
        for (let column = 0; column < columns; column++) {
          const mark = mask[row][column];
          if (mark === ' ') continue;

          // How strongly the cube's lines show here, lifted so the fainter lower edges read.
          const line = (Number(mark) / 9) ** 0.55;
          // The band of light, moving down and across, or for a floe the light on water,
          // in long waves that roll along it.
          const light = drift
            ? 0.5 +
              0.5 *
                Math.sin(
                  column * 0.22 * fine - seconds * 1.3 + Math.sin(row * 0.3 * fine + seconds * 0.5),
                )
            : 0.5 + 0.5 * Math.sin((column * 0.16 + row * 0.34) * fine - seconds * 1.1);
          // A slow shimmer in the body of the icon, different in every cell.
          const shimmer = 0.5 + 0.5 * Math.sin(column * 1.7 + row * 2.3 + seconds * 0.7);
          let level = line > 0.08 ? line * (0.5 + 0.5 * light) : 0.07 + 0.07 * shimmer * light;
          let reach = 0;
          if (pointer) {
            const dx = (column + 0.5) * cell.w - pointer.x;
            const dy = (row + 0.5) * cell.h - pointer.y;
            reach = 0.5 * Math.max(0, 1 - Math.hypot(dx, dy) / ((cell.w * 9) / fine));
          }
          // Each ripple is a ring that widens from where the click was and fades as it goes.
          // Where it passes, the characters brighten and lift.
          let lift = 0;
          for (const ripple of ripples) {
            const age = (time - ripple.at) / rippleFor;
            const distance = Math.hypot(
              (column + 0.5) * cell.w - ripple.x,
              (row + 0.5) * cell.h - ripple.y,
            );
            const ring = Math.max(
              0,
              1 - Math.abs(distance - (age * cell.w * 26) / fine) / ((cell.w * 2.5) / fine),
            );
            lift += ring * (1 - age);
          }
          // Rings that overlap, from clicks in quick succession, lift no higher than one does.
          lift = Math.min(1, lift);
          reach = Math.min(0.8, reach + lift * 0.5);

          if (filled) {
            // On a light page the icon is drawn as the app's own light icon: the tile filled
            // in, yellow at the top to orange at the bottom, and the cube's lines left pale.
            // So the body takes the heavy characters and the lines the faint ones.
            level =
              line > 0.08
                ? Math.max(0, 0.22 * (1 - line) - reach * 0.3)
                : Math.min(1, 0.62 + 0.3 * light + 0.08 * shimmer + reach);
          } else {
            level = Math.min(1, level + reach);
            context.globalAlpha = floor + (1 - floor) * level;
            context.fillStyle = tones[Math.min(3, Math.floor(level * 4))];
          }
          context.fillText(
            ramp[Math.round(level * (ramp.length - 1))],
            column * cell.w,
            row * cell.h + bob - lift * cell.h * 0.25,
          );
        }
      }
      context.globalAlpha = 1;
    }

    // The light crosses for a few seconds after the page opens and whenever the
    // pointer is over the cube, then the picture holds still until it is touched again.
    let awakeUntil = performance.now() + restAfter;
    let running = false;

    // A phone draws the cube a dozen times a second: the light crosses slowly, and at full
    // rate the drawing is most of what a phone's processor does while the page opens.
    // A little under a twelfth of a second: frames come every sixtieth, and a wait of exactly
    // five of them would often miss by a hair and take a sixth.
    // A mouse or trackpad gets about thirty: the light moves too slowly to show more, and a
    // display that refreshes 120 times a second would otherwise redraw the cube at that rate.
    // A little under a thirtieth, for the same reason as above.
    const pause = window.matchMedia('(pointer: coarse)').matches ? 1000 / 12 - 4 : 1000 / 30 - 4;
    let drawn = 0;

    function loop(time: number) {
      if (visible && time - drawn >= pause) {
        drawn = time;
        draw(time);
      }
      if (time < awakeUntil) frame = requestAnimationFrame(loop);
      else running = false;
    }

    function wake() {
      awakeUntil = performance.now() + restAfter;
      if (running || still) return;
      running = true;
      frame = requestAnimationFrame(loop);
    }

    function onPointerMove(event: PointerEvent) {
      if (!canvas) return;
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      if (still) draw(0);
      else wake();
    }
    function onClick(event: MouseEvent) {
      if (!canvas || !drift || still) return;
      const box = canvas.getBoundingClientRect();
      ripples.push({
        x: event.clientX - box.left,
        y: event.clientY - box.top,
        at: performance.now(),
      });
      wake();
    }
    function onPointerLeave() {
      pointer = null;
      if (still) draw(0);
      else wake();
    }

    const sized = new ResizeObserver(() => {
      resize();
      look = read();
      if (still) draw(0);
      else if (!running) draw(performance.now());
    });
    sized.observe(canvas);
    // The tones differ per theme, so a resting cube is drawn again when the theme changes.
    const unthemed = onThemeChange(() => {
      look = read();
      if (still || !running) draw(still ? 0 : performance.now());
    });
    // Nothing is drawn while the icon is scrolled out of view.
    const seen = new IntersectionObserver(([entry]) => {
      // At the foot of a page, it has been still a while by the time it is reached.
      if (entry.isIntersecting && !visible) wake();
      visible = entry.isIntersecting;
    });
    seen.observe(canvas);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('click', onClick);

    resize();
    // Drawn at once, and set moving once the page has done its own first work, so the light
    // does not compete with the page becoming usable.
    draw(still ? 0 : performance.now());
    let idle: number | undefined;
    let fallback = 0;
    if (!still) {
      const begin = () => {
        awakeUntil = performance.now() + restAfter;
        running = true;
        frame = requestAnimationFrame(loop);
      };
      // Safari has no idle callback.
      idle = window.requestIdleCallback?.(begin, { timeout: 1500 });
      if (idle === undefined) fallback = window.setTimeout(begin, 300);
    }

    return () => {
      cancelAnimationFrame(frame);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      window.clearTimeout(fallback);
      sized.disconnect();
      unthemed();
      seen.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('click', onClick);
    };
  }, [mask, drift]);

  return (
    <canvas
      ref={canvasRef}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      // Centred in its column, and one size on every page that has it.
      className={`ascii-cube mx-auto w-full max-w-52 sm:max-w-64 lg:max-w-[20rem] xl:max-w-[21.5rem] ${className}`}
      // Its shape is known before it is drawn, so the headline under it does not move when
      // the drawing arrives: a character is twice as tall as it is wide.
      style={{ aspectRatio: `${mask[0].length} / ${mask.length * 2}` }}
    />
  );
}
