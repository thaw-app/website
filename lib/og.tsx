import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import type { ReactNode } from 'react';
import decompress from 'woff2-encoder/decompress';
import project from './project.json';

// The picture a link to the site is shared with: the page in small, on its product's ground
// alone. The page's own words stand at the foot, over the product's icon and name. Drawn when
// the site is built, so the fonts and icons are read from the repo and not fetched.
const asset = (path: string) => readFile(join(process.cwd(), 'assets', path));

const appIcon = async (path: string) =>
  `data:image/png;base64,${(await asset(path)).toString('base64')}`;

// What a picture is laid out at, and how many pixels it is drawn with to each of those points:
// two, as the screens it is mostly seen on have, so its words and icon are sharp there.
const size = { width: 1200, height: 630 };
const density = 2;

/** The size a picture is shared at, which its page's tags say of it. */
export const shareSize = { width: size.width * density, height: size.height * density };

const inset = 72;
// How round an app icon's corners are, as a share of its side.
const iconCorner = 0.225;

// The pictures are set in what the site is: Innovator Grotesk where the build has its files
// (scripts/fetch-fonts.mjs), and the site's open font where it does not. The licensed files
// are WOFF2, which a picture cannot be set in, so each is opened to the font inside it.
const shareText = 'Share text';

const licensed = async (file: string) =>
  Buffer.from(await decompress(await readFile(join(process.cwd(), 'public', 'fonts', file))));

const weights = process.env.INNOVATOR
  ? {
      400: licensed('InnovatorGrotesk-Regular.woff2'),
      600: licensed('InnovatorGrotesk-SemiBold.woff2'),
    }
  : {
      400: asset('fonts/SchibstedGrotesk-400.ttf'),
      600: asset('fonts/SchibstedGrotesk-600.ttf'),
    };

/**
 * A picture of what is given, which is laid out on 1200 by 630 points and set in the site's
 * text font. The renderer has no density of its own, so the drawing is made twice as large.
 */
export async function sharePicture({ ground, children }: { ground: string; children: ReactNode }) {
  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', background: ground }}>
      <div
        style={{
          position: 'relative',
          display: 'flex',
          ...size,
          transform: `scale(${density})`,
          transformOrigin: 'top left',
          fontFamily: shareText,
        }}
      >
        {children}
      </div>
    </div>,
    {
      ...shareSize,
      fonts: [
        { name: shareText, data: await weights[400], weight: 400, style: 'normal' },
        { name: shareText, data: await weights[600], weight: 600, style: 'normal' },
      ],
    },
  );
}

type Tone = {
  name: string;
  icon: Promise<string>;
  ground: string;
  ink: string;
  /** What is read under the title. */
  quiet: string;
  /** A hairline round the icon, where the icon is as dark as the ground (.punkto-tile). */
  hairline?: string;
};

const thaw: Tone = {
  name: project.products.thaw.name,
  icon: appIcon('og/thaw.png'),
  ground: '#002e5b',
  ink: '#ffffff',
  quiet: '#dbe7f7',
};

const floe: Tone = {
  name: project.products.floe.name,
  icon: appIcon('og/floe.png'),
  ground: '#073b33',
  ink: '#ffffff',
  quiet: '#dbe7f7',
};

// Paper and ink, dark as Punkto's pages are.
const punkto: Tone = {
  name: 'Punkto',
  icon: appIcon('og/punkto.png'),
  ground: '#0a0f0e',
  ink: '#fafaf8',
  quiet: '#9a9a96',
  hairline: 'rgba(255, 255, 255, 0.3)',
};

// The pages about the site itself: Thaw's, on graphite.
const website: Tone = { ...thaw, ground: '#262a30', quiet: '#e3e7ec' };

const tones = { thaw, floe, punkto, website };

export type ShareTone = keyof typeof tones;

// A title's lines are made even. A description is set as it comes, so every picture has it to
// the same measure: three lines at most, then an ellipsis. The renderer counts lines in a
// block alone.
const even = { textWrap: 'balance' } as const;
const asItComes = { display: 'block', lineClamp: 3 } as const;
// What is between a page's words and its product's mark under them.
const wordsToMark = 48;

/** A title's size by its length, so a long one and its description both fit. */
function titleSize(length: number) {
  if (length > 44) return 60;
  if (length > 24) return 72;
  return 88;
}

/** The product's icon and its name. The icon is an app's: a square with macOS's corners. */
function Mark({ tone, icon }: { tone: Tone; icon: string }) {
  const side = 64;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <div
        style={{
          display: 'flex',
          borderRadius: side * iconCorner,
          ...(tone.hairline && { boxShadow: `0 0 0 1px ${tone.hairline}` }),
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: this is drawn to a picture, not served as a page */}
        <img src={icon} alt="" width={side} height={side} />
      </div>
      <div style={{ display: 'flex', fontSize: 40, fontWeight: 600, letterSpacing: '-0.02em' }}>
        {tone.name}
      </div>
    </div>
  );
}

export async function shareImage({
  title,
  description,
  tone: whose = 'thaw',
  label,
}: {
  title: string;
  description?: string;
  /** Whose page it is: its ground, and the icon and name at its foot. */
  tone?: ShareTone;
  /** What kind of page it is, over the title as on the page: "Docs", say. */
  label?: string;
}) {
  const tone = tones[whose];
  const icon = await tone.icon;
  // A product's front page is labelled with its name, which the mark at the foot already says.
  const kind = label === tone.name ? undefined : label;

  return sharePicture({
    ground: tone.ground,
    children: (
      <div style={{ display: 'flex', ...size, color: tone.ink }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
            gap: wordsToMark,
            width: '100%',
            padding: `0 ${inset}px 56px`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {kind && (
              <div style={{ display: 'flex', fontSize: 28, color: tone.quiet, marginBottom: 14 }}>
                {kind}
              </div>
            )}
            <div
              style={{
                display: 'flex',
                fontSize: titleSize(title.length),
                fontWeight: 600,
                lineHeight: 1.04,
                letterSpacing: '-0.03em',
                ...even,
              }}
            >
              {title}
            </div>
            {description && (
              <div
                style={{
                  marginTop: 22,
                  maxWidth: 940,
                  fontSize: 30,
                  lineHeight: 1.35,
                  color: tone.quiet,
                  ...asItComes,
                }}
              >
                {description}
              </div>
            )}
          </div>
          <Mark tone={tone} icon={icon} />
        </div>
      </div>
    ),
  });
}
