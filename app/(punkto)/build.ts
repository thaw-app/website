// Punkto's build, read by its page and by thawsucks.app.
// The size is the signed, stripped zip; an unstripped Release build is about three times larger.
export const build = { version: '0.1.0', size: '7.8 MB download' };

// Fill in on release day: it shows the install line and links and drops "not out yet".
// Where the files are: the DMG on the punkto-<version> release in Thaw's repo, and the ZIP on
// thaw-app/punkto-updates, which https://updates.thaw.run/punkto/<tag>/<file> leads to, as the
// app's own updates do.
export const release = null as { cask: string; download: string; source: string } | null;
