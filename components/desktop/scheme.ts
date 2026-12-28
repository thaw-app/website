import { useSyncExternalStore } from 'react';

/** Light or dark, as something on the desktop is drawn. */
export type Scheme = 'light' | 'dark';

function watchSite(changed: () => void) {
  const observer = new MutationObserver(changed);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const siteScheme = (): Scheme =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

// The pages the demo is on are dark, so that is what is drawn before the choice is known.
const beforeItIsKnown = (): Scheme => 'dark';

/**
 * The theme the visitor chose for the site. The desktop is drawn in it, as a Mac's desktop
 * is in the system's, whatever the page around it does.
 */
export function useSiteScheme() {
  return useSyncExternalStore(watchSite, siteScheme, beforeItIsKnown);
}

/** An app's Theme setting, in the order both apps list them: System first, Black last. */
export const themes = ['system', 'light', 'dark', 'black'] as const;
export type Theme = (typeof themes)[number];

/** The scheme a theme holds a window to. System holds it to none: it follows the desktop. */
export function schemeOf(theme: Theme): Scheme | undefined {
  if (theme === 'system') return undefined;
  return theme === 'light' ? 'light' : 'dark';
}

/**
 * What an element that names its own scheme carries. The dark variant (app/global.css)
 * reads both: the class says dark, and the attribute says light where something around
 * the element is dark.
 */
export function schemeMarks(scheme: Scheme | undefined) {
  return { 'data-scheme': scheme, className: scheme === 'dark' ? 'dark' : '' };
}

/**
 * How much larger an app draws at each Text size, in the order both apps list them:
 * body text is 12, 13, 15 and 17 points (ThawTextSize.swift). The apps keep a window's
 * size and set its rows again; a window here is drawn from one measured size, so the
 * whole of it grows with its text, as far as the desktop is wide (index.tsx).
 */
export const textScales = [12 / 13, 1, 15 / 13, 17 / 13];
