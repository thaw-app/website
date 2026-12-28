import { useId } from 'react';
import { floor, lay } from './solid';

const pitch = 19.2;
const row = 18.7;
const gap = 2.6;
const width = 15 * pitch;
const depth = 6 * row;
const left = (330 - width) / 2;
const back = 17;

const sun =
  'M0 -4v1 M0 3v1 M-4 0h1 M3 0h1 M-2.8 -2.8l.7 .7 M2.1 2.1l.7 .7 M-2.8 2.8l.7-.7 M2.1 -2.1l.7-.7 M-1.9 0a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0';
const speaker = 'M-4 -1.2h1.6L0 -3.2v6.4l-2.4-2H-4Z';
const functions = [
  sun,
  sun,
  'M-4 -3h3v3h-3Z M.5 -3H4v5H.5Z M-4 1.5h3V3h-3Z',
  'M1.2 1.2L4 4 M-3.9 -1a2.9 2.9 0 1 0 5.8 0a2.9 2.9 0 1 0-5.8 0',
  'M-1.5 -2.8a1.5 1.5 0 0 1 3 0V0a1.5 1.5 0 0 1-3 0Z M-3 0a3 3 0 0 0 6 0M0 3v1.5',
  'M0 -3.8a3.8 3.8 0 1 0 3.8 4.5A3.9 3.9 0 0 1 0 -3.8Z',
  'M-4 0L0 -2.7v5.4ZM0 0l4 -2.7v5.4Z',
  'M-3.6 -3L.4 0l-4 3Z M2 -3v6 M4 -3v6',
  'M4 0L0 -2.7v5.4ZM0 0l-4 -2.7v5.4Z',
  `${speaker} M1.6 -1.3l2.6 2.6 M1.6 1.3l2.6 -2.6`,
  `${speaker} M1.6 -1.6q1.6 1.6 0 3.2`,
  `${speaker} M1.6 -1.6q1.6 1.6 0 3.2 M3 -3q3 3 0 6`,
];

const command =
  'M-2 -2H2V2H-2ZM-2 -2h-1.5A1.5 1.5 0 1 1-2 -3.5ZM2 -2v-1.5A1.5 1.5 0 1 1 3.5 -2ZM2 2h1.5A1.5 1.5 0 1 1 2 3.5ZM-2 2v1.5A1.5 1.5 0 1 1-3.5 2Z';
const shift = 'M-4 0L0 -4L4 0H2V3H-2V0Z';
const option = 'M-4 -3h2l4 6h2M1 -3h3';
const symbols: Record<string, string> = {
  command,
  shift,
  option,
  control: 'M-3 1L0 -2l3 3',
  caps: 'M-4 0L0 -4L4 0H2V1.5H-2V0ZM-2 3.5H2',
  tab: 'M-4 0H2M0 -2l2 2-2 2M3.8 -3v6',
  delete: 'M-5 0l3 -3h7v6h-7ZM0 -1.5l3 3M0 1.5l3 -3',
  return: 'M4 -3V1H-4l2 -2M-4 1l2 2',
  globe: 'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M-4 0h8M0 -4Q-4 0 0 4Q4 0 0 -4Z',
};

type Key = string | [string, number];
const rows: Key[][] = [
  [['esc', 2], ...functions.map((_, i) => `F${i + 1}`), 'touch'],
  [...'`1234567890-=', ['delete', 2]],
  [['tab', 1.5], ...'QWERTYUIOP[]', ['\\', 1.5]],
  [['caps', 1.75], ..."ASDFGHJKL;'", ['return', 2.25]],
  [['shift', 2.25], ...'ZXCVBNM,./', ['shift', 2.75]],
  ['globe', 'control', 'option', ['command', 1.25], [' ', 5.5], ['command', 1.25], 'option'],
];

function Legend({ name }: { name: string }) {
  if (name === 'touch')
    return (
      <g className="an-touch">
        <circle r="6.1" className="an-bezel" />
        <circle r="5.1" className="an-tone-2" />
      </g>
    );
  if (name === ' ') return null;
  const fn = name.startsWith('F') && functions[Number(name.slice(1)) - 1];
  const symbol = symbols[name];
  if (fn)
    return (
      <g>
        <path transform={`translate(0 -2) scale(${name === 'F1' ? 0.66 : 0.88})`} d={fn} />
        <text y="5.9" fontSize="3.5">
          {name}
        </text>
      </g>
    );
  if (symbol)
    return (
      <>
        <path d={symbol} transform="scale(.8)" />
        {name === 'caps' && <circle cx="-11.6" cy="-5" r=".7" fill="currentColor" stroke="none" />}
      </>
    );
  const number = '`1234567890-='.indexOf(name);
  if (number >= 0)
    return (
      <text fontSize="4.6">
        <tspan x="0" y="-1.3">
          {'~!@#$%^&*()_+'[number]}
        </tspan>
        <tspan x="0" y="5.3">
          {name}
        </tspan>
      </text>
    );
  return (
    <text y="2" fontSize={name === 'esc' ? 5 : 6}>
      {name}
    </text>
  );
}

const keys = rows.flatMap((keys, i) => {
  let x = 0;
  return keys.map((entry) => {
    const [name, units] = typeof entry === 'string' ? [entry, 1] : entry;
    const w = pitch * units;
    const key = { x, y: i * row, w, name };
    x += w;
    return key;
  });
});

export function Keyboard({ z }: { z: number }) {
  const grille = useId();
  const cap = useId();
  const shapes = useId();
  return (
    <g className="an-keyboard">
      <defs>
        <pattern id={grille} width="1.5" height="2.6" patternUnits="userSpaceOnUse" stroke="none">
          <circle cx=".4" cy=".65" r=".4" fill="var(--ground)" />
          <circle cx="1.1" cy="1.95" r=".4" fill="var(--ground)" />
        </pattern>
        <linearGradient id={cap} x2="0" y2="1">
          <stop stopColor="var(--key-top)" />
          <stop offset="1" stopColor="var(--key-front)" />
        </linearGradient>
        <rect
          id={`${shapes}-arrow`}
          x={(-pitch + gap) / 2}
          y="-3.65"
          width={pitch - gap}
          height="7.3"
          rx="1.8"
        />
        {[...new Set(keys.map((k) => k.w))].map((w) => (
          <rect
            key={w}
            id={`${shapes}-${w}`}
            x={(-w + gap) / 2}
            y={(-row + gap) / 2}
            width={w - gap}
            height={row - gap}
            rx="2.65"
          />
        ))}
      </defs>
      <g transform={lay(floor(z), left, back)}>
        {[-15.2, width + 5.4].map((x) => (
          <rect
            key={x}
            x={x}
            y="0"
            width="9.8"
            height={depth}
            rx="1.8"
            fill={`url(#${grille})`}
            stroke="none"
          />
        ))}
        <rect
          x="-1.6"
          y="-1.6"
          width={width + 3.2}
          height={depth + 3.2}
          rx="5.6"
          className="an-tone-3"
        />
        <rect
          x="-.5"
          y="-.5"
          width={width + 1}
          height={depth + 1}
          rx="4.6"
          className="an-bezel"
          stroke="none"
        />
      </g>
      <g transform={lay(floor(z + 0.3), left, back)} fill={`url(#${cap})`}>
        {keys.map(({ x, y, w, name }) => (
          <g key={`${x}:${y}`} transform={`translate(${x + w / 2} ${y + row / 2})`}>
            <use
              href={`#${shapes}-${w}`}
              transform="translate(.72 1.35)"
              className="an-tone-3"
              stroke="none"
            />
            <use href={`#${shapes}-${w}`} />
            <g className="an-legend">
              <Legend name={name} />
              {(name === 'F' || name === 'J') && (
                <rect
                  x="-2.4"
                  y="5.7"
                  width="4.8"
                  height=".65"
                  rx=".32"
                  stroke="none"
                  fill="currentColor"
                  opacity=".5"
                />
              )}
            </g>
          </g>
        ))}
        {[
          [1, 0, 0],
          [0, 1, -90],
          [1, 1, 180],
          [2, 1, 90],
        ].map(([x, y, angle]) => (
          <g key={angle} transform={`translate(${(12.5 + x) * pitch} ${(5.25 + y * 0.5) * row})`}>
            <use
              href={`#${shapes}-arrow`}
              transform="translate(.72 1.35)"
              className="an-tone-3"
              stroke="none"
            />
            <use href={`#${shapes}-arrow`} />
            <g className="an-legend">
              <path transform={`rotate(${angle})`} d="M-2.4 1.1L0 -1.1l2.4 2.2" />
            </g>
          </g>
        ))}
      </g>
    </g>
  );
}
