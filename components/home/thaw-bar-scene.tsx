'use client';

import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import { BarItemView } from '@/components/desktop/bar-item';
import { MenuBar } from '@/components/desktop/menu-bar';
import { barItems, initialMenuBar, menuBarReducer } from '@/components/desktop/menu-bar-model';
import type { Appearance } from '@/components/desktop/model';
import { Segments } from './bar-pieces';
import { whole } from './moments';
import { Scene, useSeen } from './scene';
import './thaw-bar-scene.css';

// The feature's own name and sentence on /features (lib/thaw-all-features.ts).
const feature = {
  title: 'Row, column or grid',
  detail: 'Lay hidden items out in one row, stacked, or in a grid with the columns you set.',
};

// ThawBarLayout.swift's three, by the names the feature gives them.
const layouts = [
  { id: 'row', label: 'Row' },
  { id: 'column', label: 'Column' },
  { id: 'grid', label: 'Grid' },
] as const;
type Layout = (typeof layouts)[number]['id'];

// A grid's columns are a setting. Three leaves the demo's five items a short second row.
const columns = 3;

const hidden = initialMenuBar.sections.hidden.filter((id) => barItems[id]?.kind !== 'marker');

// What the scene shows once by itself when it is first seen, and how long each stays.
const tour: Layout[] = ['grid', 'column', 'row'];
const stays = 1500;
// How long the glass takes from one shape to the next, in milliseconds, and how it lands.
const morph = { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' };

type Place = { left: number; top: number; width: number; height: number };
type Shape = { width: number; height: number; radius: number; items: Map<string, Place> };

const placeOf = (element: HTMLElement): Place => ({
  left: element.offsetLeft,
  top: element.offsetTop,
  width: element.offsetWidth,
  height: element.offsetHeight,
});

/** Where the glass and each item are, measured from the bar's own corner. */
function shapeOf(bar: HTMLElement): Shape {
  const glass = bar.querySelector<HTMLElement>('.home-thawbar-glass');
  const items = new Map<string, Place>();
  for (const item of bar.querySelectorAll<HTMLElement>('.home-thawbar-item')) {
    items.set(item.dataset.id ?? '', placeOf(item));
  }
  const radius = glass ? Number.parseFloat(getComputedStyle(glass).borderTopLeftRadius) : 0;
  return {
    width: bar.offsetWidth,
    height: bar.offsetHeight,
    radius: Math.min(radius, bar.offsetHeight / 2),
    items,
  };
}

/** The Thaw Bar's layouts as one of the scenes on Thaw's front page. */
export function ThawBarScene() {
  const piece = useRef<HTMLDivElement>(null);
  const seen = useSeen(piece);
  return (
    <Scene feature={feature} kind="small" piece={piece}>
      <ThawBarPiece seen={seen} />
    </Scene>
  );
}

/** Where the hidden items show: in the Thaw Bar, in the menu bar on the left, or in the notch. */
export type ThawBarPlace = 'bar' | 'left' | 'notch';

/**
 * The Thaw Bar in each of its layouts, with or without the names under its icons, under a
 * menu bar whose dot opens and closes it. It moves as the app's does: the glass grows out of
 * the menu bar and goes back quicker than it came (PanelMorph.swift), one shape becomes the
 * next with its items carried along, and the highlight slides from icon to icon.
 */
export function ThawBarPiece({
  seen,
  appearance = whole,
  place = 'bar',
  names = true,
  onLayout,
}: {
  /** Whether the piece has come into view, which starts its tour of the layouts. */
  seen: boolean;
  appearance?: Appearance;
  /** Where the hidden items show. Anywhere but in the Thaw Bar, it is put away. */
  place?: ThawBarPlace;
  /** Whether names under the icons are offered. */
  names?: boolean;
  /** Called when the visitor chooses a layout, which is the Thaw Bar's alone. */
  onLayout?: () => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const was = useRef<Shape>(undefined);
  const open = place === 'bar';
  const [model, dispatch] = useReducer(menuBarReducer, {
    ...initialMenuBar,
    thawBar: true,
    hiddenShown: true,
  });
  const [layout, setLayout] = useState<Layout>('row');
  const [named, setNamed] = useState(false);
  const [touched, setTouched] = useState(false);
  const [lit, setLit] = useState<Place>();

  /** Keeps the shape the bar has now, for the next one to start from. */
  const keep = useCallback(() => {
    if (bar.current) was.current = shapeOf(bar.current);
    setLit(undefined);
  }, []);

  useEffect(() => {
    if (!seen || touched) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers = tour.map((next, index) =>
      window.setTimeout(
        () => {
          keep();
          setLayout(next);
        },
        stays * (index + 1),
      ),
    );
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, [seen, touched, keep]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: it runs when the shape has changed
  useLayoutEffect(() => {
    const element = bar.current;
    const from = was.current;
    was.current = undefined;
    if (!element || !from) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to = shapeOf(element);
    element.querySelector<HTMLElement>('.home-thawbar-glass')?.animate(
      [
        { width: `${from.width}px`, height: `${from.height}px`, borderRadius: `${from.radius}px` },
        { width: `${to.width}px`, height: `${to.height}px`, borderRadius: `${to.radius}px` },
      ],
      morph,
    );
    // The bar keeps its top right corner, so an item's way is measured from there.
    for (const item of element.querySelectorAll<HTMLElement>('.home-thawbar-item')) {
      const id = item.dataset.id ?? '';
      const [old, now] = [from.items.get(id), to.items.get(id)];
      if (!old || !now) continue;
      const x = to.width - now.left - (from.width - old.left);
      const y = old.top - now.top;
      if (x === 0 && y === 0) continue;
      item.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], morph);
    }
  }, [layout, named]);

  const toggle = () => dispatch({ type: 'toggle-hidden' });
  /** A choice of the visitor's: the tour ends, and a bar put away comes back to show it. */
  const choose = (change: () => void) => {
    setTouched(true);
    keep();
    change();
    dispatch({ type: 'set', change: { hiddenShown: true } });
    onLayout?.();
  };

  return (
    <>
      <div
        className="home-scene-bar"
        data-shown={model.hiddenShown}
        data-notch={appearance.shape === 'notch'}
      >
        <MenuBar
          model={model}
          dispatch={dispatch}
          appearance={appearance}
          showIcon
          hideMenus={false}
          settingsOpen={false}
          onMenu={toggle}
          inNotch={place === 'notch'}
          keptLeft={place === 'left'}
        />
      </div>
      <div className="home-thawbar-room">
        <div className="home-thawbar-stage">
          <div ref={bar} className="home-thawbar-bar" data-open={open && model.hiddenShown}>
            <span
              aria-hidden
              className="home-thawbar-glass menu-glass absolute"
              data-round={layout === 'row' && !named}
            />
            <span
              aria-hidden
              className="home-thawbar-lit"
              data-on={lit !== undefined}
              style={
                lit && {
                  width: lit.width,
                  height: lit.height,
                  transform: `translate(${lit.left}px, ${lit.top}px)`,
                }
              }
            />
            <ul
              className="home-thawbar-panel"
              data-layout={layout}
              data-named={named}
              aria-hidden={!(open && model.hiddenShown)}
              aria-label="Thaw Bar"
              style={{ '--columns': columns } as CSSProperties}
              onPointerLeave={() => setLit(undefined)}
            >
              {hidden.map((id) => (
                <li
                  key={id}
                  data-id={id}
                  className="home-thawbar-item"
                  title={barItems[id].name}
                  onPointerEnter={(event) =>
                    event.pointerType === 'mouse' && setLit(placeOf(event.currentTarget))
                  }
                >
                  <span className="home-thawbar-glyph">
                    <BarItemView id={id} />
                  </span>
                  {named && <span className="home-thawbar-name">{barItems[id].name}</span>}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="home-thawbar-choices">
          <Segments
            name="Layout"
            options={layouts.map(({ id, label }) => ({
              label,
              on: layout === id,
              choose: () => choose(() => setLayout(id)),
            }))}
          />
          {names && (
            <div className="home-thawbar-names">
              <Segments
                name="Names"
                options={[
                  {
                    label: 'Names below icons',
                    on: named,
                    choose: () => choose(() => setNamed(!named)),
                  },
                ]}
              />
              <span className="home-scene-beta">3.1 beta</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
