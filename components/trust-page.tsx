import Link from 'next/link';
import type { ReactNode } from 'react';
import { InlineMarkdown } from '@/components/inline-markdown';
import { Lead, PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { SectionLabel } from '@/components/section-label';
import { type ProductSlug, products } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import {
  labelled,
  partHref,
  platformTrust,
  punktoTrust,
  type TrustPart,
  type TrustRow,
  trustChecks,
  trustFor,
  trustServices,
} from '@/lib/trust';

const rowClass = 'grid gap-x-8 gap-y-1 border-b py-4 sm:grid-cols-[14rem_minmax(0,1fr)]';

function Rows({ rows }: { rows: TrustRow[] }) {
  return (
    <dl className="border-t">
      {rows.map((row) => (
        <div key={row.term} className={rowClass}>
          <dt className="font-medium">
            <InlineMarkdown>{row.term}</InlineMarkdown>
          </dt>
          <dd className="flex max-w-2xl flex-col gap-1 text-fd-muted-foreground text-pretty">
            {row.details
              .filter((detail) => detail.value)
              .map((detail) => (
                <p key={detail.label}>
                  <span className="text-fd-foreground">{labelled(detail.label)}</span>{' '}
                  <InlineMarkdown>{detail.value}</InlineMarkdown>
                </p>
              ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Prose({ children }: { children: string }) {
  return (
    <p className="max-w-2xl text-pretty">
      <InlineMarkdown>{children}</InlineMarkdown>
    </p>
  );
}

function More({ href, children }: { href: string; children: string }) {
  return (
    <p className="text-sm text-fd-muted-foreground">
      <Link href={href} className="tap link">
        {children}
      </Link>
    </p>
  );
}

/** One app's part of the page: its name large, and what is said about it under that. */
function App({ id, name, children }: { id: string; name: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-10" aria-labelledby={id}>
      <h2
        id={id}
        className="scroll-mt-24 font-display text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        {name}
      </h2>
      {children}
    </section>
  );
}

/** A part under an app. Its id names the app, since every app has the same parts. */
function Part({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <SectionLabel as="h3" id={id}>
        {label}
      </SectionLabel>
      {children}
    </div>
  );
}

function ProductParts({ product }: { product: ProductSlug }) {
  const { name } = products[product];
  const { permissions, grant, network, risks } = trustFor(product);
  const docs = (part: TrustPart) => partHref(product, part);
  return (
    <>
      {permissions && (
        <Part id={`${product}-permissions`} label="What it asks macOS for">
          {permissions.rows ? (
            <Rows rows={permissions.rows} />
          ) : (
            permissions.paragraphs?.slice(0, 1).map((text) => <Prose key={text}>{text}</Prose>)
          )}
          {grant?.paragraphs?.slice(0, 2).map((text) => (
            <Prose key={text}>{text}</Prose>
          ))}
          <More href={docs(grant ?? permissions)}>{`${name}’s permissions in the docs`}</More>
        </Part>
      )}
      {network?.rows && (
        <Part id={`${product}-network`} label="What it sends over the network">
          <Rows rows={network.rows} />
          {network.paragraphs?.slice(0, 1).map((text) => (
            <Prose key={text}>{text}</Prose>
          ))}
          <More href={docs(network)}>{`${name}’s network use in the docs`}</More>
        </Part>
      )}
      {risks?.items && (
        <Part id={`${product}-risks`} label="Risks that remain">
          <ul className="flex max-w-2xl list-disc flex-col gap-2 ps-5 text-pretty">
            {risks.items.map((item) => (
              <li key={item}>
                <InlineMarkdown>{item}</InlineMarkdown>
              </li>
            ))}
          </ul>
          <More href={docs(risks)}>{`Each risk in ${name}’s assurance case`}</More>
        </Part>
      )}
      <Part id={`${product}-check`} label="Check it yourself">
        <ul className="flex flex-col gap-2">
          {trustChecks(product).map((check) => (
            <li key={check.href}>
              {check.href.startsWith('/') ? (
                <Link href={check.href} className="tap link">
                  {check.text}
                </Link>
              ) : (
                <a href={check.href} className="tap link">
                  {check.text}
                </a>
              )}
            </li>
          ))}
        </ul>
      </Part>
    </>
  );
}

const apps = [
  { id: 'thaw', name: 'Thaw' },
  { id: 'punkto', name: 'Punkto' },
  { id: 'floe', name: 'Floe' },
  { id: 'services', name: 'Services' },
];

/**
 * What Thaw, Punkto and Floe can reach, in short: what each asks macOS for, what it sends,
 * the risks that remain and the services behind them, read from the docs and linked to them.
 */
export function TrustView() {
  return (
    <PageShell>
      <PageHeader {...sitePages.trust}>
        <Lead>
          What each app’s documentation says about what it can reach, in short. Every part links to
          the section it comes from.
        </Lead>
        <nav aria-label="On this page" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {apps.map((app) => (
            <a key={app.id} href={`#${app.id}`} className="tap link">
              {app.name}
            </a>
          ))}
        </nav>
      </PageHeader>

      <App id="thaw" name="Thaw">
        <ProductParts product="thaw" />
      </App>

      <App id="punkto" name="Punkto">
        <div className="flex flex-col gap-6">
          {punktoTrust.map((text) => (
            <Prose key={text}>{text}</Prose>
          ))}
          <More href="/punkto">Punkto’s page</More>
        </div>
      </App>

      <App id="floe" name="Floe">
        <ProductParts product="floe" />
      </App>

      <App id="services" name="Services">
        <div className="flex flex-col gap-6">
          <Prose>
            The services behind the apps, which run on Vercel. Each one’s code is in
            `thaw-app/backend`.
          </Prose>
          <dl className="border-t">
            {trustServices.map((service) => (
              <div key={service.address} className={rowClass}>
                <dt className="font-medium">
                  <InlineMarkdown>{service.address}</InlineMarkdown>
                </dt>
                <dd className="flex max-w-2xl flex-col gap-1 text-fd-muted-foreground text-pretty">
                  <p>
                    <InlineMarkdown>{service.does}</InlineMarkdown>
                  </p>
                  <p>
                    <a href={service.code} className="tap link">
                      Its code
                    </a>
                  </p>
                </dd>
              </div>
            ))}
            <div className={rowClass}>
              <dt className="flex flex-col gap-1">
                <span className="font-medium">{platformTrust.name}</span>
                <span className="text-sm text-fd-muted-foreground">{platformTrust.when}</span>
              </dt>
              <dd className="flex max-w-2xl flex-col gap-2 text-fd-muted-foreground text-pretty">
                {platformTrust.lines.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p>{platformTrust.status}</p>
                <p>
                  <a href={platformTrust.code} className="tap link">
                    Its code
                  </a>
                </p>
              </dd>
            </div>
          </dl>
        </div>
      </App>
    </PageShell>
  );
}
