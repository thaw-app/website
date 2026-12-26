/**
 * The camera and the solids the anatomy is built from. World units: x runs along the front edge
 * of the Mac, y from the hinge towards the reader, z up. Every part is a flat outline pushed out
 * of a plane, so one function draws them all, in the order they are asked for: back to front.
 */
export type Vec = readonly [x: number, y: number, z: number];
export type Point = readonly [number, number];

const turn = (28 * Math.PI) / 180;
const tilt = (30 * Math.PI) / 180;

const eye: Vec = [Math.sin(turn) * Math.cos(tilt), Math.cos(turn) * Math.cos(tilt), Math.sin(tilt)];
/** Over the reader's left shoulder: tops are lightest, then what faces the front, then the side. */
const light: Vec = [-0.18, 0.5, 0.85];

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const round = (n: number) => Math.round(n * 100) / 100;

export function project([x, y, z]: Vec): Point {
  return [
    x * Math.cos(turn) - y * Math.sin(turn),
    (x * Math.sin(turn) + y * Math.cos(turn)) * Math.sin(tilt) - z * Math.cos(tilt),
  ];
}

/** A plane to draw on: u runs right and v down as its reader sees it, n out of it. */
export interface Plane {
  o: Vec;
  u: Vec;
  v: Vec;
  n: Vec;
}

export const floor = (z = 0): Plane => ({ o: [0, 0, z], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] });
/** Standing across the Mac, facing the reader. v counts down from z. */
export const front = (y: number, z = 0): Plane => ({
  o: [0, y, z],
  u: [1, 0, 0],
  v: [0, 0, -1],
  n: [0, 1, 0],
});
/** Facing right. u counts from the front edge back. */
export const side = (x: number, y: number, z = 0): Plane => ({
  o: [x, y, z],
  u: [0, -1, 0],
  v: [0, 0, -1],
  n: [1, 0, 0],
});

export function at(plane: Plane, u: number, v: number, n = 0): Vec {
  const { o } = plane;
  const along = (i: 0 | 1 | 2) => o[i] + plane.u[i] * u + plane.v[i] * v + plane.n[i] * n;
  return [along(0), along(1), along(2)];
}

/** How far something moves on the page when it moves by this much in the world. */
export function shift(plane: Plane, u: number, v: number, n = 0): Point {
  const [x0, y0] = project(plane.o);
  const [x1, y1] = project(at(plane, u, v, n));
  return [round(x1 - x0), round(y1 - y0)];
}

/** Lays a flat drawing on a plane, with its own corner at u, v. */
export function lay(plane: Plane, u = 0, v = 0, scale = 1, n = 0) {
  const [ox, oy] = project(at(plane, u, v, n));
  const axis = (v: Vec) => project(v).map((n) => +(n * scale).toFixed(6));
  const [ux, uy] = axis(plane.u);
  const [vx, vy] = axis(plane.v);
  return `matrix(${ux} ${uy} ${vx} ${vy} ${round(ox)} ${round(oy)})`;
}

const say = (p: Point) => p.map(round).join(' ');
export const path = (points: Point[], closed = false) =>
  `M${points.map(say).join('L')}${closed ? 'Z' : ''}`;
export const line = (points: Vec[], closed = false) => path(points.map(project), closed);

export function rect(u: number, v: number, w: number, h: number, r = 0): Point[] {
  if (r <= 0) {
    return [
      [u, v],
      [u + w, v],
      [u + w, v + h],
      [u, v + h],
    ];
  }
  const steps = r > 10 ? 22 : r > 5 ? 10 : 5;
  const corner = (cx: number, cy: number, from: number) =>
    Array.from({ length: steps + 1 }, (_, i): Point => {
      const angle = from + (i / steps) * (Math.PI / 2);
      return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
    });
  return [
    ...corner(u + r, v + r, Math.PI),
    ...corner(u + w - r, v + r, Math.PI * 1.5),
    ...corner(u + w - r, v + h - r, 0),
    ...corner(u + r, v + h - r, Math.PI / 2),
  ];
}

export const circle = (u: number, v: number, r: number, count = 28): Point[] =>
  Array.from({ length: count }, (_, i): Point => {
    const angle = (i / count) * Math.PI * 2;
    return [u + Math.cos(angle) * r, v + Math.sin(angle) * r];
  });

export interface Solid {
  /** The faces round the edge that can be seen, each with how much light it gets, 0 to 7. A
   * face that is part of a round corner gets a tone between two whole ones, so that the corner
   * turns without steps. */
  sides: { d: string; tone: number }[];
  /** The lines of those faces. */
  edges: string;
  cap: string;
  capTone: number;
}

const toneOf = (n: Vec) => Math.max(0, Math.min(7, Math.round(dot(n, light) * 28) / 4));

/** How much of the line colour each whole tone has in it, and any tone between two of them. */
const mixes = [1, 3, 6, 10, 13, 17, 21, 25];
export function mixOf(tone: number) {
  const low = Math.max(0, Math.min(6, Math.floor(tone)));
  return Math.round((mixes[low] + (mixes[low + 1] - mixes[low]) * (tone - low)) * 10) / 10;
}

/** Outlines run clockwise as their reader sees them (v down), as rect() and circle() give them. */
export function solid(plane: Plane, outline: Point[], from: number, to: number): Solid {
  const count = outline.length;
  const walls = outline.map((a, i) => {
    const b = outline[(i + 1) % count];
    const [du, dv] = [b[0] - a[0], b[1] - a[1]];
    const length = Math.hypot(du, dv) || 1;
    const [nu, nv] = [dv / length, -du / length];
    const normal: Vec = [
      plane.u[0] * nu + plane.v[0] * nv,
      plane.u[1] * nu + plane.v[1] * nv,
      plane.u[2] * nu + plane.v[2] * nv,
    ];
    return {
      a,
      b,
      seen: dot(normal, eye) > 0.001,
      tone: toneOf(normal),
      angle: Math.atan2(nv, nu),
    };
  });
  const start = walls.findIndex((wall, i) => wall.seen && !walls[(i + count - 1) % count].seen);
  const sides: Solid['sides'] = [];
  let edges = '';
  if (start >= 0) {
    const runs: (typeof walls)[] = [];
    for (let i = 0; i < count; i++) {
      const wall = walls[(start + i) % count];
      const before = walls[(start + i + count - 1) % count];
      if (!wall.seen) continue;
      if (i === 0 || !before.seen) runs.push([]);
      runs.at(-1)?.push(wall);
    }
    for (const run of runs) {
      for (let i = 0; i < run.length; ) {
        let end = i;
        while (end + 1 < run.length && run[end + 1].tone === run[i].tone) end++;
        const rim = [run[i].a, ...run.slice(i, end + 1).map((wall) => wall.b)];
        sides.push({
          tone: run[i].tone,
          d: line(
            [
              ...rim.map(([u, v]) => at(plane, u, v, to)),
              ...rim.toReversed().map(([u, v]) => at(plane, u, v, from)),
            ],
            true,
          ),
        });
        i = end + 1;
      }
      const foot = [run[0].a, ...run.map((wall) => wall.b)];
      const last = foot[foot.length - 1];
      edges += line([
        at(plane, foot[0][0], foot[0][1], to),
        ...foot.map(([u, v]) => at(plane, u, v, from)),
        at(plane, last[0], last[1], to),
      ]);
      run.forEach((wall, i) => {
        const next = run[i + 1];
        if (next && Math.abs(Math.sin(next.angle - wall.angle)) > 0.7) {
          edges += line([at(plane, ...wall.b, from), at(plane, ...wall.b, to)]);
        }
      });
    }
  }
  return {
    sides,
    edges,
    cap: line(
      outline.map(([u, v]) => at(plane, u, v, to)),
      true,
    ),
    capTone: toneOf(plane.n),
  };
}

/** Many small solids that never cover each other, as the few paths of one. */
export function together(solids: Solid[]): Solid {
  const tones = new Map<number, string>();
  for (const { sides } of solids) {
    for (const { d, tone } of sides) tones.set(tone, (tones.get(tone) ?? '') + d);
  }
  return {
    sides: [...tones].map(([tone, d]) => ({ d, tone })),
    edges: solids.map((s) => s.edges).join(''),
    cap: solids.map((s) => s.cap).join(''),
    capTone: solids[0]?.capTone ?? 0,
  };
}

/** Visible contour of a case with a circular roll from the sides onto the underside. */
export function caseEdge(w: number, d: number, radius: number, roll: number, z: number) {
  const corner = (x: number, y: number, start: number, end: number) => {
    const steps = Math.ceil((end - start) * 14);
    return Array.from({ length: steps + 1 }, (_, i) => {
      const a = start + ((end - start) * i) / steps;
      const [px, py] = project([
        x + (radius - roll) * Math.cos(a),
        y + (radius - roll) * Math.sin(a),
        z,
      ]);
      const nx = Math.cos(a + turn);
      const ny = Math.sin(a + turn) / Math.sin(tilt);
      const k = roll / Math.hypot(nx, ny);
      return [px + k * nx, py + k * ny] as Point;
    });
  };
  return [
    ...corner(w - radius, radius, -turn, 0),
    ...corner(w - radius, d - radius, 0, Math.PI / 2),
    ...corner(radius, d - radius, Math.PI / 2, Math.PI - turn),
  ];
}

/** The part of a rounded rectangle's run that faces the reader: its right side, corner and front. */
export function nearSide(outline: Point[]): Point[] {
  const quarter = outline.length / 4;
  const tangent = Math.round((quarter - 1) * (1 - (2 * turn) / Math.PI));
  return outline.slice(quarter + tangent, 3 * quarter + tangent + 1);
}
