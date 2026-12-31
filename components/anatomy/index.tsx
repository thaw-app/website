import { type AnatomyStep, anatomySources } from '@/lib/anatomy';
import './anatomy.css';
import type { CSSProperties, ReactNode } from 'react';
import { IntentLink as Link } from '@/components/intent-link';
import { Mac } from './figure';
import { Glyph } from './glyphs';
import { apps, atRest, follow, places } from './model';
import { project, type Vec } from './solid';
import { AnatomyStage } from './stage';

/** Half the drawing's width and height, and the middle of it, in the drawing's own units. */
const view = { w: 222, h: 218, x: 66, y: -8 };

/** What each step looks at: a point in the Mac, and how close, on a wide window and on a phone,
 * which may look at another point (off). */
const looks: Record<string, { at: Vec; near: number; phone: number; off?: Vec }> = {
  mac: { at: [170, 88, 119], near: 1, phone: 0.96 },
  bar: { at: [158, -39, 177], near: 1.32, phone: 1.92, off: [227, -45, 183] },
  items: { at: [176, -40, 178], near: 1.4, phone: 2.1, off: [245, -45, 183] },
  agent: { at: [158, 25, 186.5], near: 1.15, phone: 1.08, off: [168, 25, 186.5] },
  thaw: { at: [158, 51, 193], near: 1.1, phone: 0.98, off: [150, 51, 193] },
  hide: { at: [150, 96, 124], near: 0.95, phone: 0.9 },
};

function crop(id: string) {
  const { at, near } = looks[id];
  const [x, y] = project(at);
  const [w, h] = [view.w / near, view.h / near];
  return `${x - w} ${y - h} ${w * 2} ${h * 2}`;
}

const cameras = Object.entries(looks)
  .map(([id, { at, near, phone, off = at }]) => {
    const look = (point: Vec, k: number) => {
      const [x, y] = project(point);
      return `translate(${(view.x - x * k).toFixed(1)}px,${(view.y - y * k).toFixed(1)}px) scale(${k})`;
    };
    return `.anatomy[data-step="${id}"]{--look:${look(at, near)};--look-phone:${look(off, phone)}}`;
  })
  .join('');

const described =
  'A MacBook drawn in white lines. The layers of its menu bar stand out from the screen, one in front of the other: WindowServer, MenuBarAgent, the bar itself, and Thaw.';

/** The whole Mac and what it stands on, with no room to spare round it. */
const whole = '-111 -232 442 424';

/** The drawing as a picture that stays as it is: the Mac open, with every part in it. All of
 * it, or cut to what one step looks at. */
export function AnatomyPicture({ look }: { look?: keyof typeof looks }) {
  return (
    <div
      className="anatomy-picture"
      style={{ ...places(atRest), ...follow(atRest, 'shottr') } as CSSProperties}
    >
      <svg viewBox={look ? crop(look) : whole} role="img" aria-label={described}>
        <g className="an-mac">
          <Mac />
        </g>
      </svg>
    </div>
  );
}

export function Anatomy({ head, steps }: { head: ReactNode; steps: AnatomyStep[] }) {
  return (
    <>
      <style>{cameras}</style>
      <AnatomyStage
        head={head}
        steps={steps}
        glyphs={Object.fromEntries(
          apps.map(({ id }) => [
            id,
            <svg key={id} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
              <Glyph id={id} />
            </svg>,
          ]),
        )}
        figure={
          <svg
            viewBox={`${view.x - view.w} ${view.y - view.h} ${view.w * 2} ${view.h * 2}`}
            role="img"
            aria-label={described}
          >
            <g className="an-camera">
              <g id="anatomy-drawing" className="an-mac">
                <Mac />
              </g>
            </g>
          </svg>
        }
        crops={steps.map(({ id }) =>
          id === 'mac' ? null : (
            <svg key={id} viewBox={crop(id)} aria-hidden className="anatomy-crop">
              <use href="#anatomy-drawing" />
            </svg>
          ),
        )}
        after={
          <p className="anatomy-more">
            {anatomySources.map(({ text, href }) => (
              <Link key={href} href={href} className="tap link">
                {text}
              </Link>
            ))}
          </p>
        }
      />
    </>
  );
}
