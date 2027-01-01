'use client';

import { useEffect, useRef } from 'react';
import { onThemeChange } from '@/lib/on-theme-change';

/** What a spark is drawn with as it burns down, from the burst to its last ember. */
const burning = ['*', '+', '·', '.'];
const font = '15px ui-monospace, SFMono-Regular, Menlo, monospace';
/** Seconds a rocket climbs, a burst lasts, and the sky waits before the next rocket. */
const climb = 0.9;
const burn = 2.2;
const wait = { least: 0.7, most: 1.6 };
/** How many can be up at once, however often the page is pressed. */
const mostShells = 6;
/** How quickly a spark is slowed by the air, and how far it has fallen after a second, in pixels. */
const drag = 2.6;
const fall = 16;
/** How far behind its spark, in seconds, a trail's ember is. */
const trail = 0.14;

type Spark = { angle: number; reach: number; late: number };
type Shell = { x: number; y: number; born: number; colour: number; sparks: Spark[] };

const between = (least: number, most: number) => least + Math.random() * (most - least);

/**
 * Two rings of sparks, the inner one at half the reach, each a little out of true. A small burst,
 * as on a phone, has fewer, so they stay apart.
 */
function burst(reach: number): Spark[] {
  const count = Math.round(Math.min(18, Math.max(10, reach / 6)));
  return [
    { count, reach },
    { count: Math.round(count * 0.55), reach: reach * 0.5 },
  ].flatMap((ring) =>
    Array.from({ length: ring.count }, (_, index) => ({
      angle: ((index + between(-0.2, 0.2)) / ring.count) * Math.PI * 2,
      reach: ring.reach * between(0.88, 1.08),
      late: between(0, 0.25),
    })),
  );
}

/**
 * New Year's fireworks over the name at the foot of a page, in the snow's own characters. One goes
 * up every second or so, and one more wherever the name is pressed; it takes no clicks itself. No
 * burst flashes: each opens and fades. It is not drawn while it is out of view, and with reduced
 * motion it is one still frame.
 */
export function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // As the snow: a dozen and a half frames a second on a phone, thirty with a mouse.
    const pause = window.matchMedia('(pointer: coarse)').matches ? 1000 / 18 - 4 : 1000 / 30 - 4;
    let width = 0;
    let height = 0;
    let shells: Shell[] = [];
    let colours: string[] = [];
    let visible = false;
    let frame = 0;
    let drawn = 0;
    // The fireworks' own time, in seconds, which stands still while they are out of view.
    let now = 0;
    let next = 0;

    function launch(x: number, y: number, born = now) {
      if (shells.length >= mostShells) return;
      const reach = Math.min(130, width * 0.2, height * 0.42) * between(0.75, 1);
      shells.push({
        x,
        y,
        born,
        colour: Math.floor(Math.random() * colours.length),
        sparks: burst(reach),
      });
    }

    /** A spark this many seconds after its burst: fast at first, then slowed and falling. */
    function drawSpark({ angle, reach }: Spark, x: number, y: number, open: number, mark: string) {
      const out = reach * (1 - Math.exp(-drag * open));
      context?.fillText(
        mark,
        x + Math.cos(angle) * out,
        y + Math.sin(angle) * out + fall * open ** 2,
      );
    }

    function drawShell({ x, y, born, colour, sparks }: Shell) {
      if (!context) return;
      const age = now - born;
      context.fillStyle = colours[colour];
      if (age < climb) {
        // Fast off the ground and slow at the top, with two embers after it.
        for (let ember = 0; ember < 3; ember++) {
          const part = Math.max(0, age - ember * 0.05) / climb;
          context.globalAlpha = 0.8 - ember * 0.25;
          context.fillText(burning[ember + 1], x, height + (y - height) * (1 - (1 - part) ** 2));
        }
        return;
      }
      const open = age - climb;
      const lit = Math.min(1, open * 6);
      for (const spark of sparks) {
        const life = open / (burn - spark.late);
        if (life >= 1) continue;
        const stage = Math.floor(life * burning.length);
        context.globalAlpha = lit * (1 - life ** 4);
        drawSpark(spark, x, y, open, burning[stage]);
        if (open <= trail) continue;
        context.globalAlpha *= 0.5;
        drawSpark(spark, x, y, open - trail, burning[Math.min(stage + 1, burning.length - 1)]);
      }
    }

    function draw() {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      context.font = font;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      for (const shell of shells) drawShell(shell);
      context.globalAlpha = 1;
    }

    /** The one frame of reduced motion: three bursts, open. */
    function drawStill() {
      const opened = now - climb - 0.6;
      shells = [];
      launch(width * 0.2, height * 0.42, opened);
      launch(width * 0.52, height * 0.3, opened);
      launch(width * 0.82, height * 0.45, opened);
      draw();
    }

    function resize() {
      if (!canvas || !context) return;
      const scale = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      if (still) drawStill();
      else draw();
    }

    function loop(time: number) {
      frame = requestAnimationFrame(loop);
      if (time - drawn < pause) return;
      now += Math.min(0.1, (time - drawn) / 1000);
      drawn = time;
      shells = shells.filter((shell) => now - shell.born < climb + burn);
      if (now >= next) {
        launch(width * between(0.1, 0.9), height * between(0.25, 0.55));
        next = now + between(wait.least, wait.most);
      }
      draw();
    }

    // The colours are set per product and theme in global.css, and read only when the theme changes.
    const read = () => {
      const style = getComputedStyle(canvas);
      colours = ['--spark-1', '--spark-2', '--spark-3'].map((name) =>
        style.getPropertyValue(name).trim(),
      );
    };
    // Watched on the window, as it takes no pointer events of its own.
    function onPointerDown(event: PointerEvent) {
      if (!canvas || !visible) return;
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      if (x >= 0 && y >= 0 && x <= box.width && y <= box.height) launch(x, y);
    }

    read();
    resize();
    const sized = new ResizeObserver(resize);
    sized.observe(canvas);
    const unthemed = onThemeChange(() => {
      read();
      if (still) drawStill();
    });
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return;
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(loop);
    });
    if (!still) {
      seen.observe(canvas);
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
    }

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      unthemed();
      seen.disconnect();
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="fireworks" />;
}
