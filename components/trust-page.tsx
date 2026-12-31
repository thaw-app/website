import { Fragment, type ReactNode } from 'react';
import { InlineMarkdown } from '@/components/inline-markdown';
import { IntentLink as Link } from '@/components/intent-link';
import { Lead, PageHeader } from '@/components/page-header';
import { PageShell } from '@/components/page-shell';
import { PageTabs } from '@/components/page-tabs';
import { PageToc } from '@/components/page-toc';
import { ProductChoice } from '@/components/product-choice';
import { ResolvingText } from '@/components/resolving-text';
import { TrustHash } from '@/components/trust-hash';
import thawCommunity from '@/lib/community.json';
import floeCommunity from '@/lib/floe-community.json';
import { privacyFacts, privacyOthers } from '@/lib/privacy';
import { links, longDate, type ProductSlug, products } from '@/lib/shared';
import { sitePages } from '@/lib/site-pages';
import {
  labelled,
  partHref,
  platformTrust,
  punktoTrust,
  servicesOf,
  type TrustPart,
  type TrustRow,
  trustChecks,
  trustFor,
  trustServices,
} from '@/lib/trust';
import { type TrustProduct, trustPages } from '@/lib/trust-pages';
import { meaningsFor, readDays, standing, verifiedFrom } from '@/lib/verified';

const rowClass = 'grid gap-x-8 gap-y-1 border-b py-4 sm:grid-cols-[14rem_minmax(0,1fr)]';

/**
 * A table from the docs, as a table: each row is named by its first cell and the others stand
 * under the headers the docs give them, so a header is read once and not on every row. On a
 * narrow window a row is read down, each value after its header (open-page.css).
 */
function Rows({ rows }: { rows: TrustRow[] }) {
  const columns = [...new Set(rows.flatMap((row) => row.details.map((detail) => detail.label)))];
  return (
    <table className="facts-table">
      <thead>
        <tr>
          <td />
          {columns.map((label) => (
            <th key={label} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.term}>
            <th scope="row">
              <InlineMarkdown>{row.term}</InlineMarkdown>
            </th>
            {columns.map((label) => {
              const value = row.details.find((detail) => detail.label === label)?.value;
              return (
                <td key={label} data-label={labelled(label)}>
                  {value && <InlineMarkdown>{value}</InlineMarkdown>}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Facts({ facts }: { facts: { name: string; said: string }[] }) {
  return (
    <dl className="border-t">
      {facts.map((fact) => (
        <div key={fact.name} className={rowClass}>
          <dt className="font-medium">{fact.name}</dt>
          <dd className="max-w-2xl text-fd-muted-foreground text-pretty">{fact.said}</dd>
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

type Tab = { id: string; name: string };

/** One part of the page: its name, and under it what is said. The index beside it leads here. */
function Topic({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section id={id} className="part" aria-labelledby={`${id}-name`}>
      <h2 id={`${id}-name`} className="part-name font-display">
        {label}
      </h2>
      {children}
    </section>
  );
}

// What is different between the two products with outside checks: where the numbers come from
// and why they matter.
const checked = {
  thaw: {
    community: thawCommunity,
    opening: 'Thaw asks for permissions that reach across your Mac.',
  },
  floe: {
    community: floeCommunity,
    opening: 'Floe opens your apps and runs extensions on your Mac.',
  },
};

/**
 * A product's five Verified values in one row, to be read at a glance: the page opens on them,
 * under its title, since they are the short answer to who checks it.
 */
function Values({ product }: { product: ProductSlug }) {
  const values = verifiedFrom(checked[product].community.assurance, product);
  return (
    <ul className="trust-values grid grid-cols-2 gap-x-8 gap-y-6 pt-2 sm:grid-cols-3 xl:grid-cols-5">
      {values.map((entry) => (
        <li key={entry.id}>
          <a href={entry.href} title={entry.detail} className="tap group flex flex-col gap-2">
            <span className="text-sm text-fd-muted-foreground group-hover:text-fd-foreground">
              {entry.label}
            </span>
            <span className="font-display text-3xl leading-tight tracking-tighter">
              <ResolvingText>{entry.value}</ResolvingText>
            </span>
            {/* How far up its scale the value is, in the colour its own badge has. */}
            <span aria-hidden className="flex h-1 gap-1">
              {entry.steps ? (
                Array.from({ length: entry.steps }, (_, step) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: fixed steps of one scale
                    key={step}
                    className="flex-1 bg-fd-foreground/10"
                    style={step < (entry.reached ?? 0) ? { background: entry.tone } : undefined}
                  />
                ))
              ) : (
                <span className="flex-1 bg-fd-foreground/10">
                  <span
                    className="block h-full"
                    style={{ width: `${(entry.share ?? 0) * 100}%`, background: entry.tone }}
                  />
                </span>
              )}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * What the values are: what each check is and who says so, for whoever wants it, when they were
 * read, and where to check a release and the code yourself.
 */
function Checks({ product }: { product: ProductSlug }) {
  const { community, opening } = checked[product];
  const { name } = products[product];
  const read = readDays(community.readOn, {
    bestPractices: 'The Best Practices badge',
    baseline: 'The Baseline level',
    scorecard: 'The Scorecard',
    coverage: 'Test coverage',
    field: 'The count of projects on OpenSSF’s list',
  });
  return (
    <>
      <Prose>{`${opening} These are the outside checks on how it is built and released. ${standing(community.assurance, product)}`}</Prose>
      <details className="group border-y">
        <summary className="tap flex cursor-pointer list-none items-baseline gap-3 py-3 [&::-webkit-details-marker]:hidden">
          <span
            aria-hidden
            className="w-3 text-fd-muted-foreground transition-transform duration-200 group-open:rotate-90 motion-reduce:transition-none"
          >
            ›
          </span>
          <span className="font-medium">What each check is, and who says so</span>
        </summary>
        <p className="max-w-2xl pb-4 text-fd-muted-foreground text-pretty">
          A score a machine gives is not the same as a checklist a project fills in, so each says
          which it is.
        </p>
        <dl className="border-t">
          {meaningsFor(product).map((entry) => (
            <div key={entry.id} className={`${rowClass} last:border-b-0`}>
              <dt className="font-medium">{entry.term}</dt>
              <dd className="flex max-w-2xl flex-col gap-2 text-fd-muted-foreground text-pretty">
                <p>{entry.meaning}</p>
                <p>
                  <span className="text-fd-foreground">Who says so.</span> {entry.checkedBy}
                </p>
                <p>
                  <a href={entry.href} className="tap link">
                    {new URL(entry.href).hostname.replace(/^www\./, '')}
                  </a>
                </p>
              </dd>
            </div>
          ))}
        </dl>
      </details>
      <p className="max-w-2xl text-sm text-fd-muted-foreground text-pretty">
        {read.day && `Values read on ${longDate(read.day)}. `}
        {read.older.map((entry) => `${entry.name} is from ${longDate(entry.day)}. `)}
        The SLSA level is the one {name}’s release pipeline is built to.
      </p>
      <div id="check" className="flex flex-col gap-2">
        <h3 className="font-medium">Check it yourself</h3>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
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
      </div>
    </>
  );
}

/** A product's own parts, each read from its docs, with the tab that leads to each. */
function productTopics(product: ProductSlug): (Tab & { part: ReactNode })[] {
  const { name } = products[product];
  const { permissions, grant, network, risks } = trustFor(product);
  const docs = (part: TrustPart) => partHref(product, part);
  return [
    {
      id: 'verified',
      name: 'Verified',
      part: (
        <Topic id="verified" label="Verified">
          <Checks product={product} />
        </Topic>
      ),
    },
    permissions && {
      id: 'permissions',
      name: 'Permissions',
      part: (
        <Topic id="permissions" label="What it asks macOS for">
          {permissions.rows ? (
            <Rows rows={permissions.rows} />
          ) : (
            permissions.paragraphs?.slice(0, 2).map((text) => <Prose key={text}>{text}</Prose>)
          )}
          {grant?.paragraphs?.slice(0, 2).map((text) => (
            <Prose key={text}>{text}</Prose>
          ))}
          <More href={docs(grant ?? permissions)}>{`${name}’s permissions in the docs`}</More>
        </Topic>
      ),
    },
    network?.rows && {
      id: 'network',
      name: 'Network',
      part: (
        <Topic id="network" label="What it sends over the network">
          <Rows rows={network.rows} />
          {network.paragraphs?.slice(0, 1).map((text) => (
            <Prose key={text}>{text}</Prose>
          ))}
          <More href={docs(network)}>{`${name}’s network use in the docs`}</More>
        </Topic>
      ),
    },
    risks?.items && {
      id: 'risks',
      name: 'Risks',
      part: (
        <Topic id="risks" label="Risks that remain">
          <ul className="flex max-w-2xl list-disc flex-col gap-2 ps-5 text-pretty">
            {risks.items.map((item) => (
              <li key={item}>
                <InlineMarkdown>{item}</InlineMarkdown>
              </li>
            ))}
          </ul>
          <More href={docs(risks)}>{`Each risk in ${name}’s assurance case`}</More>
        </Topic>
      ),
    },
  ].flatMap((topic) => (topic ? [topic] : []));
}

// Punkto has no docs of its own yet, so its page is the few lines written of it (lib/trust.ts).
const punktoTopics: (Tab & { part: ReactNode })[] = [
  {
    id: 'reach',
    name: 'What it can reach',
    part: (
      <Topic id="reach" label="What it can reach">
        {punktoTrust.map((text) => (
          <Prose key={text}>{text}</Prose>
        ))}
        <More href="/punkto">Punkto’s page</More>
      </Topic>
    ),
  },
];

// The services on thaw.run, on the page of an app that goes through them.
function servicesTopics(product: TrustProduct): (Tab & { part: ReactNode })[] {
  const through = servicesOf(product);
  if (!through) return [];
  return [
    {
      id: 'services',
      name: 'Services',
      part: (
        <Topic id="services" label="Services">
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
            {through.platform && (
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
            )}
          </dl>
        </Topic>
      ),
    },
  ];
}

// The website is trusted with other things than an app is, so it has a page to itself.
const websiteTopics: (Tab & { part: ReactNode })[] = [
  {
    id: 'collects',
    name: 'What the site collects',
    part: (
      <Topic id="collects" label="What the site collects">
        <Facts facts={privacyFacts} />
      </Topic>
    ),
  },
  {
    id: 'others',
    name: 'Who else is involved',
    part: (
      <Topic id="others" label="Who else is involved">
        <Facts facts={privacyOthers} />
        <p className="max-w-2xl text-sm text-fd-muted-foreground text-pretty">
          The site’s code is public, so any of this can be checked.{' '}
          <a href={`${links.github}/website`} className="tap link">
            Read it on GitHub
          </a>
          , or open an issue there if something here looks wrong.
        </p>
      </Topic>
    ),
  },
];

// What is each one's own: the head of its page, and the lines under it where the page has no
// Verified values to open on.
const pages: Record<TrustProduct, { header: (typeof sitePages)['trust']; lead?: string }> = {
  thaw: { header: sitePages.trust },
  punkto: {
    header: sitePages.punktoTrust,
    lead: 'What Punkto asks macOS for, what it reads, and where it goes online, in short.',
  },
  floe: { header: sitePages.floeTrust },
  website: {
    header: sitePages.websiteTrust,
    lead: 'What this website collects about its visitors, which is separate from what the apps send.',
  },
};

function topicsOf(product: TrustProduct) {
  if (product === 'website') return websiteTopics;
  return [
    ...(product === 'punkto' ? punktoTopics : productTopics(product)),
    ...servicesTopics(product),
  ];
}

/**
 * The trust center, one app at a time: the outside checks on how it is built, what it asks
 * macOS for, what it sends and the risks that remain, read from its docs and linked to them.
 * An app that goes through thaw.run ends with those services; Thaw goes to GitHub alone. The
 * website has a page among them for what it collects.
 */
export function TrustView({ product }: { product: TrustProduct }) {
  const { header, lead } = pages[product];
  const topics = topicsOf(product);
  const tabs = topics.map(({ id, name }) => ({ id, name }));
  const current = trustPages.find((page) => page.product === product)?.name ?? '';
  return (
    <PageShell tone={product === 'thaw' ? undefined : product}>
      <PageHeader {...header} className="part-head-stack">
        {product === 'thaw' || product === 'floe' ? (
          <Values product={product} />
        ) : (
          <Lead>{lead}</Lead>
        )}
        <ProductChoice label="Whose trust center" choices={trustPages} current={current} />
      </PageHeader>

      <TrustHash />
      <div className="parts-beside">
        <PageTabs label="On this page" tabs={tabs} />
        <PageToc label="On this page" tabs={tabs} />
        <div className="parts">
          {topics.map(({ id, part }) => (
            <Fragment key={id}>{part}</Fragment>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
