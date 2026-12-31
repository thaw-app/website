import { expect, test } from 'bun:test';
import sharp from 'sharp';
import { facesOf, joined, most, side } from './faces.mjs';

const person = (login) => ({ login, avatar: `https://example.com/${login}` });

test('everyone has one place, and the team without commits come last', () => {
  const faces = facesOf([person('a'), person('b')], [person('b'), person('c')]);
  expect(faces.map(({ login }) => login)).toEqual(['a', 'b', 'c']);
});

test('no more people are placed than a WebP is wide', () => {
  const crowd = Array.from({ length: most + 10 }, (_, index) => person(`p${index}`));
  expect(facesOf(crowd, [])).toHaveLength(most);
});

test('the sheet holds each picture at its own place', async () => {
  const colour = (background) =>
    sharp({ create: { width: side, height: side, channels: 3, background } })
      .png()
      .toBuffer();
  const sheet = await joined([
    { input: await colour('#ff0000') },
    { input: await colour('#0000ff') },
  ]);
  const { data, info } = await sharp(sheet).raw().toBuffer({ resolveWithObject: true });
  expect([info.width, info.height]).toEqual([side * 2, side]);
  const at = (x) => [...data.subarray(x * info.channels, x * info.channels + 3)];
  const [red, , blue] = at(side / 2);
  expect(red).toBeGreaterThan(200);
  expect(blue).toBeLessThan(60);
  const next = at(side + side / 2);
  expect(next[0]).toBeLessThan(60);
  expect(next[2]).toBeGreaterThan(200);
});
