import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { FloeMark } from '@/components/floe-mark';
import { ThawMark } from '@/components/thaw-mark';
import { withTabs } from '@/lib/docs-tabs';
import { baseOptions } from '@/lib/layout.shared';
import { source } from '@/lib/source';

// Each app's icon in outline, by the name of its folder of docs.
const marks: Record<string, typeof ThawMark> = { thaw: ThawMark, floe: FloeMark };

export default function Layout({ children }: LayoutProps<'/docs'>) {
  const options = baseOptions({ iconsInList: false, bothProducts: true });
  return (
    <>
      {/* The docs have one bar across the top, laid out as the site's own is: the name, the
          docs' headings where the site has its pages, the search and the icons. The site's
          pages are a bar that comes out from under the name (components/docs-bar.tsx). */}
      <DocsLayout
        tree={withTabs(source.getPageTree())}
        tabs={{
          // The list of the two sets of docs, over a narrow window's sidebar, shows each app's
          // icon in outline.
          transform(tab, node) {
            const Mark = marks[node.$id ?? ''];
            if (!Mark) return tab;
            return {
              ...tab,
              icon: <Mark className="size-full" />,
            };
          },
        }}
        // Fumadocs centres the whole layout on a wide screen, which leaves the
        // sidebar's contents floating in from the edge and a blank band on the
        // right. This keeps the sidebar against the left, the list of headings
        // against the right, and gives the page everything in between.
        //
        // The sidebar's column is not written as var(--fd-sidebar-col), which is what the
        // layout itself uses. That one is a registered length, so it can be animated when
        // the sidebar folds, and Safari gets a registered length wrong on a zoomed page: at
        // 85% it made the column 228px for a sidebar still 268px wide, and the sidebar's
        // left edge went off the screen. So the column takes the sidebar's plain width, and
        // only asks the registered one whether the sidebar is folded (when it is 0).
        containerProps={{
          // Drawn for dark in both themes, as the other pages are (components/open-page.css).
          className: 'dark',
          style: {
            gridTemplateColumns:
              '0 min(calc(var(--fd-sidebar-col) * 9999), var(--fd-sidebar-width)) minmax(0, 1fr) var(--fd-toc-col, 0px) 0',
          },
        }}
        {...options}
        nav={{ ...options.nav, mode: 'top' }}
      >
        {children}
      </DocsLayout>
    </>
  );
}
