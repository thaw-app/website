import { createHash } from 'node:crypto';
import { expect, type Page, test } from '@playwright/test';
import floeCommunity from '../lib/floe-community.json';

test('the install tabs work from the keyboard and give the right command', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: 'Ways to install Thaw' });
  const main = tabs.getByRole('tab', { name: 'macOS 27' });
  const older = tabs.getByRole('tab', { name: 'macOS 15 and 26' });
  // Thaw 3 on macOS 27 is the main release, so it is chosen first.
  await expect(main).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel')).toContainText('brew install thaw');
  await expect(page.getByRole('tabpanel')).not.toContainText('thaw@beta');

  // One stop in the tab order, and the arrows move within it.
  await main.focus();
  await page.keyboard.press('ArrowRight');
  await expect(older).toBeFocused();
  await expect(older).toHaveAttribute('aria-selected', 'true');
  await expect(main).toHaveAttribute('tabindex', '-1');
  // The panel is named by the tab that is chosen. Thaw 2 is in Thaw's own tap, whose casks
  // are trusted before they install.
  const thaw2 = page.getByRole('tabpanel', { name: 'macOS 15 and 26' });
  await expect(thaw2).toContainText('brew trust --cask thaw-app/tap/thaw@2');
  await expect(thaw2).toContainText('brew install --cask thaw-app/tap/thaw@2');
  await expect(thaw2).toContainText('thaw@2-beta');

  await page.keyboard.press('End');
  await expect(tabs.getByRole('tab', { name: 'Disk image' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(main).toBeFocused();
});

test('the home page says some features need Thaw 3 and where versions are', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Some of these features are only in Thaw 3.')).toBeVisible();
  await page.getByRole('link', { name: 'See which Thaw your Mac gets' }).click();
  await expect(page).toHaveURL(/\/docs\/thaw\/versions$/);
  await expect(page.getByRole('row', { name: /macOS 26/ })).toContainText('Thaw 2');
});

test('a release’s page gives its notes the width of the page', async ({ page }) => {
  for (const path of ['/changelog/3.0.2', '/changelog/floe/0.7.0']) {
    await page.goto(path);
    const [notes, whole] = await Promise.all(
      ['.release-notes', 'main'].map((part) => page.locator(part).first().boundingBox()),
    );
    expect(notes?.width).toBeGreaterThan((whole?.width ?? Number.POSITIVE_INFINITY) * 0.8);
  }
});

test('joining the call puts the hidden items away, and leaving it brings them back', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/for/calls');
  const calls = page.getByRole('region', { name: 'Everyone can read your menu bar.' });
  const bar = calls.locator('.home-piece-bar');
  await expect(bar).toHaveAttribute('data-shown', 'true');

  await calls.getByRole('button', { name: 'Join the call' }).click();
  await expect(bar).toHaveAttribute('data-shown', 'false');
  await expect(calls.getByRole('status')).toHaveText('Zen Mode is on');
  // Zen Mode locks the ways to bring the items back.
  await bar.locator('[data-id="thaw"]').click();
  await expect(bar).toHaveAttribute('data-shown', 'false');

  await calls.getByRole('button', { name: 'Leave the call' }).click();
  await expect(bar).toHaveAttribute('data-shown', 'true');
  await expect(calls.getByRole('button', { name: 'After the call' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('the home page leads to the page on calls', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Thaw on a call' }).first().click();
  await expect(page).toHaveURL('/for/calls');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Share your screen, not your menu bar.',
  );
});

for (const path of ['/', '/floe']) {
  test(`the cover of ${path} moves, stops when asked, and keeps still for less motion`, async ({
    page,
  }) => {
    await page.goto(path);
    const paused = () =>
      page.locator('.home-moving').evaluate((video: HTMLVideoElement) => video.paused);
    await page.getByRole('button', { name: 'Pause the background' }).click();
    await expect.poll(paused).toBe(true);
    await page.getByRole('button', { name: 'Play the background' }).click();
    await expect.poll(paused).toBe(false);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(page.locator('.home-moving')).toHaveCount(0);
  });
}

test('each feature has a scene with a menu bar of its own', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const features = page.getByRole('region', { name: 'Features' });
  const scene = (name: string) =>
    features
      .locator('.home-scene')
      .filter({ has: page.getByRole('heading', { name, exact: true }) });
  const barOf = (name: string) => scene(name).locator('.home-scene-bar[data-shown]');
  // A scene shows itself once its piece is well inside the window.
  const reach = (name: string) =>
    scene(name)
      .locator('.home-scene-piece')
      .evaluate((piece) => piece.scrollIntoView({ block: 'center' }));

  // It tidies itself once, and then answers to the visitor.
  const hide = scene('Hide what you don’t need');
  await reach('Hide what you don’t need');
  await expect(barOf('Hide what you don’t need')).toHaveAttribute('data-shown', 'false');
  await hide.getByRole('button', { name: 'Click the dot in the menu bar' }).click();
  await expect(barOf('Hide what you don’t need')).toHaveAttribute('data-shown', 'true');

  const search = scene('Search from the keyboard');
  const field = search.getByRole('searchbox', { name: 'Search menu bar items' });
  await field.fill('droppy');
  await expect(search.locator('.home-search').getByRole('listitem')).toHaveCount(1);
  await field.fill('nothing is called this');
  await expect(search.locator('.home-search').getByRole('listitem')).toHaveText('No results');

  // Zen Mode locks the ways to bring the items back until the call is over.
  const zen = scene('Zen Mode');
  const zenBar = barOf('Zen Mode');
  await reach('Zen Mode');
  await expect(zenBar).toContainText('Job interview 3 PM');
  await expect(zen.getByRole('status')).toHaveText('Zen Mode is on');
  await expect(zen.getByRole('button', { name: 'On the call' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await zenBar.locator('[data-id="thaw"]').click();
  await expect(zenBar).toHaveAttribute('data-shown', 'false');
  await zen.getByRole('button', { name: 'Leave the call' }).click();
  await expect(zenBar).toHaveAttribute('data-shown', 'true');
  await expect(zen.getByRole('heading', { name: 'As you left it' })).toBeVisible();
  await zen.getByRole('button', { name: 'On the call' }).click();
  await expect(zenBar).toHaveAttribute('data-shown', 'false');

  // What is moved in the editor moves in the bar over it.
  const order = () =>
    barOf('Layout editor')
      .locator('[data-section="visible"] [data-id]')
      .evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.id).join());
  const before = await order();
  const item = scene('Layout editor').locator('[data-item="floe"]');
  await expect(item).toBeVisible();
  await item.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(order).not.toBe(before);

  await scene('Profiles').getByRole('button', { name: 'Personal' }).click();
  await expect(
    barOf('Profiles').locator('[data-section="visible"] [data-id="flux"]'),
  ).toBeVisible();

  const full = scene('Style the bar').getByRole('button', { name: 'Full' });
  await full.click();
  await expect(full).toHaveAttribute('aria-pressed', 'true');
});

test('each of Floe’s features has a scene with a piece of the app', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/floe');
  const features = page.getByRole('region', { name: 'Features' });
  const scene = (name: string) =>
    features
      .locator('.home-scene')
      .filter({ has: page.getByRole('heading', { name, exact: true }) });
  await expect(features.locator('.home-scene')).toHaveCount(6);

  // The launcher answers to what is typed, a quicklink's keyword included.
  const search = scene('One hotkey, one search');
  const field = search.getByRole('searchbox', { name: 'Search apps and commands' });
  const found = search.locator('.floe-found').getByRole('listitem');
  await field.fill('settings');
  await expect(found.first()).toContainText('Thaw Settings');
  await field.fill('g ice');
  await expect(found.first()).toContainText('Search Google for “ice”');
  // Its shortcut closes it and opens it again.
  const shortcut = search.getByRole('button', { name: /Open Floe/ });
  await shortcut.click();
  await expect(field).toBeHidden();
  await shortcut.click();
  await expect(field).toBeVisible();

  // A row of settings is the app's own, and its switch moves.
  const raycast = scene('Runs Raycast extensions').getByRole('switch', {
    name: 'Include extensions installed in Raycast',
  });
  await expect(raycast).toHaveAttribute('aria-checked', 'true');
  await raycast.click();
  await expect(raycast).toHaveAttribute('aria-checked', 'false');
  await expect(
    scene('Ask AI').getByRole('switch', { name: 'Only use AI that runs on this Mac' }),
  ).toBeVisible();
});

test('every Verified value sits under its own name', async ({ page }) => {
  await page.goto('/verified');
  const rows = page.locator('dl > div');
  await expect(rows.filter({ hasText: 'SLSA build level' }).locator('dt')).toContainText('Level 3');
  // Whatever today's values are, a score is a score and a share is a share.
  const scorecard = rows.filter({ hasText: 'OpenSSF Scorecard' }).locator('dt');
  if ((await scorecard.locator('span').count()) > 1) await expect(scorecard).toContainText('/ 10');
  const coverage = rows.filter({ hasText: 'Test coverage' }).locator('dt');
  if ((await coverage.locator('span').count()) > 1) await expect(coverage).toContainText('%');
});

test('Floe’s page shows its own Verified values', async ({ page, request }) => {
  const { bestPractices, baseline, scorecard, coverage } = floeCommunity.assurance;
  const values = {
    'SLSA build': 'Level 3',
    'OpenSSF Best Practices': bestPractices.charAt(0).toUpperCase() + bestPractices.slice(1),
    'OpenSSF Baseline': `Level ${baseline}`,
    'OpenSSF Scorecard': `${scorecard} / 10`,
    'Test coverage': `${coverage}%`,
  };
  await page.goto('/floe');
  const section = page.locator('h2#verified + div');
  for (const [label, value] of Object.entries(values)) {
    await expect(section.locator('li').filter({ hasText: label }), label).toContainText(value);
  }
  // Its Markdown says the same, with the same links.
  const markdown = await (await request.get('/floe.md')).text();
  for (const [label, value] of Object.entries(values)) {
    expect(markdown, label).toContain(`${label}]`);
    expect(markdown, label).toContain(`: ${value}.`);
  }
  expect(markdown).toContain('/docs/floe/verifying-releases');
  await expect(
    section.locator('a[href*="bestpractices.dev/projects/15396"]').first(),
  ).toBeVisible();
  await section.locator('a[href="/docs/floe/verifying-releases"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Verifying');
  await page.goBack();
  await expect(section.locator('a[href*="projects/13303"]')).toHaveCount(0);
  await expect(section.getByRole('link', { name: 'Community' })).toHaveAttribute(
    'href',
    '/floe/community',
  );
  await expect(section.getByRole('link', { name: 'What does this mean?' })).toHaveAttribute(
    'href',
    '/floe/verified',
  );
});

test('the Verified page has one page for each product, and the way to the other', async ({
  page,
}) => {
  await page.goto('/verified');
  const whose = page.getByRole('navigation', { name: 'Whose checks' });
  await expect(whose.getByRole('link', { name: 'Thaw' })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('dl > div').filter({ hasText: 'Test coverage' })).toContainText(
    'Thaw’s code',
  );
  await whose.getByRole('link', { name: 'Floe' }).click();
  await expect(page).toHaveURL(/\/floe\/verified$/);
  await expect(whose.getByRole('link', { name: 'Floe' })).toHaveAttribute('aria-current', 'page');
  const rows = page.locator('dl > div');
  await expect(rows.filter({ hasText: 'Test coverage' })).toContainText('Floe’s code');
  await expect(rows.filter({ hasText: 'OpenSSF Best Practices' }).locator('dt')).toContainText(
    floeCommunity.assurance.bestPractices.replace(/^./, (first) => first.toUpperCase()),
  );
  await expect(
    page.locator('header').first().getByRole('link', { name: 'Floe, home' }),
  ).toBeVisible();
});

test('the features page narrows its cards to a search', async ({ page }) => {
  await page.goto('/features');
  const cards = page.getByRole('main').getByRole('heading', { level: 3 });
  const first = await cards.count();
  expect(await page.locator('.features-card').count()).toBeGreaterThan(100);
  await expect(async () => {
    await page.getByRole('searchbox', { name: 'Search features' }).fill('zen calls');
    await expect(cards).toHaveCount(1, { timeout: 1000 });
  }).toPass();
  await expect(cards).toContainText('Zen Mode on calls');
  await page.getByRole('searchbox', { name: 'Search features' }).fill('zzz');
  await page.getByRole('button', { name: 'Clear the search' }).click();
  await expect(cards).toHaveCount(first);
});

test('a group of features takes the place of the one before it', async ({ page }) => {
  await page.goto('/features');
  const groups = page
    .getByRole('main')
    .getByRole('heading', { level: 2 })
    .filter({ hasNotText: 'Works with' });
  const nav = page.getByRole('navigation', { name: 'Feature groups' });
  const last = nav.getByRole('link').last();
  const title = await last.innerText();
  await expect(async () => {
    await last.click();
    await expect(groups).toHaveText([title], { timeout: 1000 });
  }).toPass();
  await expect(last).toHaveAttribute('aria-current', 'true');
  await expect(nav).toBeInViewport();
  // Its address opens on it, and a search still looks through every group.
  await page.reload();
  await expect(groups).toHaveText([title]);
  await page.getByRole('searchbox', { name: 'Search features' }).fill('menu');
  await expect.poll(() => groups.count()).toBeGreaterThan(1);
});

test('the trust page sums up each app from its docs, and links to them', async ({ page }) => {
  await page.goto('/trust');
  for (const name of ['Thaw', 'Punkto', 'Floe', 'Services']) {
    await expect(
      page.getByRole('main').getByRole('heading', { level: 2, name, exact: true }),
    ).toBeVisible();
  }
  await expect(page.locator('dl > div').filter({ hasText: 'Screen Recording' })).toBeVisible();
  await expect(page.getByText('System & App Protection Override').first()).toBeVisible();
  await expect(page.locator('dl > div').filter({ hasText: 'Thaw platform' })).toContainText(
    'Live in a future release',
  );
  await expect(page.getByRole('link', { name: 'Thaw’s permissions in the docs' })).toHaveAttribute(
    'href',
    /^\/docs\/thaw\/permissions#/,
  );
  await expect(
    page.getByRole('link', { name: 'Each risk in Floe’s assurance case' }),
  ).toHaveAttribute('href', /^\/docs\/floe\/assurance-case#/);
  await page
    .getByRole('navigation', { name: 'On this page' })
    .getByRole('link', { name: 'Floe' })
    .click();
  await expect(page).toHaveURL(/\/trust#floe$/);
});

test('the headings of the docs are the header’s, and the site’s pages come out from under the name', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone has both in its menu');
  await page.goto('/docs/thaw/permissions');
  const tabs = page.getByRole('navigation', { name: 'Docs' });
  const site = page.getByRole('navigation', { name: 'Site' });
  const sidebar = page.locator('#nd-sidebar');
  await expect(sidebar.getByRole('link', { name: 'Getting started' })).toBeVisible();
  await tabs.getByRole('link', { name: 'Troubleshoot' }).click();
  await expect(page).toHaveURL(/\/docs\/thaw\/frequent-issues$/);
  await expect(sidebar.getByRole('link', { name: 'Reset or uninstall' })).toBeVisible();
  await expect(sidebar.getByRole('link', { name: 'Getting started' })).toHaveCount(0);

  await page.mouse.move(700, 500);
  await expect(site).toHaveCount(0);
  await page.getByRole('link', { name: 'Thaw, home' }).hover();
  await expect(site.getByRole('link', { name: 'Changelog' })).toBeVisible();
  // The way from the name down to the bar does not close it.
  await site.getByRole('link', { name: 'Floe' }).click();
  await expect(tabs.getByRole('link', { name: 'Use Floe' })).toBeVisible();

  // The same without a pointer.
  await page.mouse.move(700, 500);
  await expect(site).toHaveCount(0);
  await page.getByRole('button', { name: 'Pages of the site' }).focus();
  await page.keyboard.press('Enter');
  await expect(site.getByRole('link', { name: 'Roadmap' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(site).toHaveCount(0);
});

test('the pages a visitor moves between all answer', async ({ page }) => {
  for (const path of [
    '/',
    '/floe',
    '/floe/roadmap',
    '/floe/community',
    '/floe/verified',
    '/trust',
    '/for/calls',
    '/features',
    '/community',
    '/verified',
    '/roadmap',
    '/roadmap/thawui',
    '/built-with',
    '/faq',
    '/generate',
    '/docs/thaw',
    '/docs/thaw/getting-started',
    '/changelog',
    '/changelog/floe',
    '/docs/floe',
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1').first(), path).toBeVisible();
  }
  // An address that was moved still arrives.
  await page.goto('/docs/thaw/roadmap');
  await expect(page).toHaveURL(/\/roadmap$/);
  await page.goto('/docs/thaw/changelog/2.0.0');
  await expect(page).toHaveURL(/\/changelog\/2\.0\.0$/);
  // A release's address is its tag alone; the longer ones it had still arrive.
  await page.goto('/changelog/3.0.0/3.0.0-beta.2');
  await expect(page).toHaveURL(/\/changelog\/3\.0\.0-beta\.2$/);
  await page.goto('/docs/thaw/changelog/2.0.0/2.0.0-rc.3');
  await expect(page).toHaveURL(/\/changelog\/2\.0\.0-rc\.3$/);
});

test('the icon generator draws the cube and hands over a PNG', async ({ page }) => {
  await page.goto('/generate');
  const icon = page.getByRole('img', { name: /The icon/ });
  await expect(icon).toHaveAttribute('src', /^data:image\/svg\+xml/);
  await page.getByRole('button', { name: 'Sketch', pressed: false }).first().click();
  await expect(page.getByRole('button', { name: 'Chalk on a board' })).toBeVisible();
  await page.getByRole('button', { name: 'Papel picado', pressed: false }).first().click();
  await expect(page.getByRole('button', { name: 'Amber' })).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download PNG' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('thaw-icon-1024.png');
});

test('search finds a docs page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the sidebar that holds the search button is folded away on a phone');
  await page.goto('/docs/thaw');
  const dialog = page.getByRole('dialog');
  // A click before the page is running does nothing, on a busy machine.
  await expect(async () => {
    await page
      .getByRole('button', { name: /^Search/ })
      .first()
      .click({ timeout: 2000 });
    await expect(dialog).toBeVisible({ timeout: 2000 });
  }).toPass({ timeout: 20000 });
  // Not one of the suggestions the panel opens on, so finding it is the index answering.
  await dialog.getByRole('combobox').fill('URL schemes');
  await expect(dialog.getByRole('listbox').getByText('URL schemes').first()).toBeVisible();
});

test('the demo loads on a screen that can use it, and a phone gets a picture', async ({
  page,
  isMobile,
}) => {
  test.fixme(true, 'the demo is off on Thaw’s home page for now (app/(home)/page.tsx)');
  await page.goto('/');
  const frame = page.locator('.desktop-wallpaper');
  // The scripts fetched from here on, once the page's own have loaded. A line only the
  // demo says tells its code from a link's prefetched page.
  const fetched: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') fetched.push(request.url());
  });
  const demoCode = async () => {
    const sources = await Promise.all(
      fetched.map(async (url) => (await page.request.get(url)).text()),
    );
    return sources.filter((source) => source.includes('is not part of this demo')).length;
  };
  await frame.scrollIntoViewIfNeeded();
  if (isMobile) {
    await expect(frame.getByRole('img')).toBeVisible();
    // Given time to, it still fetches none of the demo's code.
    await page.waitForTimeout(1500);
    expect(await demoCode()).toBe(0);
    await expect(frame.getByRole('button')).toHaveCount(0);
  } else {
    await expect(frame.getByRole('button').first()).toBeVisible();
    // The same check finds the demo here, so it means something when it finds none.
    expect(await demoCode()).toBeGreaterThan(0);
    await expect(frame.getByRole('img', { name: /settings window/ })).toHaveCount(0);
  }
});

test('every response carries the security headers, and the policy blocks nothing the site needs', async ({
  page,
}) => {
  const blocked: string[] = [];
  await page.exposeFunction('blockedByPolicy', (what: string) => blocked.push(what));
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (event) =>
      // biome-ignore lint/suspicious/noExplicitAny: a function this test put on the page
      (window as any).blockedByPolicy(`${event.effectiveDirective} ${event.blockedURI}`),
    ),
  );
  for (const path of ['/', '/docs/thaw/getting-started', '/community']) {
    const response = await page.goto(path);
    const headers = response?.headers() ?? {};
    expect(headers['content-security-policy'], path).toContain("default-src 'self'");
    expect(headers['content-security-policy'], path).toContain("frame-ancestors 'none'");
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['x-frame-options'], path).toBe('DENY');
    expect(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy'], path).toContain('camera=()');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
  }
  expect(blocked).toEqual([]);
});

test('search engines and feed readers are told what they need', async ({ page, request }) => {
  await page.goto('/');
  // One address for the page, the app described, and the release feeds named.
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  const data = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
    (text) => JSON.parse(text),
  );
  const described = data.find((item) => item['@type'] === 'SoftwareApplication');
  expect(data.map((item) => item['@type'])).toEqual(['SoftwareApplication', 'WebSite', 'FAQPage']);
  expect(described.operatingSystem).toBe('macOS');
  expect(described.offers.price).toBe('0');
  await expect(page.locator('link[type="application/atom+xml"]')).toHaveCount(2);
  for (const path of ['/community', '/punkto', '/punkto/changelog']) {
    await page.goto(path);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${path}$`),
    );
  }

  const feed = await request.get('/feed/thaw.xml');
  expect(feed.headers()['content-type']).toContain('application/atom+xml');
  const text = await feed.text();
  expect(text).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
  expect(text.match(/<entry>/g)?.length).toBeGreaterThan(5);
  expect((await request.get('/manifest.webmanifest')).ok()).toBe(true);
  expect((await request.get('/privacy')).ok()).toBe(true);
});

test('the questions open one at a time, and search engines get the ones on the page', async ({
  page,
}) => {
  // The home page ends on the first of them, and leads to the rest.
  await page.goto('/');
  await expect(page.locator('.faq details')).toHaveCount(4);
  await page.getByRole('link', { name: /All \d+ questions/ }).click();
  await expect(page).toHaveURL(/\/faq$/);
  // None is open until one is asked for, and then only that one.
  const open = page.locator('.faq details[open]');
  await expect(open).toHaveCount(0);
  await page.getByText('Is Thaw free?').click();
  await expect(open).toHaveCount(1);
  await page.getByText('How do I uninstall it?').click();
  await expect(open).toHaveCount(1);
  await expect(open.locator('ol li')).toHaveCount(3);
  // Each question given to a search engine is one a visitor can read on the page.
  const questions = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
  );
  expect(questions['@type']).toBe('FAQPage');
  expect(questions.mainEntity.length).toBeGreaterThan(0);
  for (const { name } of questions.mainEntity) await expect(page.getByText(name)).toBeVisible();
});

test('an earlier release opens its notes under its line', async ({ page }) => {
  await page.goto('/changelog');
  const row = page.locator('li.release-entry').first();
  const toggle = row.getByRole('button').first();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  // Read from the release's own page, so it has that page's sections.
  await expect(row.locator('.release-notes')).not.toBeEmpty();
  await toggle.click();
  await expect(row.locator('.release-notes')).toHaveCount(0);
});

test('Floe’s page opens the demo on the launcher', async ({ page, isMobile }) => {
  await page.goto('/floe');
  await expect(page.locator('h1')).toHaveText('The open source launcher for macOS.');
  const frame = page.locator('.desktop-wallpaper');
  await frame.scrollIntoViewIfNeeded();
  if (isMobile) await expect(frame.getByRole('img', { name: /launcher/ })).toBeVisible();
  else await expect(frame.getByPlaceholder(/Search apps/)).toBeVisible();
});

test('Floe’s pages are under Floe’s own header', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the header’s links are in a menu on a phone');
  for (const path of ['/floe', '/floe/roadmap', '/floe/community', '/changelog/floe']) {
    await page.goto(path);
    const header = page.locator('header').first();
    await expect(header.getByRole('link', { name: 'Floe, home' }), path).toBeVisible();
    await expect(header.getByRole('link', { name: 'Roadmap' }), path).toHaveAttribute(
      'href',
      '/floe/roadmap',
    );
    await expect(header.getByRole('link', { name: 'Community' }), path).toHaveAttribute(
      'href',
      '/floe/community',
    );
  }
  // Each roadmap leads to the other's, as each changelog does.
  await page.goto('/floe/roadmap');
  await page
    .getByRole('navigation', { name: 'Whose roadmap' })
    .getByRole('link', { name: 'Thaw', exact: true })
    .click();
  await expect(page).toHaveURL(/\/roadmap$/);
  await expect(
    page.getByRole('navigation', { name: 'Whose roadmap' }).getByRole('link', { name: 'Floe' }),
  ).toHaveAttribute('href', '/floe/roadmap');
  await page
    .getByRole('navigation', { name: 'Whose roadmap' })
    .getByRole('link', { name: 'ThawUI' })
    .click();
  await expect(page).toHaveURL(/\/roadmap\/thawui$/);
  await expect(page.getByRole('link', { name: 'ThawUI' })).toHaveAttribute('aria-current', 'page');
  // The name in the header leads to its product's own page, and the last of the header's
  // links to the other product's.
  await page.goto('/changelog');
  const header = page.locator('header').first();
  await expect(header.getByRole('link', { name: 'Thaw, home' })).toHaveAttribute('href', '/');
  await header.getByRole('link', { name: 'Floe', exact: true }).click();
  await expect(page).toHaveURL(/\/floe$/);
  await expect(header.getByRole('link', { name: 'Floe, home' })).toHaveAttribute('href', '/floe');
  await header.getByRole('link', { name: 'Thaw', exact: true }).click();
  await expect(page).toHaveURL(/localhost:\d+\/$/);
});

// The papel picado is up through November 4, 2026, so these say when they are looking.
const inSeason = new Date(2026, 10, 2, 12);

test('the papel picado comes down after November 4, and the drawings come back', async ({
  page,
}) => {
  const fetched: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/papel-picado/')) fetched.push(request.url());
  });
  // The last minute of the 4th, and the first of the 5th.
  await page.clock.setFixedTime(new Date(2026, 10, 4, 23, 59));
  // The icon in characters is at the foot of the page that is not there, and nowhere else.
  await page.goto('/no-such-page');
  await expect(page.locator('.papel-picado')).toBeVisible();
  await expect(page.locator('.foot-icon canvas.ascii-cube')).toBeHidden();
  await page.goto('/');
  await expect(page.locator('.papel-picado')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.clock.setFixedTime(new Date(2026, 10, 5, 0, 1));
  await page.goto('about:blank');
  fetched.length = 0;
  await page.goto('/no-such-page');
  await expect(page.locator('.foot-icon canvas.ascii-cube')).toBeVisible();
  await expect(page.locator('.papel-picado')).toBeHidden();
  for (const path of ['/', '/floe']) {
    await page.goto(path);
    await expect(page.locator('.foot-melted')).toBeVisible();
    await expect(page.locator('.foot-icon')).toHaveCount(0);
    await expect(page.locator('.papel-picado')).toBeHidden();
    await expect(page.locator('.papel-strip')).toBeHidden();
    await expect(page.locator('.papel-banner')).toBeHidden();
    await page.locator('footer').last().scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
  }
  expect(fetched).toEqual([]);
});

test('the paper hangs again when its room changes width', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has one size of window');
  await page.clock.setFixedTime(inSeason);
  await page.setViewportSize({ width: 1400, height: 800 });
  await page.goto('/');
  const string = page.locator('.papel-strip canvas').first();
  const drawn = () => string.evaluate((canvas: HTMLCanvasElement) => canvas.width);
  await expect.poll(drawn).toBeGreaterThan(1200);
  const wide = await drawn();
  await page.setViewportSize({ width: 900, height: 800 });
  // Drawn for the new width, and not a wide picture squeezed into it.
  await expect.poll(drawn).toBeLessThan(wide * 0.75);
});

test('where the paper cannot hang, the sheet stays a picture and the strings stand aside', async ({
  page,
}) => {
  await page.clock.setFixedTime(inSeason);
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply: (real, canvas, args) =>
        args[0] === 'webgl2' ? null : Reflect.apply(real, canvas, args),
    });
  });
  await page.goto('/');
  await expect(page.locator('.papel-still')).toBeVisible();
  await expect(page.locator('.papel-strip')).toHaveCount(0);
  await page.locator('footer').last().scrollIntoViewIfNeeded();
  await expect(page.locator('.papel-banner')).toHaveCount(0);
});

test('with motion reduced the paper hangs still, and the close button is a stop on the keyboard', async ({
  page,
}) => {
  await page.clock.setFixedTime(inSeason);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const strip = page.locator('.papel-strip');
  await expect(strip.locator('canvas')).toHaveCount(2);
  await expect(strip.getByRole('img', { name: /papel picado/ })).toBeAttached();
  // However long it takes to settle, it does, and then nothing moves.
  await expect(async () => {
    const first = await strip.screenshot();
    await page.waitForTimeout(800);
    expect((await strip.screenshot()).equals(first)).toBe(true);
  }).toPass({ timeout: 20000 });
  // Tab order: the news line's link and close button come before the strip's.
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close the papel picado' })).toBeFocused();
});

test('on a phone a swipe scrolls past the paper, and holding it pulls it instead', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'phones only');
  await page.clock.setFixedTime(inSeason);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const sheet = page.locator('.papel-picado');
  await sheet.scrollIntoViewIfNeeded();
  await expect(sheet.locator('.papel-still')).toBeHidden();
  await page.waitForTimeout(3000);
  const box = await sheet.boundingBox();
  if (!box) throw new Error('no sheet');
  const x = box.x + box.width / 2;
  const y = box.y + box.height * 0.7;
  const start = await page.evaluate(() => window.scrollY);
  const finger = await page.context().newCDPSession(page);
  const touch = (type: string, at?: { x: number; y: number }) =>
    finger.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: at ? [at] : [],
    } as never);
  const before = await sheet.screenshot();
  await touch('touchStart', { x, y });
  await page.waitForTimeout(350);
  for (let i = 1; i <= 8; i++) await touch('touchMove', { x: x + i * 3, y: y + i * 6 });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.scrollY)).toBe(start);
  expect((await sheet.screenshot()).equals(before)).toBe(false);
  await touch('touchEnd');
  await touch('touchStart', { x, y });
  // The paper is at the foot of the page, so the only way to scroll is back up.
  for (let i = 1; i <= 10; i++) await touch('touchMove', { x, y: y + i * 22 });
  await touch('touchEnd');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(start - 20);
  const close = await page.getByRole('button', { name: 'Close the papel picado' }).boundingBox();
  await page.evaluate(() => window.scrollTo(0, 0));
  expect(close?.width).toBeGreaterThanOrEqual(44);
});

test('when the graphics are taken away the picture comes back, and then the paper', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the same on either');
  await page.clock.setFixedTime(inSeason);
  await page.goto('/');
  const still = page.locator('.papel-still');
  await expect(still).toBeHidden();
  const lose = (how: 'loseContext' | 'restoreContext') =>
    page
      .locator('.papel-picado canvas')
      .first()
      .evaluate((canvas: HTMLCanvasElement, how) => {
        const keep = window as unknown as { lostExtension?: WEBGL_lose_context | null };
        keep.lostExtension ??= canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context');
        keep.lostExtension?.[how]();
      }, how);
  await lose('loseContext');
  await expect(still).toBeVisible();
  await lose('restoreContext');
  await expect(still).toBeHidden();
});

test('the paper sheet is one size on a short window and a tall one', async ({ page, isMobile }) => {
  await page.clock.setFixedTime(inSeason);
  test.skip(isMobile, 'a phone has one size of window');
  // The drawing over the headline once gave up height on a short window.
  for (const path of ['/', '/floe']) {
    const heights: number[] = [];
    for (const height of [620, 900]) {
      await page.setViewportSize({ width: 1280, height });
      await page.goto(path);
      const sheet = page.locator('.papel-picado');
      await expect.poll(async () => (await sheet.boundingBox())?.height ?? 0).toBeGreaterThan(200);
      heights.push(Math.round((await sheet.boundingBox())?.height ?? 0));
    }
    expect(heights[0]).toBe(heights[1]);
    // The canvas takes over from the picture.
    await expect(page.locator('.papel-still')).toBeHidden();
  }
});

test('a sheet can be pulled, and the headline stays where it was', async ({ page, isMobile }) => {
  await page.clock.setFixedTime(inSeason);
  test.skip(isMobile, 'a finger on a phone is tried by hand');
  for (const path of ['/', '/floe']) {
    await page.goto(path);
    await expect(page.locator('.papel-still')).toBeHidden();
    await page.locator('.papel-picado').scrollIntoViewIfNeeded();
    const headline = await page.locator('h1').boundingBox();
    const box = await page.locator('.papel-picado').boundingBox();
    if (!box) throw new Error('no sheet');
    await page.mouse.move(box.x + box.width / 2 - 60, box.y + box.height * 0.8);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 100, box.y + box.height * 1.3, { steps: 8 });
    await page.mouse.up();
    expect(await page.locator('h1').boundingBox()).toEqual(headline);
  }
});

test('the short string is real paper, over a product’s own page, and stays closed once closed', async ({
  page,
}) => {
  await page.clock.setFixedTime(inSeason);
  for (const path of ['/', '/floe']) {
    await page.goto(path);
    await expect(page.locator('.papel-strip canvas')).toHaveCount(2);
    await expect(page.locator('.papel-strip img')).toHaveCount(0);
  }
  for (const path of ['/community', '/docs/thaw']) {
    await page.goto(path);
    await expect(page.locator('.papel-strip')).toHaveCount(0);
  }
  await page.goto('/');
  await page.getByRole('button', { name: 'Close the papel picado' }).click();
  await expect(page.locator('.papel-strip')).toBeHidden();
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.papel-strip')).toBeHidden();
});

test('the news says Thaw 3 is out, over Thaw’s and Floe’s pages, and stays closed once closed', async ({
  page,
}) => {
  for (const path of ['/', '/floe']) {
    await page.goto(path);
    await expect(page.locator('.site-news')).toContainText('Thaw 3 is out.');
  }
  await page.goto('/docs/thaw');
  await expect(page.locator('.site-news')).toHaveCount(0);
  await page.goto('/');
  await page.locator('.site-news').getByRole('link', { name: 'What’s new' }).click();
  await expect(page).toHaveURL(/\/changelog\/3\.0\.0$/);
  await page.goto('/');
  await page.getByRole('button', { name: 'Close the news about Thaw 3' }).click();
  await expect(page.locator('.site-news')).toHaveCount(0);
  // Floe's pages are another layout, reached without a reload.
  await page.locator('a[href="/floe"]:visible').first().click();
  await expect(page).toHaveURL(/\/floe$/);
  await expect(page.locator('.site-news')).toBeHidden();
  await page.reload();
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.site-news')).toBeHidden();
});

test('Christmas runs from December 12 to January 6, with snow round each icon that takes no clicks', async ({
  page,
}) => {
  const root = page.locator('html');
  const snow = page.locator('canvas.snowfall');
  // The last minute before it, the first of it, the last of it and the first after.
  for (const [at, on] of [
    [new Date(2026, 11, 11, 23, 59), false],
    [new Date(2026, 11, 12, 0, 1), true],
    [new Date(2027, 0, 6, 23, 59), true],
    [new Date(2027, 0, 7, 0, 1), false],
  ] as const) {
    await page.clock.setFixedTime(at);
    await page.goto('/');
    await expect(page.locator('.foot-melted')).toBeVisible();
    if (on) {
      await expect(root).toHaveAttribute('data-christmas', '');
      await expect(snow).toBeVisible();
    } else {
      await expect(root).not.toHaveAttribute('data-christmas');
      await expect(snow).toHaveCount(0);
    }
  }
  // Any day, when asked for, and on Floe's page as on Thaw's.
  await page.goto('/floe?season=christmas');
  await expect(root).toHaveAttribute('data-christmas', '');
  await expect(snow).toBeVisible();
  // The browser's bars match the page.
  const bars = await page
    .locator('meta[name="theme-color"]')
    .evaluateAll((metas) => metas.map((meta) => meta.getAttribute('content')));
  expect(bars.slice(0, 2).sort()).toEqual(['#0a120e', '#fcfaf5']);
  // The snow lies over the icon, and a point on the icon is still the icon's.
  await page.goto('/no-such-page?season=christmas');
  await page.locator('.foot-icon canvas.ascii-cube').scrollIntoViewIfNeeded();
  const box = await page.locator('.foot-icon canvas.ascii-cube').boundingBox();
  if (!box) throw new Error('no icon');
  const hit = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x, y)?.classList.contains('ascii-cube'),
    [box.x + box.width / 2, box.y + box.height / 2],
  );
  expect(hit).toBe(true);
});

test('at Christmas Punkto’s page keeps its own bars, opened directly or reached from Thaw’s', async ({
  page,
  isMobile,
}) => {
  const bars = () =>
    page
      .locator('meta[name="theme-color"]')
      .evaluateAll((metas) => metas.map((meta) => meta.getAttribute('content')).sort());
  await page.goto('/punkto?season=christmas');
  await expect(page.locator('html')).toHaveAttribute('data-christmas', '');
  await expect.poll(bars).toEqual(['#08090a', '#f7f7f4']);
  test.skip(isMobile, 'the header folds its links away on a phone');
  await page.goto('/?season=christmas');
  await expect.poll(bars).toContain('#fcfaf5');
  await page.locator('header').first().getByRole('link', { name: 'Punkto', exact: true }).click();
  await expect(page).toHaveURL(/\/punkto$/);
  await expect.poll(bars).toEqual(['#08090a', '#f7f7f4']);
  await page.goBack();
  await expect.poll(bars).toContain('#fcfaf5');
});

test('Punkto’s dot hides Thaw, Floe and Droppy, and its panel works by pointer and keyboard', async ({
  page,
  isMobile,
}) => {
  await page.goto('/punkto');
  const dot = page.getByRole('button', { name: /^Punkto:/ });
  const hidden = page.locator('figure span[inert]');
  await expect(hidden).toHaveCount(3);
  await dot.click();
  await expect(hidden).toHaveCount(0);
  const caption = page.locator('figcaption button');
  await caption.click();
  const panel = page.getByRole('dialog', { name: 'Punkto' });
  await expect(panel).toBeVisible();
  // On a phone the open panel covers the caption.
  if (isMobile) await page.keyboard.press('Escape');
  else await caption.click();
  await expect(panel).toBeHidden();
  await caption.click();
  // Settings is a page in place of the lists, as in the app.
  const settings = panel.getByRole('button', { name: 'Settings', exact: true });
  await settings.click();
  await expect(panel.getByRole('region', { name: 'Visible' })).toHaveCount(0);
  const native = panel.getByRole('radio', { name: 'Native' });
  await native.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(panel.getByRole('radio', { name: 'Full' })).toBeFocused();
  await expect(panel.getByRole('radio', { name: 'Full' })).toHaveAttribute('aria-checked', 'true');
  await panel.getByRole('button', { name: 'Check for Updates…' }).click();
  await expect(panel.getByRole('status')).toContainText('up to date');
  // Escape goes back to the lists first, then closes.
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(dot).toBeFocused();
});

test('with the Punkto Bar on, Punkto’s dot lists the hidden apps below the bar instead', async ({
  page,
}) => {
  await page.goto('/punkto');
  const dot = page.getByRole('button', { name: /^Punkto:/ });
  await page.locator('figcaption button').click();
  const panel = page.getByRole('dialog', { name: 'Punkto' });
  await panel.getByRole('button', { name: 'Settings', exact: true }).click();
  await panel.getByRole('switch', { name: 'Punkto Bar' }).click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await dot.click();
  const bar = page.getByRole('toolbar', { name: 'Punkto Bar' });
  await expect(bar.getByRole('button')).toHaveCount(3);
  // The apps stay hidden on the menu bar.
  await expect(page.locator('figure span[inert]')).toHaveCount(3);
  await bar.getByRole('button', { name: 'Open Floe' }).click();
  await expect(bar).toHaveCount(0);
  // The dot opens the bar in the panel's place, never beside it.
  await page.locator('figcaption button').click();
  await expect(panel).toBeVisible();
  await dot.click();
  await expect(panel).toBeHidden();
  await expect(bar).toBeVisible();
  await page.keyboard.press('Escape');
  // With every app hidden the bar is at its widest, and it stays inside the demo.
  await page.locator('figcaption button').click();
  for (const name of ['WiFi', 'Control Center', 'Clock']) {
    await panel.getByRole('button', { name: `Hide ${name}` }).click();
  }
  await page.keyboard.press('Escape');
  await dot.click();
  await expect(bar.getByRole('button')).toHaveCount(6);
  const frame = await page.locator('figure').boundingBox();
  const box = await bar.boundingBox();
  expect(box && frame && box.x >= frame.x && box.x + box.width <= frame.x + frame.width).toBe(true);
});

test('the strings follow the pattern, and the footer’s is fetched only when it is near', async ({
  page,
  isMobile,
}) => {
  await page.clock.setFixedTime(inSeason);
  const fetched: string[] = [];
  page.on('request', (request) => {
    const name = /\/papel-picado\/(small-)?([a-z]+)\.svg/.exec(request.url());
    if (name) fetched.push(`${name[1] ?? ''}${name[2]}`);
  });
  await page.goto('/');
  await expect(page.locator('.papel-strip canvas')).toHaveCount(2);
  // The short string: its three marks, and traditional ones that do not come round twice.
  for (const mark of ['small-floe', 'small-cube', 'small-droppy']) {
    await expect.poll(() => fetched).toContain(mark);
  }
  await page.waitForTimeout(300);
  const traditional = fetched.filter(
    (name) => name.startsWith('small-') && !/floe|cube|droppy/.test(name),
  );
  expect(traditional.length).toBeGreaterThanOrEqual(2);
  expect(new Set(traditional).size).toBe(traditional.length);
  // No skulls, and nothing of the footer's yet.
  expect(fetched.filter((name) => !name.startsWith('small-'))).toEqual([]);
  const room = await page.locator('.papel-banner').boundingBox();
  await page.locator('.papel-banner').scrollIntoViewIfNeeded();
  await expect(page.locator('.papel-banner canvas')).toHaveCount(2);
  const full = () => fetched.filter((name) => !name.startsWith('small-'));
  await expect.poll(() => full().length).toBeGreaterThan(0);
  await expect.poll(() => full().length).toBe(isMobile ? 3 : 7);
  for (const mark of ['floe', 'cube', 'droppy']) expect(full()).toContain(mark);
  // Its room was kept, so nothing moved when it arrived.
  expect((await page.locator('.papel-banner').boundingBox())?.height).toBe(room?.height);
});

test('the page that is not there has the wordmark and one conure, and other pages have neither', async ({
  page,
}) => {
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'There is no page at this address.',
  );
  await expect(page.locator('.footer-art canvas.footer-wordmark')).toBeVisible();
  await expect(page.locator('.footer-conure')).toHaveCount(1);
  for (const path of ['/', '/faq', '/floe']) {
    await page.goto(path);
    await expect(page.locator('footer').last()).toBeVisible();
    await expect(page.locator('.footer-art')).toHaveCount(0);
  }
});

test('the conure can be given a hat', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/no-such-page?conure-hat=sheriff');
  // Standing, the bird's crown is on the fifth row, so anything above that is the hat.
  const hat = () =>
    page.locator('canvas.footer-conure').evaluate((canvas: HTMLCanvasElement) => {
      const pixels = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, 4).data ?? [];
      return pixels.some((value, index) => index % 4 === 3 && value > 0);
    });
  await expect.poll(hat).toBe(true);
});

test('the wordmark’s band keeps growing with a wide window', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone is never this wide');
  // A limit on it once squeezed the words on a wide window and cut their tops off.
  await page.setViewportSize({ width: 2560, height: 1200 });
  await page.goto('/no-such-page');
  // A quarter of the window's width, near enough: the limit was 480 pixels.
  const band = await page.locator('.footer-art').boundingBox();
  expect(band?.height).toBeGreaterThan(650);
});

test('the tab shows the papel picado icons until November 4, also after moving page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'the header’s links are in a menu on a phone');
  await page.clock.setFixedTime(inSeason);
  // The last one is the one a browser uses.
  const icon = page.locator('link[rel="icon"]').last();
  await page.goto('/');
  await expect(icon).toHaveAttribute('href', '/icons/thaw-papel-96.png');
  await page.locator('header').first().getByRole('link', { name: 'Floe', exact: true }).click();
  await expect(page).toHaveURL(/\/floe$/);
  await expect(icon).toHaveAttribute('href', '/icons/floe-papel-96.png');
});

test('the tab shows Floe’s icon on Floe’s pages and Thaw’s on the rest', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 10, 5, 9));
  const icon = page.locator('link[rel="icon"]');
  for (const path of [
    '/floe',
    '/floe/roadmap',
    '/floe/community',
    '/changelog/floe',
    '/docs/floe',
  ]) {
    await page.goto(path);
    await expect(icon).toHaveAttribute('href', /\/icons\/floe-96\.png/);
  }
  for (const path of ['/', '/docs/thaw']) {
    await page.goto(path);
    await expect(icon).toHaveAttribute('href', /\/icon\.png/);
  }
});

test('llms.txt says what Thaw and Floe are, and every page it names answers', async ({
  request,
}) => {
  const text = await (await request.get('/llms.txt')).text();
  expect(text).toMatch(/^# Thaw\n\n> Thaw is /);
  // A heading always has pages under it.
  expect(text).not.toMatch(/^## .+\n\n(?!- )/m);
  const paths = [...text.matchAll(/\]\((https?:\/\/[^)]+)\)/g)].map(
    ([, url]) => new URL(url).pathname,
  );
  expect(paths).toEqual(
    expect.arrayContaining(['/', '/faq', '/floe', '/docs/thaw/getting-started']),
  );
  for (const path of paths) expect((await request.get(path)).status(), path).toBe(200);
});

test('AI tools get each page as Markdown, a Markdown not-found, and a skill', async ({
  request,
}) => {
  const markdown = { headers: { Accept: 'text/markdown' } };
  for (const path of [
    '/',
    '/floe',
    '/faq',
    '/roadmap',
    '/privacy',
    '/community',
    '/floe/community',
    '/floe/verified',
    '/verified',
    '/trust',
    '/for/calls',
    '/built-with',
    '/changelog/2.1.0',
  ]) {
    const response = await request.get(path, markdown);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type'], path).toContain('text/markdown');
    expect(response.headers().vary, path).toContain('Accept');
    expect(Number(response.headers()['x-markdown-tokens']), path).toBeGreaterThan(0);
    expect(await response.text(), path).toMatch(/^# /);
  }
  expect((await request.get('/index.md')).headers()['content-type']).toContain('text/markdown');
  // An address with no page says so, in Markdown.
  const missing = await request.get('/no-such-page', markdown);
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain('/llms.txt');

  const home = await request.get('/');
  expect(home.headers().link).toContain('rel="describedby"');
  expect(await (await request.get('/robots.txt')).text()).toContain('Content-Signal:');

  // Each skill is where the index says, and is what its digest says.
  const index = await (await request.get('/.well-known/agent-skills/index.json')).json();
  expect(index.skills.map((skill: { name: string }) => skill.name)).toEqual([
    'install-thaw',
    'troubleshoot-thaw',
    'thaw-url-scheme',
  ]);
  for (const skill of index.skills) {
    const body = await (await request.get(new URL(skill.url).pathname)).text();
    expect(body, skill.name).toContain(`name: ${skill.name}`);
    // A description is quoted, so YAML reads one with a colon in it.
    expect(body, skill.name).toContain(`description: ${JSON.stringify(skill.description)}`);
    const digest = createHash('sha256').update(body).digest('hex');
    expect(skill.digest, skill.name).toBe(`sha256:${digest}`);
  }
  expect(await (await request.get('/llms-full.txt')).text()).toContain('# Built with');
});

test('the search API is described, and says what went wrong in JSON', async ({ request }) => {
  const found = await request.get('/api/search?query=permissions&limit=3');
  expect(found.ok()).toBe(true);
  const results = await found.json();
  expect(results.length).toBeGreaterThan(0);
  expect(results.length).toBeLessThanOrEqual(3);

  for (const [path, status, code] of [
    ['/api/search', 400, 'missing_query'],
    ['/api/search?query=x&limit=0', 400, 'invalid_limit'],
    ['/api/nothing-here', 404, 'not_found'],
  ] as const) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(status);
    expect(response.headers()['content-type'], path).toContain('application/problem+json');
    const problem = await response.json();
    expect(problem.code, path).toBe(code);
    expect(problem.resolution, path).toBeTruthy();
  }
  expect((await request.post('/api/search')).status()).toBe(405);

  const spec = await (await request.get('/openapi.json')).json();
  expect(spec.paths['/api/search'].get.operationId).toBe('searchDocs');
  const catalog = await request.get('/.well-known/api-catalog');
  expect(catalog.headers()['content-type']).toContain('application/linkset+json');
  expect((await catalog.json()).linkset[0]['service-desc'][0].href).toContain('/openapi.json');
  const ard = await (await request.get('/.well-known/ard.json')).json();
  expect(ard.entries.map((entry: { identifier: string }) => entry.identifier)).toContain(
    'urn:air:localhost:api:search',
  );
});

test('the community page shows where people are on a globe, and on the flat map without WebGL', async ({
  page,
}) => {
  await page.goto('/community');
  const globe = page.getByRole('img', { name: /^A world with \d+ countries lit/ });
  await expect(globe).toBeVisible();
  await expect(globe).toHaveJSProperty('tagName', 'CANVAS');
  // The view switch still changes what it counts.
  await page.getByRole('button', { name: 'Pull requests' }).click();
  await expect(page.getByText('Share of the pull requests from people')).toBeVisible();

  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.reload();
  const map = page.getByRole('img', { name: /^A world with \d+ countries lit/ });
  await expect(map).toHaveJSProperty('tagName', 'svg');
});

test('the demo’s Thaw window switches page tabs, picks pills, and toggles reveal ways', async ({
  page,
  isMobile,
}) => {
  test.fixme(true, 'the demo is off on Thaw’s home page for now (app/(home)/page.tsx)');
  test.skip(isMobile, 'a phone gets a picture of the demo');
  await page.goto('/#try');
  const window = page.locator('.thaw-window');
  await window
    .locator('.thaw-sidebar')
    .getByRole('button', { name: 'Layout', exact: true })
    .click();

  // The page's tabs: one chosen, the arrows move along them, and the page follows.
  const tabs = window.getByRole('tablist', { name: 'Layout sections' });
  await expect(tabs.getByRole('tab', { name: 'Options' })).toHaveAttribute('aria-selected', 'true');
  await tabs.getByRole('tab', { name: 'Options' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: 'Groups' })).toHaveAttribute('aria-selected', 'true');
  await expect(window.getByText('No item groups.', { exact: false })).toBeVisible();
  await tabs.getByRole('tab', { name: 'Options' }).click();

  // A pill choice: one checked at a time.
  const arrangement = window.getByRole('radiogroup', { name: 'Item arrangement' });
  await arrangement.getByRole('radio', { name: 'Manual' }).click();
  await expect(arrangement.getByRole('radio', { name: 'Manual' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(arrangement.getByRole('radio', { name: 'Automatic' })).toHaveAttribute(
    'aria-checked',
    'false',
  );

  // Click, Hover and Scroll are a native segmented control: each one toggles on its own.
  await window
    .locator('.thaw-sidebar')
    .getByRole('button', { name: 'Visibility', exact: true })
    .click();
  const hover = window.getByRole('button', { name: 'Hover', exact: true });
  await expect(hover).toHaveAttribute('aria-pressed', 'false');
  await hover.click();
  await expect(hover).toHaveAttribute('aria-pressed', 'true');
  await expect(window.getByRole('button', { name: 'Click', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test.describe('the shooting gallery on the page that is not there', () => {
  const gallery = (page: Page) => page.getByRole('dialog', { name: 'Shooting gallery' });

  // With reduced motion the bird sits still on the ampersand, so it can be clicked, once
  // the wordmark has said where the ampersand is.
  async function atTheWordmark(page: Page) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/no-such-page');
    await page.locator('.footer-art').scrollIntoViewIfNeeded();
    await expect(page.locator('.footer-conure')).toBeVisible();
    await expect
      .poll(() =>
        page.locator('.footer-art').evaluate((art) => art.style.getPropertyValue('--perch-x')),
      )
      .not.toBe('');
  }
  async function touchTheBird(page: Page) {
    const box = await page.locator('.footer-conure').boundingBox();
    if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }

  test('three touches open it, it waits for Start, and a hit scores', async ({ page }) => {
    await atTheWordmark(page);
    await touchTheBird(page);
    await touchTheBird(page);
    await expect(gallery(page)).toHaveCount(0);
    await touchTheBird(page);
    const start = page.getByRole('button', { name: 'Start' });
    await expect(start).toBeFocused();
    await expect(page.locator('.footer-shootout-target')).toHaveCount(0);
    await start.click();
    const target = page.locator('.footer-shootout-target').first();
    await target.waitFor();
    await target.dispatchEvent('pointerdown');
    await expect(page.locator('.footer-shootout-board')).toContainText('1 point');
    // The arrows bring up the sights to aim with.
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.footer-shootout-sights')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(gallery(page)).toHaveCount(0);
  });

  test('the keyboard can get there, and comes back to where it was', async ({ page }) => {
    await atTheWordmark(page);
    await page.getByRole('button', { name: 'Wave at the conure' }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Wave again' }).press('Enter');
    await page.getByRole('button', { name: 'Open the shooting gallery' }).press('Enter');
    await page.getByRole('button', { name: 'Start' }).press('Enter');
    await expect(gallery(page)).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Open the shooting gallery' })).toBeFocused();
  });

  test('six shots empty the revolver, and it fills itself again', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('conure-shootout-found', '1'));
    await atTheWordmark(page);
    await touchTheBird(page);
    await page.getByRole('button', { name: 'Start' }).press('Enter');
    await expect(page.getByRole('img', { name: '6 shots left' })).toBeVisible();
    for (let shot = 0; shot < 6; shot++) await page.keyboard.press('1');
    await expect(page.getByRole('img', { name: 'Reloading' })).toBeVisible();
    await expect(page.getByRole('img', { name: '6 shots left' })).toBeVisible();
  });

  test('scrolling away stops the clock', async ({ page }) => {
    // Someone who has been here before, for whom one touch is enough.
    await page.addInitScript(() => localStorage.setItem('conure-shootout-found', '1'));
    await atTheWordmark(page);
    await touchTheBird(page);
    await page.getByRole('button', { name: 'Start' }).click();
    await page.setViewportSize({ width: 390, height: 300 });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(
      page.getByRole('button', { name: 'Carry on', includeHidden: true }),
    ).toBeAttached();
  });

  test('a phone gets three places and a Stop a finger can press', async ({ page }, info) => {
    test.skip(info.project.name !== 'phone', 'phones only');
    await atTheWordmark(page);
    await touchTheBird(page);
    await touchTheBird(page);
    await touchTheBird(page);
    await page.getByRole('button', { name: 'Start' }).click();
    await expect(page.locator('.footer-shootout-cover')).toHaveCount(3);
    const stop = await page.getByRole('button', { name: 'Stop' }).boundingBox();
    expect(stop?.height).toBeGreaterThanOrEqual(44);
    expect(stop?.width).toBeGreaterThanOrEqual(44);
  });
});
