import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

// The whole joke in one picture, punchline included, so a shared link never says only the first line.
export const alt =
  'Thaw sucks. So we made Thaw, but smaller. Meet Punkto. Unfortunately, made by Thaw.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const asset = (path: string) => readFile(join(process.cwd(), 'assets', path));

const ink = { ground: '#f7f7f4', strong: '#0a0a09', muted: '#6b6a66' };

export default async function Image() {
  const [icon, regular] = await Promise.all([
    asset('punkto-icon-light.png'),
    asset('fonts/SchibstedGrotesk-400.ttf'),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 120px',
        background: ink.ground,
        fontFamily: 'Schibsted Grotesk',
      }}
    >
      <div
        style={{
          display: 'flex',
          fontSize: 120,
          lineHeight: 1,
          letterSpacing: '-0.045em',
          color: ink.strong,
        }}
      >
        Thaw sucks.
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 28,
          fontSize: 44,
          letterSpacing: '-0.025em',
          color: ink.muted,
        }}
      >
        So we made Thaw, but smaller.
      </div>
      <div style={{ display: 'flex', alignItems: 'center', marginTop: 64, gap: 24 }}>
        {/* biome-ignore lint/performance/noImgElement: this is drawn to a picture, not served as a page */}
        <img
          src={`data:image/png;base64,${icon.toString('base64')}`}
          alt=""
          width={80}
          height={80}
        />
        <div
          style={{ display: 'flex', fontSize: 44, letterSpacing: '-0.025em', color: ink.strong }}
        >
          Meet Punkto.
        </div>
        <div style={{ display: 'flex', marginLeft: 'auto', fontSize: 30, color: ink.muted }}>
          Unfortunately, made by Thaw.
        </div>
      </div>
    </div>,
    { ...size, fonts: [{ name: 'Schibsted Grotesk', data: regular, weight: 400 }] },
  );
}
