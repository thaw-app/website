// Punkto's build, read by its page and by thawsucks.app.
// The size is the DMG the page links to (Punkto.dmg on the release, 8,491,728 bytes).
export const build = { version: '0.1.0', size: '8.5 MB download' };

// The release the page links to: the DMG on the punkto-<version> release in Thaw's repo, and the
// source at that tag. The app's own updates come as a ZIP from thaw-app/punkto-updates, through
// https://updates.thaw.run/punkto/<tag>/<file>. Set cask once Punkto has one, and the page shows
// the brew line; neither Homebrew nor thaw-app/homebrew-tap has one yet.
// Punkto is built from Thaw's repo, so its bugs are filed there too, on Thaw 3's form (the only
// one for macOS 27), titled so they can be told apart.
export const release: {
  cask?: string;
  download: string;
  source: string;
  bugs: string;
} | null = {
  download: 'https://github.com/thaw-app/Thaw/releases/download/punkto-0.1.0/Punkto.dmg',
  source: 'https://github.com/thaw-app/Thaw/tree/punkto-0.1.0/packages/Punkto',
  bugs: 'https://github.com/thaw-app/Thaw/issues/new?template=1-bug-thaw-3.yml&title=%5BPunkto%5D%20',
};
