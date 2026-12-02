// Punkto's build, read by its page and by thawsucks.app.
// The size is the signed, stripped zip; an unstripped Release build is about three times larger.
export const build = { version: '0.1.0', size: '7.8 MB download' };

// Fill in on release day: it shows the install line and links and drops "not out yet".
export const release = null as { cask: string; download: string; source: string } | null;
