import Image, { type StaticImageData } from 'next/image';
import type { ReactNode } from 'react';
import claudeDark from '@/assets/claude-oss-dark.png';
import claudeLight from '@/assets/claude-oss-light.png';
import crowdinDark from '@/assets/crowdin-dark.png';
import crowdinLight from '@/assets/crowdin-light.png';
import vercelDark from '@/assets/vercel-oss-dark.png';
import vercelLight from '@/assets/vercel-oss-light.png';
import { IntentLink as Link } from '@/components/intent-link';
import { runsOn } from '@/lib/built-with';

/** Where the Built with page sends a service. */
const homeOf = (name: string) => {
  const tool = runsOn.find((candidate) => candidate.name === name);
  if (!tool) throw new Error(`No service called "${name}" in lib/built-with.ts.`);
  return tool.href;
};

type Backer = {
  name: string;
  href: string;
  light: StaticImageData;
  dark: StaticImageData;
  /** The height its logo is drawn at, so they read as one size. */
  height: string;
};

// Only the programmes the project had to apply to, each with the logo the organisation's
// README shows for it. What anyone gets by signing up is on the Built with page.
const backers: Backer[] = [
  {
    name: 'Vercel OSS Program',
    href: 'https://vercel.com/open-source-program',
    light: vercelLight,
    dark: vercelDark,
    height: 'h-6',
  },
  {
    name: 'Claude Open Source Program',
    href: 'https://claude.com/contact-sales/claude-for-oss',
    light: claudeLight,
    dark: claudeDark,
    height: 'h-5',
  },
  {
    name: 'Crowdin',
    href: homeOf('Crowdin'),
    light: crowdinLight,
    dark: crowdinDark,
    height: 'h-6',
  },
];

/** The programmes that took the project on, in one row, each as its own logo. */
export function HomeBackers({
  children,
}: {
  /** A notice that is not backing, set apart at the row's end beside Built with. */
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-sm text-fd-muted-foreground">Backed by</h3>
      <ul className="flex flex-wrap items-center gap-x-12 gap-y-5">
        {backers.map(({ name, href, light, dark, height }) => (
          <li key={name}>
            <a
              href={href}
              aria-label={name}
              className="tap flex items-center transition-opacity hover:opacity-70"
            >
              {/* Eager: far down a long page a lazy logo is still blank after a jump. */}
              <Image
                src={light}
                alt=""
                loading="eager"
                className={`${height} w-auto dark:hidden`}
              />
              <Image
                src={dark}
                alt=""
                loading="eager"
                className={`hidden ${height} w-auto dark:block`}
              />
            </a>
          </li>
        ))}
        {children && <li className="lg:ml-auto">{children}</li>}
        <li className={children ? undefined : 'lg:ml-auto'}>
          <Link href="/built-with" className="tap link text-sm">
            Built with
          </Link>
        </li>
      </ul>
    </div>
  );
}
