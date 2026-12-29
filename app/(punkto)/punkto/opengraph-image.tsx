import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { sharePicture, shareSize } from '@/lib/og';

// Its own share picture, not the site's (lib/og.tsx), to match the page.
export const alt = 'Punkto: hides the menu bar items you choose.';
export const size = shareSize;
export const contentType = 'image/png';

const asset = (path: string) => readFile(join(process.cwd(), 'assets', path));

// Dark paper and light ink, as the page is in either theme.
const ink = { ground: '#0a0f0e', strong: '#fafaf8', muted: '#9a9a96' };
const iconSide = 144;
// How round an app icon's corners are, as a share of its side, and the hairline that keeps
// a dark icon apart from dark paper.
const iconCorner = 0.225;
const hairline = 'rgba(255, 255, 255, 0.3)';

export default async function Image() {
  const icon = await asset('punkto-icon-dark.png');
  return sharePicture({
    ground: ink.ground,
    children: (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: '0 120px',
        }}
      >
        <div
          style={{
            display: 'flex',
            borderRadius: iconSide * iconCorner,
            boxShadow: `0 0 0 1px ${hairline}`,
          }}
        >
          {/* biome-ignore lint/performance/noImgElement: this is drawn to a picture, not served as a page */}
          <img
            src={`data:image/png;base64,${icon.toString('base64')}`}
            alt=""
            width={iconSide}
            height={iconSide}
          />
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 44,
            fontSize: 68,
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: '-0.025em',
            color: ink.strong,
            textWrap: 'balance',
          }}
        >
          Hides the menu bar items you choose.
        </div>
        <div style={{ display: 'flex', marginTop: 22, fontSize: 32, color: ink.muted }}>
          Punkto, from the makers of Thaw.
        </div>
      </div>
    ),
  });
}
