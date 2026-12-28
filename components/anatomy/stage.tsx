'use client';

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react';
import type { AnatomyStep } from '@/lib/anatomy';
import { type AppId, apps, atRest, type BarState, follow, items, places } from './model';

const firstItem = (app: AppId) => items.find((item) => 'app' in item && item.app === app)?.id;

/** What each layer did, in the order it happens. */
function told({ hidden, shown }: BarState, last: AppId | undefined) {
  if (!last) return 'All of them are in Visible.';
  const app = apps.find(({ id }) => id === last);
  const [its, are] = app && 'two' in app ? ['Both of its items', 'are'] : ['Its item', 'is'];
  if (!hidden.includes(last)) {
    return `${app?.name}: back in Visible. The switch is on, and MenuBarAgent draws ${its.toLowerCase()} again.`;
  }
  if (shown) {
    return `${app?.name}: still in Hidden, and shown for now. ${its} ${are} on the bar, left of the visible ones.`;
  }
  return `${app?.name}: in Hidden. The order is written, the switch is off, and MenuBarAgent takes ${its.toLowerCase()} off the bar.`;
}

/**
 * The drawing and the text beside it. The drawing comes ready from the server; this says which
 * layer the reader is at, and where each moving part is, and the styles do the rest.
 */
export function AnatomyStage({
  head,
  steps,
  figure,
  crops,
  glyphs,
  after,
}: {
  /** The page's own head, which opens the column the text is in. */
  head: ReactNode;
  steps: AnatomyStep[];
  figure: ReactNode;
  /** The drawing cut to each step, for a reader who has motion or scripts off. */
  crops: ReactNode[];
  glyphs: Record<string, ReactNode>;
  after: ReactNode;
}) {
  const [step, setStep] = useState(0);
  const [bar, setBar] = useState<BarState>(atRest);
  const [last, setLast] = useState<AppId>();
  const [pick, setPick] = useState<string>();
  const parts = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    // A step begins when its text comes to where it is read: the middle of a wide window, and on
    // a phone the part of the screen under the drawing.
    const wide = window.matchMedia('(min-width: 64rem)');
    let seen: IntersectionObserver | undefined;
    const watch = () => {
      seen?.disconnect();
      seen = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) setStep(parts.current.indexOf(entry.target as HTMLElement));
          }
        },
        { rootMargin: wide.matches ? '-55% 0px -45% 0px' : '-74% 0px -26% 0px' },
      );
      for (const part of parts.current) if (part) seen.observe(part);
    };
    watch();
    wide.addEventListener('change', watch);
    return () => {
      wide.removeEventListener('change', watch);
      seen?.disconnect();
    };
  }, []);

  const toggle = (app: AppId) => {
    setLast(app);
    setBar(({ hidden, shown }) => {
      const next = hidden.includes(app) ? hidden.filter((id) => id !== app) : [...hidden, app];
      return { hidden: next, shown: shown && next.length > 0 };
    });
  };
  const reveal = () => setBar(({ hidden, shown }) => ({ hidden, shown: !shown }));

  const press = (target: EventTarget) => {
    const id = (target as Element).closest?.('[data-item]')?.getAttribute('data-item');
    const own = (target as Element).closest?.('[data-app]')?.getAttribute('data-app');
    const item = items.find((entry) => entry.id === id);
    const app = own ?? (item && 'app' in item ? item.app : undefined);
    if (app) toggle(app as AppId);
    else if (id === 'thaw' && bar.hidden.length > 0) reveal();
  };

  const at = (last && firstItem(last)) || 'shottr';
  return (
    <div
      className="anatomy"
      data-step={steps[step].id}
      data-pick={steps[step].layers ? pick : undefined}
      style={{ ...places(bar), ...follow(bar, at) } as CSSProperties}
    >
      {head}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for a pointer; the switches beside the text do the same */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: as above */}
      <div className="anatomy-figure" onClick={(event) => press(event.target)}>
        {figure}
      </div>
      <div className="anatomy-steps">
        {steps.map(({ id, title, said, layers }, index) => (
          <section
            key={id}
            aria-labelledby={`anatomy-${id}`}
            className="anatomy-step"
            data-current={index === step || undefined}
            ref={(element) => {
              parts.current[index] = element;
            }}
          >
            <div className="anatomy-said">
              <h2 id={`anatomy-${id}`} className="font-display">
                {title}
              </h2>
              {said.map((text) => (
                <p key={text}>{text}</p>
              ))}
              {layers && (
                <ol className="anatomy-layers">
                  {layers.map((layer, place) => (
                    <li key={layer.id}>
                      <button
                        type="button"
                        data-on={pick === layer.id || undefined}
                        onPointerEnter={() => setPick(layer.id)}
                        onPointerLeave={() => setPick(undefined)}
                        onFocus={() => setPick(layer.id)}
                        onBlur={() => setPick(undefined)}
                        onClick={() => setPick(layer.id)}
                      >
                        <span>{String(place + 1).padStart(2, '0')}</span>
                        <b>{layer.name}</b>
                        <span>{layer.does}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              {id === 'hide' && (
                <div className="anatomy-try">
                  <ul>
                    {apps.map((app) => {
                      const away = bar.hidden.includes(app.id);
                      return (
                        <li key={app.id}>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={!away}
                            aria-label={`${app.name} in Visible`}
                            onClick={() => toggle(app.id)}
                          >
                            {glyphs[app.id]}
                            <span>{app.name}</span>
                            <span className="anatomy-where">{away ? 'Hidden' : 'Visible'}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    className="anatomy-reveal"
                    disabled={bar.hidden.length === 0}
                    onClick={reveal}
                  >
                    {bar.shown ? 'Hide them again' : 'Show hidden items'}
                  </button>
                  <p role="status">{told(bar, last)}</p>
                </div>
              )}
            </div>
            {crops[index]}
          </section>
        ))}
        {after}
      </div>
    </div>
  );
}
