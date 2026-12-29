import type { ComponentProps } from 'react';

/**
 * Floe's floe in outline: the figure of its menu bar item, from the same points as
 * Sources/Floe/App/MenuBarGlyph.swift in thaw-app/Floe, cut in two by the open water. Its line
 * is as heavy as the edges of Thaw's cube (thaw-mark.tsx), so the two read as a pair.
 */
export function FloeMark(props: ComponentProps<'svg'>) {
  return (
    <svg
      viewBox="198 171 600 600"
      fill="none"
      stroke="currentColor"
      strokeWidth={42}
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <path d="M265 320L443 237L477 241L552 504L716 622L656 700L445 721L299 669L234 520Z M576 253L597 255L666 222L752 354L724 481L748 532L632 448Z" />
    </svg>
  );
}
