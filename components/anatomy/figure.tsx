import { type CSSProperties, type ReactNode, useId } from 'react';
import { Glyph } from './glyphs';
import { Keyboard } from './keyboard';
import { type AppId, apps, type ItemId, items, lid, pitch, screen } from './model';
import {
  at,
  caseEdge,
  circle,
  floor,
  front,
  lay,
  line,
  mixOf,
  nearSide,
  type Point,
  path,
  project,
  rect,
  type Solid,
  shift,
  side,
  solid,
  together,
  type Vec,
} from './solid';

const W = 330;
const D = 233.5;
/** The top of the case, once the keyboard is off it. */
const RIM = 10.1;
const BENCH = 2;

const moves = (name: string) =>
  ({ '--x': `var(--${name}-x)`, '--y': `var(--${name}-y)` }) as CSSProperties;

/** One face of a solid's side. Between two whole tones it carries its own mix. */
function Side({ d, tone }: { d: string; tone: number }) {
  const whole = Number.isInteger(tone);
  return (
    <path
      d={d}
      className={whole ? `an-tone-${tone}` : `an-tone-${Math.round(tone)} an-soft`}
      style={whole ? undefined : ({ '--mix': `${mixOf(tone)}%` } as CSSProperties)}
      stroke="none"
    />
  );
}

function Part({ of: part, className }: { of: Solid; className?: string }) {
  return (
    <g className={className}>
      {part.sides.map(({ d, tone }) => (
        <Side key={d.slice(0, 24) + tone} d={d} tone={tone} />
      ))}
      <path d={part.cap} className={`an-tone-${Math.round(part.capTone)}`} />
      <path d={part.edges} fill="none" />
    </g>
  );
}

const up = (points: Point[], z: number) => points.map(([x, y]) => [x, y, z] as Vec);

/** The light an edge catches: a line just inside the near edges of a top, from one end of
 * them to the other. */
function bevel(x: number, y: number, w: number, d: number, z: number, r: number, by = 1.3) {
  const outer = nearSide(rect(x, y, w, d, r));
  const inner = nearSide(rect(x + by, y + by, w - 2 * by, d - 2 * by, Math.max(0.6, r - by)));
  return line(up([outer[0], ...inner, outer[outer.length - 1]], z));
}

/** A screw from above: the rim of its head and its slot. */
const screw = (x: number, y: number, z: number, r = 1.5) =>
  line(up(circle(x, y, r, 12), z), true) +
  line([
    [x - r * 0.6, y + r * 0.25, z],
    [x + r * 0.6, y - r * 0.25, z],
  ]);

/** Where a pipe goes into a wall that faces the reader: a plate on the wall, round the pipe. */
const socket = (x: number, y: number): Solid =>
  solid(front(y), rect(x - 2.9, -6.8, 5.8, 4.8, 1.3), 0, 1.1);

const box = (x: number, y: number, w: number, d: number, from: number, to: number, r = 0): Solid =>
  solid(floor(), rect(x, y, w, d, r), from, to);

/** A pipe lying on the bench: a line in the line colour with a thinner one of the ground on it. */
function Pipe({ path, hot }: { path: Vec[]; hot?: boolean }) {
  const d = line(path);
  return (
    <g className={hot ? 'an-hot' : undefined} fill="none" strokeLinejoin="round">
      <path d={d} className="an-pipe" />
      <path d={d} className="an-pipe-core" />
    </g>
  );
}

const Laid = ({ m, children }: { m: string; children: ReactNode }) => (
  <g transform={m} className="an-ink">
    {children}
  </g>
);

/* ---- The Mac ---- */

const glass = { left: 4.6, top: 4.6, width: W - 9.2 };
const panelHeight = (glass.width * 1964) / 3024;
const shoulder = 'C146 4.6 146.5 5.3 146.5 6.3V11.8Q146.5 16 150.7 16';
const rightShoulder = 'Q183.5 16 183.5 11.8V6.3C183.5 5.3 184 4.6 185.2 4.6';
const leftBar = `M4.6 16V13A8.4 8.4 0 0 1 13 4.6H144.8${shoulder}Z`;
const rightBar = `M179.3 16${rightShoulder}H317A8.4 8.4 0 0 1 325.4 13V16Z`;

function Lid() {
  const sky = useId();
  const shell = solid(screen, rect(0, 0, W, lid.height, 13), -4.1, 0);
  const bottom = glass.top + panelHeight;
  const lit = `M4.6 ${bottom}V13A8.4 8.4 0 0 1 13 4.6H144.8${shoulder}H179.3${rightShoulder}H317A8.4 8.4 0 0 1 325.4 13V${bottom}Z`;
  const on = (points: Point[]) =>
    line(
      points.map(([u, v]) => at(screen, u, v)),
      true,
    );
  const berg: Point[] = [
    [104, 128],
    [122, 96],
    [131, 101],
    [150, 64],
    [163, 77],
    [172, 70],
    [190, 104],
    [199, 100],
    [219, 128],
  ];
  const below: Point[] = [
    [96, 128],
    [228, 128],
    [214, 150],
    [196, 163],
    [181, 182],
    [160, 190],
    [141, 178],
    [122, 160],
  ];
  const facets: Point[][] = [
    [
      [150, 64],
      [146, 96],
      [158, 128],
    ],
    [
      [146, 96],
      [122, 96],
    ],
    [
      [172, 70],
      [168, 99],
      [181, 128],
    ],
    [
      [168, 99],
      [146, 96],
    ],
    [
      [168, 99],
      [190, 104],
    ],
    [
      [131, 101],
      [128, 128],
    ],
  ];
  const deep: Point[][] = [
    [
      [128, 128],
      [141, 153],
      [160, 190],
    ],
    [
      [181, 128],
      [168, 156],
      [160, 190],
    ],
    [
      [141, 153],
      [168, 156],
      [196, 163],
    ],
    [
      [141, 153],
      [122, 160],
    ],
  ];
  const open = (lines: Point[][]) =>
    lines.map((points) => line(points.map(([u, v]) => at(screen, u, v)))).join('');
  const ripples = [
    [22, 137, 78],
    [40, 146, 84],
    [246, 137, 308],
    [236, 146, 290],
    [20, 158, 60],
    [262, 158, 316],
  ];
  /* A ripple has no end to stop at, so it thins out at both: a few short pieces, each fainter. */
  const fade = [0.2, 0.45, 0.7];
  const piece = 3;
  const ends = fade.map((_, step) =>
    open(
      ripples.flatMap(([a, v, b]): Point[][] => [
        [
          [a + step * piece, v],
          [a + (step + 1) * piece, v],
        ],
        [
          [b - (step + 1) * piece, v],
          [b - step * piece, v],
        ],
      ]),
    ),
  );
  return (
    <g className="an-lid">
      <Part of={shell} />
      <g transform={lay(screen)}>
        <rect
          x="1"
          y="1"
          width={W - 2}
          height={lid.height - 2}
          rx="12"
          className="an-bezel"
          stroke="none"
        />
        <defs>
          <linearGradient id={sky} x2="0" y2="1">
            <stop stopColor="var(--glass)" />
            <stop offset=".592" stopColor="var(--horizon)" />
            <stop offset=".592" stopColor="var(--ground)" />
            <stop offset="1" stopColor="var(--glass)" />
          </linearGradient>
        </defs>
        <path d={lit} fill={`url(#${sky})`} className="an-fine" />
        <circle cx="165" cy="9.2" r="2.25" className="an-tone-1 an-fine" />
        <circle cx="165" cy="9.2" r="1.35" className="an-tone-4" stroke="none" />
        <circle cx="164.55" cy="8.8" r=".52" className="an-ink" />
      </g>
      <g className="an-fine" fill="none">
        <path d={on(below)} className="an-sea" stroke="none" />
        <path d={on(berg)} className="an-ice" stroke="none" />
        <g stroke="none">
          <path
            d={on([
              [150, 64],
              [146, 96],
              [133.56, 96],
              [131, 101],
            ])}
            className="an-tone-7"
          />
          <path
            d={on([
              [168, 99],
              [190, 104],
              [199, 100],
              [219, 128],
              [181, 128],
            ])}
            className="an-tone-3"
          />
          <path
            d={on([
              [150, 64],
              [163, 77],
              [172, 70],
              [168, 99],
              [146, 96],
            ])}
            className="an-tone-6"
          />
          <path
            d={on([
              [128, 128],
              [141, 153],
              [168, 156],
              [181, 128],
            ])}
            className="an-tone-2"
          />
        </g>
        <path d={on(berg) + on(below)} />
        <path d={open(deep)} className="an-faint" />
        <path
          d={open([
            [
              [glass.left, 128],
              [glass.left + glass.width, 128],
            ],
          ])}
        />
        <path d={open(facets)} />
        <path
          d={open(
            ripples.map(
              ([a, v, b]) =>
                [
                  [a + fade.length * piece, v],
                  [b - fade.length * piece, v],
                ] as Point[],
            ),
          )}
          className="an-faint an-butt"
        />
        {ends.map((d, step) => (
          <path key={d.slice(0, 24)} d={d} className="an-faint an-butt" opacity={fade[step]} />
        ))}
      </g>
    </g>
  );
}

/** A layer of the bar: as wide as the screen, as tall as the notch, and cut by it. */
function Plate() {
  return (
    <g transform={lay(screen)}>
      <g className="an-bar-edge">
        <path
          d="M8.3 6.3Q10.4 3.3 15 3.3H146.8C148 3.3 148.5 4 148.5 5V10.5Q148.5 13.7 150.7 16H13Z"
          className="an-tone-3"
        />
        <path
          d="M183.5 6.3Q183.5 4.6 185.2 4.6L187.2 3.3H319A8.4 8.4 0 0 1 327.4 11.7V14.7L325.4 16H190Z"
          className="an-tone-3"
        />
      </g>
      <path d={leftBar + rightBar} className="an-tone-5" />
    </g>
  );
}

const onScreen = (points: Point[]) =>
  line(
    points.map(([u, v]) => at(screen, u, v)),
    true,
  );

/** One of the layers the bar comes through, with its name where the bar has its menus. */
function Strip({
  id,
  name,
  hot,
  children,
}: {
  id: string;
  name: string;
  hot?: boolean;
  children: ReactNode;
}) {
  return (
    <g className={hot ? 'an-strip an-hot' : 'an-strip'} data-strip={id} data-part={id}>
      <Plate />
      <Laid m={lay(screen, 13, 12.65, 1)}>
        <text fontSize="6.8" fontWeight="600">
          {name}
        </text>
      </Laid>
      {children}
    </g>
  );
}

/** Where an item stands on the bar, counted from the first. */
const slot = (n: number) => 193 + (n + 0.5) * pitch.bar;

/** WindowServer, which shows every window on the display. The bar's is one of them. */
function Server() {
  return (
    <Strip id="os" name="WindowServer">
      <path
        d={onScreen(rect(8.6, 6.2, 134.2, 8.2, 3.4)) + onScreen(rect(191.5, 6.2, 129, 8.2, 2.4))}
        className="an-fine"
        fill="none"
      />
    </Strip>
  );
}

/** MenuBarAgent, which draws the whole bar in one window, with a switch for each app. */
function Drawer() {
  const under: Record<AppId, number> = { shottr: 0, flux: 1, monitor: 2.5, droppy: 4 };
  return (
    <Strip id="agent" name="MenuBarAgent">
      {apps.map(({ id }) => {
        const u = slot(under[id]);
        return (
          <g key={id} data-app={id} className="an-switch">
            <path d={onScreen(rect(u - 4.9, 7, 9.8, 6.2, 3.1))} className="an-tone-1" />
            <path
              d={onScreen(rect(u - 4.9, 7, 9.8, 6.2, 3.1))}
              className="an-switch-on an-fade"
              style={{ opacity: `var(--${id}-on)` }}
            />
            <g className="an-move" style={moves(`${id}-flip`)}>
              <path d={onScreen([...circle(u + 1.8, 10.1, 2.1, 16)])} className="an-tone-0" />
            </g>
          </g>
        );
      })}
    </Strip>
  );
}

/** Thaw, in front of the bar: its three sections, with a mark for each item in the one it is
 * in. Always Hidden and Hidden are left of the notch here, and Visible right of it. */
function Sections() {
  return (
    <Strip id="thaw" name="Thaw" hot>
      <path
        d={
          onScreen(rect(68, 6.2, 34, 8.2, 2.4)) +
          onScreen(rect(105.5, 6.2, 36.5, 8.2, 2.4)) +
          onScreen(rect(191.5, 6.2, 129, 8.2, 2.4))
        }
        className="an-lane"
      />
      {items.map(({ id }) => (
        <g key={id} className="an-move an-late" style={moves(`${id}-mark`)}>
          <path d={onScreen([...circle(0, 10.3, 1.5, 12)])} className="an-led" />
        </g>
      ))}
    </Strip>
  );
}

function Bar() {
  const menus = [
    ['Finder', 27, 600],
    ['File', 58, 400],
    ['Edit', 76, 400],
    ['View', 95, 400],
    ['Go', 117, 400],
  ] as const;
  return (
    <g className="an-bar an-strip" data-layer="bar" data-strip="bar" data-part="bar">
      <Plate />
      <Laid m={lay(screen, 13, 6.1, 0.5)}>
        <path d="M12.200 8.500c0-1.800 1.500-2.600 1.500-2.600-.9-1.200-2.200-1.400-2.700-1.400-1.100-.1-2.200.7-2.800.7S6.800 4.500 5.800 4.500C4.500 4.500 3.300 5.300 2.700 6.400c-1.300 2.200-.3 5.500.9 7.300.6.9 1.300 1.900 2.300 1.800.9 0 1.300-.6 2.400-.6s1.400.6 2.400.6 1.600-.9 2.200-1.700c.7-1 1-2 1-2s-1.700-.7-1.700-3.300ZM10.400 3.300c.5-.6.8-1.400.7-2.300-.7 0-1.600.5-2.100 1.100-.5.5-.9 1.400-.8 2.200.8.100 1.700-.4 2.200-1Z" />
      </Laid>
      {menus.map(([name, u, weight]) => (
        <Laid key={name} m={lay(screen, u, 12.65, 1)}>
          <text fontSize="6.8" fontWeight={weight}>
            {name}
          </text>
        </Laid>
      ))}
      {items.map(({ id }) => (
        <g key={id} className="an-move an-bar-item" data-item={id} style={moves(`${id}-bar`)}>
          <g style={{ opacity: `var(--${id}-on)` }} className="an-fade">
            <path
              d={line(
                rect(193, 4.6, pitch.bar, 11.4).map(([u, v]) => at(screen, u, v)),
                true,
              )}
              fill="transparent"
              stroke="none"
            />
            <Laid m={lay(screen, id === 'clock' ? 196.5 : 194.8, 5.9, 0.55)}>
              <Glyph id={id} />
            </Laid>
          </g>
        </g>
      ))}
    </g>
  );
}

const radius = 15;
const caseOuter = rect(0, 0, W, D, radius);
const caseInner = rect(5, 5, W - 10, D - 10, radius - 5);
const FOOT = 1.25;
const DECK = 11.1;
const roll = 4.2;

function Tray() {
  const shadow = useId();
  const inner = (z: number) => up(caseInner, z);
  const walls = solid(floor(), caseInner.toReversed(), BENCH, RIM);
  const feet = [16, D - 16].flatMap((y) =>
    [16, W - 16].map((x) => solid(floor(), circle(x, y, 11.5, 48), -FOOT, 0)),
  );
  return (
    <g>
      <defs>
        <filter id={shadow} x="-25%" y="-30%" width="150%" height="160%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g fill="#000" stroke="none" filter={`url(#${shadow})`}>
        <path d={line(up(caseOuter, -FOOT), true)} opacity=".65" />
        <path d={line(up(caseOuter, -FOOT - 6), true)} opacity=".25" />
      </g>
      <Part of={together(feet)} className="an-faint" />
      <path d={line(up(caseOuter, RIM), true)} className="an-tone-6" />
      <path d={line(inner(RIM), true)} className="an-tone-1" />
      <path d={line(inner(BENCH), true)} className="an-bench" />
      {walls.sides.map(({ d, tone }) => (
        <Side key={d.slice(0, 24)} d={d} tone={Math.max(1, tone - 1)} />
      ))}
      <path d={line(inner(RIM), true)} fill="none" />
      <path
        d={line(up(rect(9.5, 9.5, W - 19, D - 19, 7), BENCH), true)}
        className="an-faint"
        fill="none"
      />
    </g>
  );
}

function Clutch() {
  const barrel = (x: number, length: number) =>
    solid(side(x, 0), circle(-3.6, -DECK, 3.5, 48), -length, 0);
  return (
    <g className="an-fine">
      <Part of={barrel(35, 11)} />
      <Part of={barrel(W - 35, W - 70)} className="an-clutch" />
      <Part of={barrel(W - 24, 11)} />
    </g>
  );
}

function Hinge() {
  return (
    <g className="an-fine">
      {[24, W - 44].map((x) => (
        <g key={x}>
          <Part of={box(x, 5, 20, 9, BENCH, RIM, 1.8)} />
          <path d={screw(x + 5, 10.6, RIM) + screw(x + 15, 10.6, RIM)} className="an-tone-2" />
        </g>
      ))}
    </g>
  );
}

function Ports() {
  return (
    <g transform={lay(side(W, 0, DECK))} className="an-ports">
      <path
        className="an-bezel"
        d="M-42 1.55H-28Q-27 1.55-27 2.55V5L-29 6.7H-41L-43 5V2.55Q-43 1.55-42 1.55Z"
      />
      <path className="an-tone-4" d="M-41 3H-29V4.3L-30 5H-40L-41 4.3Z" />
      <rect className="an-bezel" x="-61" y="2" width="9.7" height="4.1" rx="2.05" />
      <rect
        className="an-tone-5"
        x="-59.6"
        y="3.65"
        width="6.9"
        height=".8"
        rx=".4"
        stroke="none"
      />
      <rect className="an-bezel" x="-98" y="2.45" width="26.4" height="3.2" rx=".8" />
      <rect x="-96.8" y="4.6" width="24" height=".4" rx=".2" className="an-tone-4" stroke="none" />
    </g>
  );
}

function NearWalls() {
  const shade = useId();
  const edge = (z: number, r = 0) => caseEdge(W, D, radius, r, z);
  const outer = nearSide(caseOuter);
  const inner = nearSide(caseInner);
  const top = edge(RIM);
  const skin = (r: number) => path([...edge(roll, r), ...top.toReversed()], true);
  const [x] = project([W - radius, D - radius, 0]);
  return (
    <g>
      <defs>
        <linearGradient id={shade} gradientUnits="userSpaceOnUse" x1={x - radius} x2={x + radius}>
          <stop stopColor="var(--case-front)" />
          <stop offset=".36" stopColor="var(--case-front)" />
          <stop offset="1" stopColor="var(--case-side)" />
        </linearGradient>
      </defs>
      <path d={skin(roll)} className="an-dark" />
      <path d={skin(0)} fill={`url(#${shade})`} stroke="none" />
      <path d={path(edge(roll))} className="an-faint" fill="none" />
      <path
        d={line([...up(outer, RIM), ...up(inner.toReversed(), RIM)], true)}
        className="an-tone-6"
        stroke="none"
      />
      <path d={path(top) + line(up(inner, RIM))} fill="none" />
    </g>
  );
}

function Deck() {
  const metal = useId();
  return (
    <g className="an-deck">
      <defs>
        <linearGradient id={metal} x1="0" y1="0" x2=".85" y2="1">
          <stop stopColor="var(--case-back)" />
          <stop offset=".6" stopColor="var(--case-top)" />
          <stop offset="1" stopColor="var(--case-light)" />
        </linearGradient>
      </defs>
      <path
        d={path(
          [...caseEdge(W, D, radius, 0, DECK), ...caseEdge(W, D, radius, 0, RIM - 0.45).reverse()],
          true,
        )}
        className="an-tone-4"
        stroke="none"
      />
      <g transform={lay(floor(DECK))}>
        <path
          fill={`url(#${metal})`}
          d="M15 0H23V6Q23 7.5 24.5 7.5H305.5Q307 7.5 307 6V0H315A15 15 0 0 1 330 15V218.5A15 15 0 0 1 315 233.5H199C196 233.5 196 230 192 230H138C134 230 134 233.5 131 233.5H15A15 15 0 0 1 0 218.5V15A15 15 0 0 1 15 0Z"
        />
        <path
          d="M131 233.5C134 233.5 134 230 138 230H192C196 230 196 233.5 199 233.5Z"
          className="an-tone-2 an-fine"
        />
        <rect x="95.8" y="137" width="138.4" height="86.6" rx="5.8" className="an-dark" />
        <rect x="96.7" y="138" width="136.6" height="85" rx="5" className="an-trackpad" />
      </g>
      <Keyboard z={DECK} />
    </g>
  );
}

/* ---- Inside ---- */

/** The logic board, which the rest stands on. */
const board = { top: BENCH + 1 };
/** What stands between an app and the Mac, each on the one before: Darwin on the logic board,
 * WindowServer on Darwin, AppKit on WindowServer. */
const DARWIN = board.top + 3;
const SERVER = DARWIN + 4;
const KIT = SERVER + 3.5;
/** How far each layer lifts off the one below, where the text names them. */
const APART = 4.5;

/** What belongs to one layer: the nth above the logic board. Drawn standing on the bench, it
 * can be stood `on` the layer instead. Where the text names the layers, each lifts off the one
 * below it, and what stands on it goes with it. */
function Level({ n, on, children }: { n: number; on?: number; children: ReactNode }) {
  const lift = { '--lift': shift(floor(), 0, 0, n * APART)[1], '--n': n } as CSSProperties;
  return (
    <g className="an-level" style={lift}>
      {on === undefined ? (
        children
      ) : (
        <g transform={`translate(${shift(floor(), 0, 0, on - BENCH).join(' ')})`}>{children}</g>
      )}
    </g>
  );
}

/** The shadow a layer leaves on the one below while it is lifted off it. */
const Shade = ({ of: outlines, on }: { of: Point[][]; on: number }) => (
  <path
    d={outlines.map((outline) => line(up(outline, on), true)).join('')}
    className="an-shade an-apart"
  />
);

/** AppKit under the apps, whose near edge steps back on the left, and under the Finder. */
const kit = [
  turned(
    [
      [128, 93],
      [324.5, 93],
      [324.5, 139.6],
      [205, 139.6],
      [205, 134],
      [128, 134],
    ],
    2.5,
  ),
  rect(88, 93, 32.5, 38, 3),
];

/** An outline of straight edges with its corners turned, the ones that point inwards too. */
function turned(corners: Point[], r: number): Point[] {
  return corners.flatMap(([x, y], i) => {
    const [px, py] = corners[(i + corners.length - 1) % corners.length];
    const [nx, ny] = corners[(i + 1) % corners.length];
    const back = r / Math.hypot(px - x, py - y);
    const on = r / Math.hypot(nx - x, ny - y);
    const [ax, ay] = [x + (px - x) * back, y + (py - y) * back];
    const [bx, by] = [x + (nx - x) * on, y + (ny - y) * on];
    return Array.from({ length: 6 }, (_, step): Point => {
      const t = step / 5;
      return [
        (1 - t) ** 2 * ax + 2 * t * (1 - t) * x + t ** 2 * bx,
        (1 - t) ** 2 * ay + 2 * t * (1 - t) * y + t ** 2 * by,
      ];
    });
  });
}

const agent = { x: 126, y: 22, w: 198, d: 50, top: 19 };
const railY = 38;
const railX = 130;
/** How high a pipe lies: on the bench. */
const PIPE = BENCH + 1.5;
/** The block beside MenuBarAgent that what talks to it plugs into, and where each plugs in. */
const plug = { x: 88, y: 62, w: 38, d: 18, top: 9, file: 94.5, finder: 106, thaw: 122.8 };

function Plugs() {
  const { x, y, w, d, top } = plug;
  return (
    <g>
      <Part of={box(x, y - d, w, d, BENCH, top, 2.5)} />
      <path d={bevel(x, y - d, w, d, top, 2.5, 1.1)} className="an-bevel" fill="none" />
      <path
        d={screw(x + 4.5, y - d + 4.5, top, 1.3) + screw(x + w - 4.5, y - 4.5, top, 1.3)}
        className="an-tone-3 an-fine"
      />
      <Part of={together([socket(plug.file, y), socket(plug.finder, y)])} className="an-fine" />
    </g>
  );
}

/** One item in MenuBarAgent's window: only its glyph, since the items have no windows of
 * their own. */
function Slug({ id }: { id: ItemId }) {
  return (
    <g className="an-move an-late" data-item={id} style={moves(`${id}-rail`)}>
      <g className="an-move" style={moves(`${id}-sink`)}>
        <Laid m={lay(front(railY, agent.top), railX + 5.2, -11.7, 0.6)}>
          <Glyph id={id} />
        </Laid>
      </g>
    </g>
  );
}

const appX: Record<AppId, number> = { shottr: 134, flux: 182, monitor: 230, droppy: 278 };
const appSize = 34;
const appY = 98;

/* ---- The Mac's own parts, which the rest stands on ---- */

const fan = { x: 13, y: 20, w: 58, d: 50, top: 5.2, cx: 42, cy: 45, r: 20, floor: 3 };
/** The battery's two cells, under the keyboard's near half. */
const cell = { y: 142, d: 81, top: BENCH + 1.4 };
const cells = [
  { x: 88, w: 114 },
  { x: 206, w: 116 },
];

function Hardware() {
  const { cx, cy, r, top } = fan;
  const hole = circle(cx, cy, r, 48);
  const well = solid(floor(), hole.toReversed(), fan.floor, top);
  const blades = Array.from({ length: 9 }, (_, blade) => {
    const from = (blade / 9) * Math.PI * 2;
    return line(
      Array.from({ length: 7 }, (_, step): Vec => {
        const along = step / 6;
        const angle = from + along * 1.05;
        const reach = 5 + along * 12.5;
        return [cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach, fan.floor + 0.5];
      }),
    );
  }).join('');
  const fins = Array.from({ length: 7 }, (_, fin) => {
    const x = 47 + ((fin + 1) * 21) / 8;
    return line([
      [x, 8, top],
      [x, 20, top],
    ]);
  }).join('');
  /* The logic board, with a tab at the back where the display's cable comes in. */
  const plate = turned(
    [
      [74, 12],
      [324.5, 12],
      [324.5, 140.9],
      [84, 140.9],
      [84, 30],
      [74, 30],
    ],
    2.5,
  );
  return (
    <g data-layer="mac" className="an-low an-fine">
      <Part of={solid(floor(), plate, BENCH, board.top)} />
      <path d={screw(79, 25.5, board.top, 1.3)} className="an-tone-1" />
      {/* What the fan blows through, against the hinge. */}
      <Part of={box(47, 8, 21, 12, BENCH, top, 0.6)} />
      <path d={fins} fill="none" />
      <Part of={box(fan.x, fan.y, fan.w, fan.d, BENCH, top, 7)} />
      <path d={line(up(hole, top), true)} className="an-dark" />
      {well.sides.map(({ d, tone }) => (
        <Side key={d.slice(0, 24)} d={d} tone={tone} />
      ))}
      <path d={well.edges} fill="none" />
      <path d={blades} fill="none" />
      <Part of={solid(floor(), circle(cx, cy, 5, 24), fan.floor, top - 0.6)} />
      <path
        d={screw(17.5, 24.5, top, 1.3) + screw(66.5, 24.5, top, 1.3) + screw(17.5, 65.5, top, 1.3)}
        className="an-tone-1"
      />
      {cells.map(({ x, w }) => (
        <g key={x}>
          <Part
            of={together(
              [x + 14, x + w - 26].map((tab) =>
                box(tab, cell.y + cell.d - 1, 12, 5, BENCH, BENCH + 0.6, 1.5),
              ),
            )}
          />
          <Part of={box(x, cell.y, w, cell.d, BENCH, cell.top, 5)} />
          <path
            d={line(up(rect(x + 3, cell.y + 3, w - 6, cell.d - 6, 3), cell.top), true)}
            fill="none"
            className="an-faint"
          />
          {/* Its label: a mark and three lines of print. */}
          <path
            d={
              line(up(rect(x + 6, cell.y + 9, 10, 8, 1), cell.top), true) +
              [12, 9, 11]
                .map((length, row) =>
                  line(
                    up(
                      [
                        [x + 19, cell.y + 10.5 + row * 3],
                        [x + 19 + length, cell.y + 10.5 + row * 3],
                      ],
                      cell.top,
                    ),
                  ),
                )
                .join('')
            }
            fill="none"
            className="an-faint"
          />
        </g>
      ))}
      <Part of={box(200, 176, 8, 12, BENCH, cell.top + 0.5, 0.8)} />
    </g>
  );
}

/** What is between an app and the Mac. Each layer shows its edge at the front, and a step of
 * its own where the one above leaves it bare. Their names are beside the drawing. */
function Stack() {
  const darwin = turned(
    [
      [123, 19.5],
      [324.5, 19.5],
      [324.5, 140.4],
      [87.5, 140.4],
      [87.5, 41.5],
      [123, 41.5],
    ],
    2.5,
  );
  const server = turned(
    [
      [123, 19.5],
      [324.5, 19.5],
      [324.5, 139.9],
      [126, 139.9],
      [126, 131],
      [87.5, 131],
      [87.5, 41.5],
      [123, 41.5],
    ],
    2.5,
  );
  return (
    <g data-layer="mac">
      <Shade of={[darwin]} on={board.top} />
      <Level n={1}>
        <g data-part="darwin">
          <Part of={solid(floor(), darwin, board.top, DARWIN)} className="an-fine" />
        </g>
        <Shade of={[server]} on={DARWIN} />
      </Level>
      <Level n={2}>
        <g data-part="server">
          <Part of={solid(floor(), server, DARWIN, SERVER)} className="an-fine" />
          <path
            d={screw(199.5, 137, SERVER, 1.3) + screw(320, 80, SERVER, 1.3)}
            className="an-tone-3 an-fine"
          />
        </g>
        <Shade of={kit} on={SERVER} />
      </Level>
    </g>
  );
}

function Agent() {
  const { x, y, w, d, top } = agent;
  /* Slots in the side, each closed at both ends. */
  const vents = Array.from({ length: 8 }, (_, i) =>
    line(
      rect(-(y + 12 + i * 4.4), -14, 1.5, 8, 0.7).map(([u, v]) => at(side(x + w, 0), u, v)),
      true,
    ),
  ).join('');
  /* One mark for each place on the bar, on the edge the items stand behind. */
  const places = items
    .map((_, i) => {
      const u = railX + 10 + i * pitch.rail;
      return line([
        [u, railY + 0.5, top],
        [u, railY + 3.2, top],
      ]);
    })
    .join('');
  const half = items
    .slice(1)
    .map((_, i) => {
      const u = railX + 10 + (i + 0.5) * pitch.rail;
      return line([
        [u, railY + 0.5, top],
        [u, railY + 1.9, top],
      ]);
    })
    .join('');
  return (
    <g data-layer="agent">
      <Level n={2} on={SERVER}>
        <Part of={box(x, y, w, d, BENCH, top, 4)} />
        {/* The one window the whole bar is drawn in. */}
        <Part
          of={solid(front(railY, agent.top), rect(railX - 1.5, -15, 185, 15, 3.5), -1.6, 0)}
          className="an-fine"
        />
        {[...items].map(({ id }) => (
          <Slug key={id} id={id} />
        ))}
        {/* The front half again, which the items go down behind. */}
        <Part of={box(x, railY + 0.5, w, y + d - railY - 0.5, BENCH, top)} />
        <path d={places} fill="none" />
        <path d={half} className="an-fine" fill="none" />
        <path
          d={bevel(x, railY + 0.5, w, y + d - railY - 0.5, top, 0.01, 1.2)}
          className="an-bevel"
          fill="none"
        />
        <path d={vents} className="an-dark an-fine" />
        <path
          d={screw(x + 5.5, y + d - 4.5, top) + screw(x + w - 5.5, y + d - 4.5, top)}
          className="an-tone-3 an-fine"
        />
        {apps.flatMap((app) => {
          const middle = appX[app.id] + appSize / 2;
          return ('two' in app ? [middle - 6, middle + 6] : [middle]).map((at) => (
            <Part key={at} of={socket(at, y + d)} className="an-fine" />
          ));
        })}
        <Laid m={lay(front(y + d), x + 30, -9.6)}>
          <text fontSize="8.200" fontWeight="500" letterSpacing="0">
            MenuBarAgent
          </text>
        </Laid>
        {apps.map(({ id }) => {
          const left = appX[id] + appSize / 2 - 11;
          return (
            <g key={id} data-app={id} className="an-switch">
              <Part of={box(left, 50, 22, 13, top, top + 1.5, 6.4)} />
              <path
                d={line(
                  rect(left, 50, 22, 13, 6.4).map(([u, v]) => [u, v, top + 1.5] as Vec),
                  true,
                )}
                className="an-switch-on an-fade"
                style={{ opacity: `var(--${id}-on)` }}
              />
              <g className="an-move" style={moves(`${id}-switch`)}>
                <Part
                  of={solid(floor(), circle(left + 15.5, 56.5, 4.8), top + 1.5, top + 4)}
                  className="an-knob"
                />
              </g>
              <Laid m={lay(floor(top), left - 10.5, 52.5, 0.5)}>
                <Glyph id={id} />
              </Laid>
            </g>
          );
        })}
      </Level>
    </g>
  );
}

/** Where an app's pipe ends: a block on WindowServer, against the back of AppKit. */
const lead = (x: number): Solid => box(x - 3.2, 88.4, 6.4, 4.6, SERVER, SERVER + 4.6, 1);
/** The light on an app's front that says it is running. It stays lit when its items are put
 * away. */
const lamp = (x: number, y: number) =>
  line(
    rect(x - 3, -7.6, 6, 1.6, 0.8).map(([u, v]) => at(front(y), u, v)),
    true,
  );

function Owners() {
  const z = 12;
  const run = (x: number): Vec[] => [
    [x, 90.7, PIPE],
    [x, agent.y + agent.d + 1.1, PIPE],
  ];
  const leads = [
    plug.finder,
    ...apps.flatMap((app) => {
      const middle = appX[app.id] + appSize / 2;
      return 'two' in app ? [middle - 6, middle + 6] : [middle];
    }),
  ];
  return (
    <g data-layer="apps">
      <Level n={2} on={SERVER}>
        <Pipe
          path={[
            [plug.finder, 90.7, PIPE],
            [plug.finder, plug.y + 1.1, PIPE],
          ]}
        />
        {leads.slice(1).map((x) => (
          <Pipe key={x} path={run(x)} />
        ))}
      </Level>
      <Level n={2}>
        <Part of={together(leads.map(lead))} className="an-fine" />
      </Level>
      <Level n={3}>
        <g data-part="kit">
          {kit.map((outline) => (
            <Part
              key={outline.length}
              of={solid(floor(), outline, SERVER, KIT)}
              className="an-fine"
            />
          ))}
          <path d={screw(319.5, 136.3, KIT, 1.3)} className="an-tone-3 an-fine" />
        </g>
        <Shade
          of={[
            rect(88, appY, 30, 30, 8),
            ...apps.map(({ id }) => rect(appX[id], appY, appSize, appSize, 9)),
          ]}
          on={KIT}
        />
      </Level>
      <Level n={4} on={KIT}>
        <Part of={box(88, appY, 30, 30, BENCH, z, 8)} />
        <path d={bevel(88, appY, 30, 30, z, 8)} className="an-bevel" fill="none" />
        <path d={lamp(103, appY + 30)} className="an-led" />
        <g transform={lay(floor(z), 91, appY + 3, 1.5)} className="an-ink an-face">
          <path
            d="M8.600 1.500C7 4.500 6.700 7 6.700 9.300H9c0 2 .3 3.800.9 5.200M4.300 5v1.700M11.800 5v1.700M3.500 10.800c2.700 2.300 6.400 2.300 9.100 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.100"
            strokeLinecap="round"
          />
        </g>
        {apps.map(({ id }) => (
          <g key={id} data-app={id}>
            <Part of={box(appX[id], appY, appSize, appSize, BENCH, z, 9)} />
            <path
              d={bevel(appX[id], appY, appSize, appSize, z, 9)}
              className="an-bevel"
              fill="none"
            />
            <Laid m={lay(floor(z), appX[id] + 7, appY + 7, 1.25)}>
              <Glyph id={id} />
            </Laid>
            <path d={lamp(appX[id] + appSize / 2, appY + appSize)} className="an-led" />
          </g>
        ))}
      </Level>
    </g>
  );
}

const sheet = { x: 14, y: 94, w: 62, d: 108, z: 5 };

function File() {
  const { x, y, w, d, z } = sheet;
  const fold = 11;
  const outline: Point[] = [
    [x, y],
    [x + w - fold, y],
    [x + w, y + fold],
    [x + w, y + d],
    [x, y + d],
  ];
  return (
    <g data-layer="file">
      <Pipe path={[[44, y + 2, PIPE], ...fileClimb.slice(0, 3)]} />
      <g className="an-apart">
        <Pipe path={[fileClimb[2], [85.7, 76, SERVER + 2 * APART]]} />
      </g>
      {/* The board the sheet is clipped to, with room at the foot for what the sheet is. */}
      <Part of={box(x - 4, y - 7, w + 8, d + 20, BENCH, 3.5, 3)} />
      <path d={bevel(x - 4, y - 7, w + 8, d + 20, 3.5, 3, 1)} className="an-bevel" fill="none" />
      <Laid m={lay(floor(3.5), x + 1, y + d + 9.6)}>
        <text fontSize="6.200" fontWeight="500" letterSpacing="-0.100">
          Order
        </text>
      </Laid>
      <Part of={solid(floor(), outline, 3.5, z)} />
      <Part of={box(x + w / 2 - 12, y - 5.5, 24, 7, z, z + 2.6, 1.5)} />
      <path
        d={
          screw(x + w / 2 - 7.5, y - 2, z + 2.6, 1.2) + screw(x + w / 2 + 7.5, y - 2, z + 2.6, 1.2)
        }
        className="an-tone-3 an-fine"
      />
      <path
        d={line(
          [
            [x + w - fold, y, z],
            [x + w - fold, y + fold, z],
            [x + w, y + fold, z],
          ],
          true,
        )}
        className="an-tone-3"
      />
      {items.map(({ id }) => (
        <g key={id} className="an-move an-late" style={moves(`${id}-file`)}>
          <Laid m={lay(floor(z), x + 5, y + 5, 0.56)}>
            <Glyph id={id} />
          </Laid>
          <path
            d={line([
              [x + 19, y + 9.5, z],
              [x + 44, y + 9.5, z],
            ])}
            className="an-row"
            fill="none"
          />
        </g>
      ))}
    </g>
  );
}

/** The file's pipe to MenuBarAgent: along the bench, up the side of WindowServer, and over it. */
const fileClimb: Vec[] = [
  [44, 76, PIPE],
  [85.7, 76, PIPE],
  [85.7, 76, SERVER],
  [85.7, 76, SERVER + 1.5],
  [plug.file, 76, SERVER + 1.5],
  [plug.file, plug.y + 1.1, SERVER + 1.5],
];

/** The display's cable, from the hinge to its place on the logic board. */
function Display() {
  const strand = (i: number): Vec[] => [
    [80 + i * 3, 5, board.top],
    [80 + i * 3, 15, board.top],
  ];
  return (
    <g data-layer="file">
      <path d={line([...strand(0), ...strand(6).toReversed()], true)} className="an-tone-4" />
      <path
        d={[1, 2, 3, 4, 5].map((i) => line(strand(i))).join('')}
        className="an-fine"
        fill="none"
      />
      <Part of={box(77.5, 14.5, 23, 6, board.top, board.top + 2.6, 1.2)} className="an-fine" />
    </g>
  );
}

const lanes = [
  { name: 'Always Hidden', x: 130, w: 46 },
  { name: 'Hidden', x: 180, w: 57 },
  { name: 'Visible', x: 241, w: 75 },
];

function Station() {
  const top = 9;
  const base = 5;
  const [y, d] = [145, 58];
  const cube = { x: 90, y: 186, s: 30, z: BENCH };
  const lift = cube.z + cube.s;
  const inset = 3.5;
  const windowOn = (corners: Vec[]) => line(corners, true);
  return (
    <g data-layer="thaw">
      <g className="an-hot">
        <Level n={2} on={SERVER}>
          <Part of={socket(plug.thaw, plug.y)} />
        </Level>
      </g>
      <Pipe
        hot
        path={[
          [118, 196, PIPE],
          [plug.thaw, 196, PIPE],
          [plug.thaw, 141.9, PIPE],
          [plug.thaw, 141.9, DARWIN + 1.5],
          [plug.thaw, 132.5, DARWIN + 1.5],
          [plug.thaw, 132.5, SERVER + 1.5],
          [plug.thaw, plug.y + 1.1, SERVER + 1.5],
        ]}
      />
      <Pipe
        hot
        path={[
          [118, 208, PIPE],
          [128, 208, PIPE],
        ]}
      />
      <Part of={box(126, 141, 194, 80, BENCH, top, 5)} />
      <path d={bevel(126, 141, 194, 80, top, 5)} className="an-bevel" fill="none" />
      <path
        d={screw(131.5, 208.5, top, 1.3) + screw(314.5, 208.5, top, 1.3)}
        className="an-tone-3 an-fine"
      />
      {lanes.map((lane) => {
        const hole = rect(lane.x, y, lane.w, d, 4);
        const walls = solid(floor(), hole.toReversed(), base, top);
        return (
          <g key={lane.name}>
            <path
              d={line(
                hole.map(([u, v]) => [u, v, top] as Vec),
                true,
              )}
              className="an-lane"
            />
            {walls.sides.map(({ d: path, tone }) => (
              <Side key={path.slice(0, 24)} d={path} tone={tone} />
            ))}
            <path d={walls.edges} fill="none" className="an-fine" />
            <Laid m={lay(floor(top), lane.x + 1, 213.5)}>
              <text fontSize="6.200" fontWeight="500" letterSpacing="-0.100">
                {lane.name}
              </text>
            </Laid>
          </g>
        );
      })}
      {items.map(({ id }) => (
        <g key={id} className="an-move an-token" data-item={id} style={moves(`${id}-token`)}>
          <Part of={box(0, 0, 15, 15, base, base + 3, 4)} />
          <Laid m={lay(floor(base + 3), 2.3, 2.3, 0.65)}>
            <Glyph id={id} />
          </Laid>
        </g>
      ))}

      {/* The ice cube of Thaw's icon, its three faces open. */}
      <g className="an-hot">
        <Part of={box(cube.x, cube.y, cube.s, cube.s, cube.z, lift, 0)} />
        <path
          d={
            windowOn(
              rect(cube.x + inset, cube.y + inset, cube.s - 2 * inset, cube.s - 2 * inset, 3).map(
                ([u, v]) => [u, v, lift] as Vec,
              ),
            ) +
            windowOn(
              rect(cube.x + inset, -lift + inset, cube.s - 2 * inset, cube.s - 2 * inset, 3).map(
                ([u, v]) => at(front(cube.y + cube.s), u, v),
              ),
            ) +
            windowOn(
              rect(
                -cube.y - cube.s + inset,
                -lift + inset,
                cube.s - 2 * inset,
                cube.s - 2 * inset,
                3,
              ).map(([u, v]) => at(side(cube.x + cube.s, 0), u, v)),
            )
          }
          className="an-ice-window"
        />
        {(
          [
            lay(floor(lift), cube.x, cube.y, cube.s / 30),
            lay(front(cube.y + cube.s, lift), cube.x, 0, cube.s / 30),
            lay(side(cube.x + cube.s, cube.y + cube.s, lift), 0, 0, cube.s / 30),
          ] as const
        ).map((m, face) => (
          <g key={m} transform={m} className="an-glint">
            <path
              d={
                face === 0
                  ? 'M6.500 23.500V10a3.500 3.500 0 0 1 3.500-3.500h13.500l-4.500 4.800c-3.500.2-6.700 3.400-6.900 6.900Z'
                  : face === 1
                    ? 'M23.500 6.500V24c0 1.500-1.800 1.900-2.500.6-2.300-5.600-6.600-10.600-13.500-14.600-1.700-1-1-3.500.9-3.500Z'
                    : 'M6.500 6.500V24c0 1.500 1.800 1.900 2.500.6 2.300-5.600 6.600-10.600 13.500-14.600 1.700-1 1-3.500-.9-3.500Z'
              }
            />
          </g>
        ))}
      </g>
    </g>
  );
}

/** Thaw's helper: a carriage on a rail that holds a ring up to the item it reads. */
function Reader() {
  const y = 82;
  const x = railX + 10;
  const ring = front(railY + 5, agent.top);
  /* The ring is held clear of the top it hangs over, and has a back to it. */
  const hoop = [...circle(x + 2, -9.4, 8.6, 36)];
  const hole = [...circle(x + 2, -9.4, 6.8, 36)];
  const flat = (points: Point[], n = 0) =>
    line(
      points.map(([u, v]) => at(ring, u, v, n)),
      true,
    );
  return (
    <g data-layer="reader" className="an-hot">
      <Level n={2} on={SERVER}>
        <Part of={box(agent.x, y - 1.5, 3, 3, BENCH, 9)} />
        <Part of={box(agent.x + agent.w - 3, y - 1.5, 3, 3, BENCH, 9)} />
        <Part of={box(agent.x - 2, y - 1.5, agent.w + 4, 3, 9, 11)} />
        <g className="an-move an-reader" style={moves('reader')}>
          <path d={flat(hoop, -1.6) + flat(hole, -1.6)} fillRule="evenodd" className="an-tone-1" />
          <path d={flat(hoop) + flat(hole)} fillRule="evenodd" className="an-ring" />
          <Part of={box(x - 1.3, railY + 4, 2.6, y - railY - 2, 37.2, 39.7)} />
          <Part of={box(x - 1.3, y - 1.3, 2.6, 2.6, 16, 37.2)} />
          <Part of={box(x - 7, y - 4, 14, 8, 9.5, 16, 2)} />
        </g>
      </Level>
    </g>
  );
}

/** Thaw's pen, on a rail beside the file. */
function Pen() {
  const { x, y, d, z } = sheet;
  const line9 = y + 9.5;
  return (
    <g data-layer="pen" className="an-hot">
      <Part of={box(82, y - 2, 3, d + 4, BENCH, 7)} />
      <g className="an-move an-reader" style={moves('pen')}>
        <Part of={solid(floor(), circle(x + 47, line9, 1.7, 12), z, 11)} />
        <Part of={box(x + 44.5, line9 - 1.5, 84 - x - 42, 3, 11, 13.5)} />
        <Part of={box(80, line9 - 4, 7, 8, 7, 14, 1.5)} />
      </g>
    </g>
  );
}

/** The whole Mac, painted back to front, with the layers of its bar out of the screen. What was
 * drawn inside it (the apps, MenuBarAgent, the file, Thaw's tray) is off: it put the bar's items
 * on the Mac's body, where they are not. */
export function Mac({ inside }: { inside?: boolean }) {
  return (
    <>
      <Lid />
      <Tray />
      <Server />
      <Drawer />
      <Bar />
      <Sections />
      <Hinge />
      <Clutch />
      {inside && (
        <g className="an-inside">
          <Hardware />
          <Display />
          <File />
          <Pen />
          <Stack />
          <g data-layer="agent">
            <Level n={2} on={SERVER}>
              <Plugs />
            </Level>
          </g>
          <Agent />
          <g data-layer="file">
            <Level n={2}>
              <Pipe path={fileClimb.slice(2)} />
            </Level>
          </g>
          <Owners />
          <Station />
          <Reader />
        </g>
      )}
      <NearWalls />
      <Deck />
      <Ports />
    </>
  );
}
