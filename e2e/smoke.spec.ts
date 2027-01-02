import { createHash } from 'node:crypto';
import { expect, type Page, test } from '@playwright/test';
import thawCommunity from '../lib/community.json';
import floeCommunity from '../lib/floe-community.json';

// On Thaw's home a wide window has the Mac's menu bar where the site's header is, until the
// page is scrolled or a pointer rests at the top edge. This brings the header out as a
// visitor with a mouse would, and does nothing where the header is already there.
async function bringHeaderOut(page: Page) {
  const cover = page.locator('.home-cover[data-bar="true"]');
  const hidden = await page.evaluate(
    () => matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine)').matches,
  );
  if (!hidden || (await cover.count()) === 0) return;
  await page.mouse.move(640, 4);
  await expect(cover).toHaveAttribute('data-head', 'in');
  await expect(page.locator('#nd-nav')).toBeInViewport({ ratio: 1 });
}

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

test('the docs’ front page lists both products’ docs and opens the search', async ({
  page,
  request,
}) => {
  await page.goto('/docs');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('The docs for Thaw and Floe.');
  const main = page.locator('main');
  // Each heading of a sidebar is a group here, with its pages under it, one product at a time.
  const group = (name: string) => main.getByRole('heading', { level: 3, name, exact: true });
  await expect(group('Get started')).toBeVisible();
  await expect(group('Troubleshoot')).toBeVisible();
  await expect(group('Use Floe')).toBeHidden();
  // Another product's takes their place, and the page stays where it is.
  const tabs = main.getByRole('navigation', { name: 'Products' });
  await tabs.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await tabs.getByRole('link', { name: 'Floe', exact: true }).click();
  await expect(group('Use Floe')).toBeVisible();
  await expect(group('Get started')).toBeHidden();
  await expect(page).toHaveURL(/\/docs#floe$/);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await tabs.getByRole('link', { name: 'More', exact: true }).click();
  await expect(group('Changelogs')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  for (const href of ['/docs/thaw', '/docs/floe', '/docs/thaw/permissions', '/docs/floe/compat']) {
    await expect(main.locator(`a[href="${href}"]`)).toHaveCount(1);
  }
  // Every page it names answers.
  const hrefs = await main
    .locator('a[href^="/"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') as string));
  expect(hrefs.length).toBeGreaterThan(40);
  for (const href of new Set(hrefs)) {
    expect((await request.get(href)).status(), href).toBe(200);
  }

  await main.getByRole('button', { name: /Search the docs/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');

  await page
    .locator('footer')
    .last()
    .getByRole('link', { name: 'All docs' })
    .scrollIntoViewIfNeeded();
  // It has a Markdown form, as the site's other pages do.
  const markdown = await request.get('/docs', { headers: { accept: 'text/markdown' } });
  expect(markdown.headers()['content-type']).toContain('text/markdown');
  expect(await markdown.text()).toContain('/docs/floe/limitations');
  expect((await request.get('/docs.md')).status()).toBe(200);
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

test('the demo has Thaw’s choice of Simple or All Settings over it, and Punkto under it', async ({
  page,
  isMobile,
}) => {
  await page.goto('/#try');
  const section = page.locator('section').filter({ has: page.locator('#try') });
  await expect(section.getByRole('link', { name: 'Punkto' })).toHaveAttribute('href', '/punkto');
  await expect(section).toContainText('Too complex?');
  // A phone has a picture of the demo, and nothing to choose in it.
  test.skip(isMobile, 'the demo is a picture on a phone');
  const simple = section.getByRole('button', { name: 'Simple', exact: true });
  const all = section.getByRole('button', { name: 'All Settings', exact: true }).first();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await simple.click();
  // The window's own way back changes the choice over it as well.
  const back = section.locator('.thaw-all-settings');
  await expect(back).toBeVisible();
  await back.click();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(back).toHaveCount(0);
});

test('the notch shows the hidden items in the Thaw Bar, or in Droppy’s panel', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const scene = page
    .getByRole('region', { name: 'Features' })
    .locator('.home-scene')
    .filter({ has: page.getByRole('heading', { name: 'Made for the notch', exact: true }) });
  const notch = scene.locator('.droppy-notch');
  const thawBar = scene.locator('.home-scene-bar > .menu-glass');
  await scene.locator('.home-scene-piece').evaluate((piece) => piece.scrollIntoView());
  await expect(thawBar).toHaveAttribute('aria-hidden', 'false');
  await expect(notch).not.toHaveAttribute('data-open', 'items');
  // A hidden app with something unread has its badge in the Thaw Bar, and a dot on Thaw's icon.
  await expect(thawBar.locator('.bar-badge')).toHaveText('2');
  await expect(scene.locator('[data-id="thaw"] .bar-badge-dot')).toHaveCount(1);

  // Kept in the menu bar itself, they are on the left after the app's name, badge and all.
  await scene.getByRole('button', { name: 'On the left' }).click();
  const kept = scene.locator('[data-section="kept"]');
  await expect(kept.locator('.bar-item')).toHaveCount(await thawBar.locator('.bar-item').count());
  await expect(kept.locator('.bar-badge')).toHaveText('2');
  await expect(thawBar).toHaveAttribute('aria-hidden', 'true');

  // The same items, in the notch and no longer under the bar.
  await scene.getByRole('button', { name: 'With Droppy' }).click();
  await expect(notch).toHaveAttribute('data-open', 'items');
  await expect(notch).toContainText('Thaw Items');
  await expect(notch.locator('.bar-item')).toHaveCount(await thawBar.locator('.bar-item').count());
  await expect(thawBar).toHaveAttribute('aria-hidden', 'true');

  // The open panel leaves the choice in reach.
  await expect
    .poll(async () => {
      const panel = await notch.boundingBox();
      const choice = await scene.locator('.home-notch-choice fieldset').boundingBox();
      if (!panel || !choice) return true;
      const apart =
        choice.x + choice.width <= panel.x ||
        choice.x >= panel.x + panel.width ||
        choice.y >= panel.y + panel.height;
      return !apart;
    })
    .toBe(false);

  await scene.getByRole('button', { name: 'Thaw Bar' }).click();
  await expect(scene.locator('[data-section="kept"]')).toHaveCount(0);
  await expect(thawBar).toHaveAttribute('aria-hidden', 'false');
  await expect(notch).not.toHaveAttribute('data-open', 'items');
});

test('the home credits its people: five counts over every contributor’s face', async ({ page }) => {
  await page.goto('/');
  const people = page.locator('.home-people');
  await expect(people.locator('.home-figures li')).toHaveCount(5);
  await expect(people.locator('.home-figures')).toContainText('translators');
  await expect(people.locator('.home-figures')).toContainText('languages');
  const contributors = people.getByRole('link', { name: /^\d+ contributors$/ });
  await expect(contributors).toHaveAttribute('href', '/community#contributors');
  // Translators have no pictures, so they are a count and not a row.
  await expect(people.locator('.home-faces')).toHaveCount(1);
  // Everyone is there, on the rows they take, and nobody is left to a number.
  const said = Number.parseInt((await contributors.getAttribute('aria-label')) ?? '', 10);
  await expect(contributors.locator('img')).toHaveCount(said);
  await expect(contributors.locator('.home-face-rest')).toHaveCount(0);
  const tops = await contributors
    .locator('img')
    .evaluateAll((faces) => faces.map((face) => Math.round(face.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBeGreaterThan(1);
  // The switch over the demo is a capsule, as what is chosen is everywhere else.
  const chosen = page.getByRole('button', { name: 'All Settings' });
  if (await chosen.isVisible()) await expect(chosen).toHaveCSS('border-radius', '999px');
  // A notice is no backing: Product Hunt ends the programmes' row, apart from their logos.
  const backed = page
    .locator('.home-said ul')
    .filter({ has: page.getByRole('link', { name: 'Built with' }) });
  await expect(backed.getByRole('link', { name: 'Featured on Product Hunt' })).toBeVisible();
  // Verified values are read at once, with the ways further in beside the heading.
  const verified = page.locator('.home-said .home-verified');
  await expect(verified.getByRole('heading', { level: 2 })).toContainText(
    'Privacy only works if the security around it does.',
  );
  // Their bars fill the first time the values are well inside the window.
  await verified
    .locator('.verified-values')
    .evaluate((values) => values.scrollIntoView({ block: 'center' }));
  await expect(verified.locator('.crossed li').first()).toContainText(/Level \d/);
  await expect(verified.locator('.verified-values')).not.toHaveAttribute('data-wait', '');
  const heading = await verified.locator('h2').boundingBox();
  const way = await verified.getByRole('link', { name: 'What does this mean?' }).boundingBox();
  expect(heading && way && way.y < heading.y + heading.height + 60).toBe(true);
});

test('the home says what Thaw costs on orange, under a bar that Thaw tidies once', async ({
  page,
}) => {
  await page.goto('/');
  const poster = page.locator('.home-manifesto');
  await expect(poster.getByRole('heading', { level: 2 })).toHaveText(
    'You bought the Mac.Why rent the menu bar?',
  );
  await expect(poster).toContainText(/\d+ features\. \$0\./);
  await expect(poster).toContainText('Introducing Thaw Pro. It’s just Thaw.');
  await expect(poster).toContainText('Some of them say so.');
  // The joke and the last sentence are asides, in regular and upright: the face has no italic.
  for (const aside of ['Introducing Thaw Pro. It’s just Thaw.', 'Some of them say so.']) {
    await expect(poster.getByText(aside)).toHaveCSS('font-weight', '400');
    await expect(poster.getByText(aside)).toHaveCSS('font-style', 'normal');
  }
  await expect(poster.getByRole('link', { name: /^\d+ features\.$/ })).toHaveAttribute(
    'href',
    '/features',
  );
  await expect(
    poster.getByRole('link', { name: 'No account. No licence key. No device ID.' }),
  ).toHaveAttribute('href', '/trust');
  // It is said before the credits, which no longer repeat it.
  await expect(page.locator('.home-manifesto + .home-said')).toHaveCount(1);
  await expect(page.locator('.home-said')).not.toContainText('No account');
  // The labels wait to be seen, go into the dot, and stay away until the dot is pressed.
  const bar = poster.locator('.manifesto-bar');
  const labels = bar.locator('.manifesto-nag');
  await expect(labels).toHaveText(['Upgrade to Pro', 'Trial expired', 'Subscribe']);
  // A screen reader is not read them as if they were Thaw's, shown or put away.
  for (const label of await labels.all())
    await expect(label).toHaveAttribute('aria-hidden', 'true');
  await expect(poster.getByRole('button')).toHaveCount(1);
  // They wait for the headline and not for the bar, which is seen first.
  await bar.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
  await page.waitForTimeout(1500);
  await expect(bar).toHaveAttribute('data-state', 'waiting');
  await poster
    .getByRole('heading', { level: 2 })
    .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(bar).toHaveAttribute('data-state', 'clean');
  await expect(labels.first()).toHaveCSS('opacity', '0');
  // Each one ends on the dot itself.
  const dot = bar.getByRole('button', { name: 'Thaw: hide the items' });
  const middle = async (part: typeof dot) => {
    const box = await part.boundingBox();
    return box ? box.x + box.width / 2 : Number.NaN;
  };
  for (const label of await labels.all()) {
    await expect
      .poll(async () => Math.abs((await middle(label)) - (await middle(dot))))
      .toBeLessThan(3);
  }
  await bar.getByRole('button', { name: 'Thaw: hide the items' }).click();
  await expect(bar).toHaveAttribute('data-state', 'shown');
  await expect(bar).toHaveAttribute('data-state', 'clean');
  expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  // What the dot is for is said beside it once the labels are gone, and the header over the
  // section is solid, where glass would turn the orange brown.
  await expect(bar.locator('.manifesto-hint')).toHaveCSS('opacity', '1');
  await poster.evaluate((el) =>
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + 120, behavior: 'instant' }),
  );
  await expect(page.locator('html')).toHaveAttribute('data-over-poster', '');
  await expect(page.locator('#nd-nav > nav')).toHaveCSS('backdrop-filter', 'none');
  await page.locator('.home-said').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(page.locator('html')).not.toHaveAttribute('data-over-poster', '');
  await bar.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  // The narrowest phone still has the dot on its screen.
  await page.setViewportSize({ width: 320, height: 640 });
  // Measured on its last glyph and not on the bar's scroll width, which a browser can leave
  // as it was while the hidden labels were on their way to the dot's new place.
  await expect
    .poll(() =>
      bar.evaluate((el) => {
        const last = el.querySelector('.manifesto-wifi')?.getBoundingClientRect();
        return last ? last.right - el.getBoundingClientRect().right : Number.NaN;
      }),
    )
    .toBeLessThan(0.5);
  const box = await dot.boundingBox();
  expect(box && box.x + box.width).toBeLessThanOrEqual(320);
});

test('the orange bar is clean from the start with reduced motion, and the dot shows its labels', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const bar = page.locator('.manifesto-bar');
  const label = bar.locator('.manifesto-nag').first();
  await expect(label).toHaveCSS('opacity', '0');
  await expect(bar).toHaveAttribute('data-state', 'clean');
  await bar.getByRole('button', { name: 'Thaw: hide the items' }).click();
  await expect(label).toHaveCSS('opacity', '1');
  await page.waitForTimeout(1500);
  await expect(bar).toHaveAttribute('data-state', 'shown');
});

test('the home says what Thaw is in two named columns, each line leading to where it is shown', async ({
  page,
}) => {
  const facts = [
    ['Releases ship proof of how they were built', '/docs/thaw/verifying-releases', 'provenance'],
    [/^One of \d+ projects with OpenSSF Gold$/, '/trust#verified', 'Gold'],
    ['macOS 15 to 27', '/docs/thaw/versions', 'macOS 15'],
    ['Works with VoiceOver', '/features#everyday', 'VoiceOver'],
  ] as const;
  await page.goto('/');
  const block = page.locator('.home-facts');
  // A sentence is in regular and a value in medium, under a statement that is medium too.
  await expect(block.getByText('Releases ship proof of how they were built')).toHaveCSS(
    'font-weight',
    '400',
  );
  await expect(block.getByText('macOS 15 to 27')).toHaveCSS('font-weight', '500');
  await expect(page.locator('.home-said .home-statement')).toHaveCSS('font-weight', '500');
  for (const title of ['Worked out in public', 'Runs on your Mac']) {
    await expect(block.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  await expect(block).toContainText('About 1% CPU over nearly five hours on an M4');
  // What other menu bar managers say too is left to Install and the questions.
  await expect(block).not.toContainText('Screen Recording');
  await expect(block).not.toContainText('pointer');
  for (const [text, href] of facts) {
    await expect(block.getByRole('link', { name: text, exact: true })).toHaveAttribute(
      'href',
      href,
    );
  }
  for (const [, href, proof] of facts) {
    const response = await page.request.get(href);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(proof);
  }
});

test('the home lays the Thaw Bar out as a row, a column or a grid, with names', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  const scene = page
    .locator('.home-scene')
    .filter({ has: page.getByRole('heading', { name: 'Row, column or grid', exact: true }) });
  await scene
    .locator('.home-scene-piece')
    .evaluate((piece) => piece.scrollIntoView({ block: 'center' }));
  const panel = scene.locator('.home-thawbar-panel');
  const size = async () => {
    const box = await panel.boundingBox();
    return box ? { wide: box.width > box.height, height: box.height } : null;
  };
  await expect(panel).toHaveAttribute('data-layout', 'row');
  const row = await size();
  await scene.getByRole('button', { name: 'Column', exact: true }).click();
  await expect.poll(async () => (await size())?.wide).toBe(false);
  // Put away by the dot, it comes back for a choice of layout, to show what was chosen.
  await scene.locator('[data-id="thaw"]').click();
  await expect(panel).toHaveAttribute('aria-hidden', 'true');
  await scene.getByRole('button', { name: 'Grid', exact: true }).click();
  await expect(panel).toHaveAttribute('data-layout', 'grid');
  await expect(panel).toHaveAttribute('aria-hidden', 'false');
  await expect.poll(async () => ((await size())?.height ?? 0) > (row?.height ?? 0)).toBe(true);
  await expect(panel.locator('.home-thawbar-name')).toHaveCount(0);
  await scene.getByRole('button', { name: 'Names below icons' }).click();
  await expect(panel.locator('.home-thawbar-name')).toHaveCount(
    await panel.locator('.home-thawbar-item').count(),
  );
  // It shares its rows with five more, under the sidebar's, and no longer has a screen to itself.
  await expect(page.locator('.home-scenes-rest > .home-scene')).toHaveCount(7);
  // The highlight is one mark that goes from icon to icon under a pointer.
  if (isMobile) return;
  const lit = scene.locator('.home-thawbar-lit');
  await panel.locator('.home-thawbar-item').nth(1).hover();
  await expect(lit).toHaveAttribute('data-on', 'true');
  const first = await lit.boundingBox();
  await panel.locator('.home-thawbar-item').nth(2).hover();
  await expect.poll(async () => (await lit.boundingBox())?.x).not.toBe(first?.x);
  await expect(scene.locator('.home-thawbar-lit')).toHaveCount(1);
});

test('the home has the pane as a sidebar, whose rows move apps in the bar over it', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  const scene = page
    .locator('.home-scene')
    .filter({ has: page.getByRole('heading', { name: 'Menu bar sidebar', exact: true }) });
  await expect(scene).toContainText('3.1 beta');
  await scene
    .locator('.home-scene-piece')
    .evaluate((piece) => piece.scrollIntoView({ block: 'center' }));
  const sidebar = scene.getByRole('dialog', { name: 'Thaw' });
  const bar = scene.locator('.home-scene-bar');
  const icon = bar.locator('[data-id="thaw"]');
  const inBar = (id: string) => bar.locator(`[data-section="visible"] [data-id="${id}"]`);
  // It comes in once it is seen, pinned, and without taking the keyboard from the page.
  await expect(sidebar).toHaveAttribute('data-placement', 'sidebar');
  await expect(sidebar.getByRole('button', { name: 'Keep Open' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(await sidebar.evaluate((pane) => pane.contains(document.activeElement))).toBe(false);
  // Only apps the site names are written out in it.
  await expect(sidebar.getByRole('listitem')).toContainText([
    'Floe',
    'WiFi',
    'Thaw',
    'Control Center',
    'Clock',
    'Droppy',
    'GitHub',
    'DockDoor',
  ]);
  // A row's button takes its app out of the bar, and another's puts one in.
  await expect(inBar('floe')).toBeVisible();
  if (!isMobile) await sidebar.getByRole('listitem').filter({ hasText: 'Floe' }).hover();
  await sidebar.getByRole('button', { name: 'Hide Floe' }).click();
  await expect(inBar('floe')).toHaveCount(0);
  await expect(sidebar.getByRole('region', { name: 'Hidden' })).toContainText('Floe');
  if (!isMobile) await sidebar.getByRole('listitem').filter({ hasText: 'GitHub' }).hover();
  await sidebar.getByRole('button', { name: 'Show GitHub' }).click();
  await expect(inBar('github')).toBeVisible();
  // Its switch shows the hidden items in the bar, as a click on the icon does while it is open.
  await sidebar.getByRole('switch', { name: 'Show Hidden Items' }).click();
  await expect(bar).toHaveAttribute('data-shown', 'true');
  await icon.click();
  await expect(bar).toHaveAttribute('data-shown', 'false');
  await expect(sidebar).toBeVisible();
  // Unpinned it closes, and the icon brings it back, to close at a press elsewhere.
  await sidebar.getByRole('button', { name: 'Keep Open' }).click();
  await expect(sidebar).toHaveCount(0);
  await icon.click();
  await expect(sidebar).toBeVisible();
  await expect(inBar('floe')).toHaveCount(0);
  await scene.getByRole('heading', { name: 'Menu bar sidebar' }).click();
  await expect(sidebar).toHaveCount(0);
  // A right-click opens it as the app's does, where there is one to give.
  await icon.click({ button: isMobile ? 'left' : 'right' });
  await expect(sidebar).toBeVisible();
  // A phone's screen holds it whole.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect
    .poll(() =>
      sidebar.evaluate((pane) => {
        const box = pane.getBoundingClientRect();
        return box.left >= 0 && box.right <= document.documentElement.clientWidth;
      }),
    )
    .toBe(true);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
});

test('the home shows a group moving as one, and opening as a folder', async ({ page }) => {
  await page.goto('/');
  const scene = page
    .locator('.home-scene')
    .filter({ has: page.getByRole('heading', { name: 'Groups and folders', exact: true }) });
  await scene
    .locator('.home-scene-piece')
    .evaluate((piece) => piece.scrollIntoView({ block: 'center' }));
  const thawBar = scene.locator('.home-groups-bar');
  const opened = scene.locator('.home-groups-open');
  // In the menu bar, the three of the group are no part of the Thaw Bar.
  await expect(thawBar.locator('.bar-item')).toHaveCount(2);
  await scene.getByRole('button', { name: 'Hidden', exact: true }).click();
  await expect(thawBar.locator('.bar-item')).toHaveCount(5);
  // As a folder they are one item, which opens them underneath and puts them away again.
  await scene.getByRole('button', { name: 'As a folder' }).click();
  const folder = scene.getByRole('button', { name: 'A folder of 3 items' });
  await expect(thawBar.locator('.bar-item')).toHaveCount(3);
  await expect(folder).toHaveAttribute('aria-expanded', 'true');
  await expect(opened).toHaveAttribute('aria-hidden', 'false');
  await expect(opened.locator('.bar-item')).toHaveCount(3);
  await folder.click();
  await expect(opened).toHaveAttribute('aria-hidden', 'true');
});

test('the home page shows three features in one desktop and the rest in small pieces', async ({
  page,
  isMobile,
}) => {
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
  // Three that a narrow window sets one under another, the sidebar, the Thaw Bar's layouts
  // and a group after the notch, and three small ones.
  await expect(features.locator('.home-scene')).toHaveCount(10);

  if (isMobile) {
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
    await zenBar.locator('[data-id="thaw"]').click();
    await expect(zenBar).toHaveAttribute('data-shown', 'false');
    await zen.getByRole('button', { name: 'Leave the call' }).click();
    await expect(zenBar).toHaveAttribute('data-shown', 'true');
  } else {
    // A wide window holds the cover and shows the three in its desktop, one for each
    // stretch of the scroll. The three scenes are in the page and not shown.
    await expect(scene('Zen Mode')).toBeHidden();
    const cover = page.locator('.home-cover');
    const desk = cover.locator('.home-desk');
    const bar = desk.locator('.home-scene-bar[data-shown]');
    const scrollTo = (step: string) =>
      expect
        .poll(async () => {
          await page.mouse.wheel(0, 100);
          return cover.getAttribute('data-step');
        })
        .toBe(step);

    await scrollTo('1');
    await expect(desk.getByRole('heading', { name: 'Hide what you don’t need' })).toBeVisible();
    await expect(bar).toHaveAttribute('data-shown', 'false');
    await desk.getByRole('button', { name: 'Click the dot in the menu bar' }).click();
    await expect(bar).toHaveAttribute('data-shown', 'true');

    await scrollTo('2');
    const field = desk.getByRole('searchbox', { name: 'Search menu bar items' });
    await field.fill('droppy');
    await expect(desk.locator('.home-search').getByRole('listitem')).toHaveCount(1);
    await field.fill('nothing is called this');
    await expect(desk.locator('.home-search').getByRole('listitem')).toHaveText('No results');

    // Zen Mode locks the ways to bring the items back until the call is over.
    await scrollTo('3');
    await expect(bar).toContainText('Job interview 3 PM');
    await desk.getByRole('button', { name: 'Join the call' }).click();
    await expect(desk.getByRole('status')).toHaveText('Zen Mode is on');
    await expect(bar).toHaveAttribute('data-shown', 'false');
    await bar.locator('[data-id="thaw"]').click();
    await expect(bar).toHaveAttribute('data-shown', 'false');
    await desk.getByRole('button', { name: 'Leave the call' }).click();
    await expect(bar).toHaveAttribute('data-shown', 'true');
  }

  // What is moved in the editor moves in the bar over it.
  const order = () =>
    barOf('Layout editor')
      .locator('[data-section="visible"] [data-id]')
      .evaluateAll((items) => items.map((item) => (item as HTMLElement).dataset.id).join());
  await reach('Layout editor');
  const before = await order();
  const item = scene('Layout editor').locator('[data-item="floe"]');
  await expect(item).toBeVisible();
  await item.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(order).not.toBe(before);

  await scene('Profiles').getByRole('button', { name: 'Personal' }).click();
  await expect(
    barOf('Profiles').locator('[data-section="visible"] [data-id="github"]'),
  ).toBeVisible();

  const full = scene('Style the bar').getByRole('button', { name: 'Full' });
  await full.click();
  await expect(full).toHaveAttribute('aria-pressed', 'true');
});

test('Floe’s page shows the launcher in one desktop and the rest in small pieces', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/floe');
  const features = page.getByRole('region', { name: 'Features' });
  const scene = (name: string) =>
    features
      .locator('.home-scene')
      .filter({ has: page.getByRole('heading', { name, exact: true }) });
  // The launcher and the extensions, which a wide window shows in the cover's desktop, then
  // Thaw's actions and three small ones.
  await expect(features.locator('.home-scene')).toHaveCount(6);
  await expect(features.getByRole('heading', { name: 'The basics, built in' })).toBeVisible();

  // The launcher answers to what is typed, a quicklink's keyword included. A wide window
  // has it in the desktop, once the page is scrolled half a screen.
  if (!isMobile) await page.evaluate(() => window.scrollTo(0, window.innerHeight / 2));
  const search = isMobile
    ? scene('One hotkey, one search')
    : page.locator('.home-cover .home-desk');
  const field = search.getByRole('searchbox', { name: 'Search apps and commands' });
  const found = search.locator('.floe-found').getByRole('listitem');
  await field.fill('settings');
  await expect(found.first()).toContainText('Thaw Settings');
  await field.fill('g ice');
  await expect(found.first()).toContainText('Search Google for “ice”');
  // Its shortcut closes it and opens it again, says which it will do, and hands the keyboard
  // to the field it opened.
  const shortcut = search.getByRole('button', { name: /(Open|Close) Floe/ });
  await expect(shortcut).toContainText('Close Floe');
  await shortcut.click();
  await expect(field).toBeHidden();
  await expect(shortcut).toContainText('Open Floe');
  await shortcut.click();
  await expect(field).toBeFocused();

  // Extensions are the desktop's last step in a wide window, where the launcher has shut,
  // and a scene of their own on a phone.
  if (!isMobile) {
    const cover = page.locator('.home-cover');
    await expect
      .poll(
        async () => {
          await page.mouse.wheel(0, 100);
          return cover.getAttribute('data-step');
        },
        { intervals: [100] },
      )
      .toBe('3');
    await expect(cover.getByRole('heading', { name: 'Runs Raycast extensions' })).toBeVisible();
    await expect(field).toBeHidden();
  }
  // A row of settings is the app's own, and its switch moves.
  const extensions = isMobile ? scene('Runs Raycast extensions') : search;
  const raycast = extensions.getByRole('switch', {
    name: 'Include extensions installed in Raycast',
  });
  await expect(raycast).toHaveAttribute('aria-checked', 'true');
  await raycast.click();
  await expect(raycast).toHaveAttribute('aria-checked', 'false');
  // Thaw's actions are under the desktop at any width, in a launcher that has searched for it.
  await expect(scene('Thaw').locator('.floe-found').getByRole('listitem').first()).toContainText(
    'Toggle hidden menu bar items',
  );
  await expect(
    scene('Ask AI').getByRole('switch', { name: 'Only use AI that runs on this Mac' }),
  ).toBeVisible();
});

test('every Verified value sits under its own name', async ({ page }) => {
  await page.goto('/trust');
  // The page opens on them: they are under its title, before anything is scrolled.
  const values = page.locator('header .trust-values > li');
  await expect(values.filter({ hasText: 'SLSA build' })).toContainText('Level 3');
  await expect(values.first()).toBeInViewport();
  // Whatever today's values are, a score is a score and a share is a share.
  const scorecard = values.filter({ hasText: 'OpenSSF Scorecard' });
  if ((await scorecard.count()) > 0) await expect(scorecard).toContainText('/ 10');
  const coverage = values.filter({ hasText: 'Test coverage' });
  if ((await coverage.count()) > 0) await expect(coverage).toContainText('%');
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
  const section = page.locator('.home-verified');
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
    '/floe/trust#verified',
  );
});

test('the trust center has a page for each app, and the old pages lead to them', async ({
  page,
}) => {
  const badge = (name: string) => name.replace(/^./, (first) => first.toUpperCase());
  await page.goto('/trust');
  const whose = page.getByRole('navigation', { name: 'Whose trust center' });
  const practices = page.locator('.trust-values li').filter({ hasText: 'OpenSSF Best Practices' });
  await expect(whose.getByRole('link', { name: 'Thaw' })).toHaveAttribute('aria-current', 'page');
  await expect(practices).toContainText(badge(thawCommunity.assurance.bestPractices));
  // What each check is stays folded until it is asked for.
  const meanings = page.locator('#verified details');
  await expect(meanings.getByText('Thaw’s code')).toBeHidden();
  await meanings.locator('summary').click();
  await expect(meanings.getByText('Thaw’s code')).toBeVisible();
  // The website is not a part of an app's page: it has its own. And Thaw goes through none of
  // the services on thaw.run, so its page shows none.
  await expect(page.locator('#website, #collects, #services')).toHaveCount(0);

  const thawGround = await page
    .locator('body')
    .evaluate((body) => getComputedStyle(body).backgroundColor);

  await whose.getByRole('link', { name: 'Floe' }).click();
  await expect(page).toHaveURL(/\/floe\/trust$/);
  await expect(whose.getByRole('link', { name: 'Floe' })).toHaveAttribute('aria-current', 'page');
  await expect(practices).toContainText(badge(floeCommunity.assurance.bestPractices));
  await expect(practices.getByRole('link')).toHaveAttribute(
    'href',
    /bestpractices\.dev\/projects\/15396/,
  );
  await expect(
    page.getByRole('link', { name: 'Each risk in Floe’s assurance case' }),
  ).toHaveAttribute('href', /^\/docs\/floe\/assurance-case#/);
  // Floe updates through thaw.run and will sign in through the platform.
  await expect(page.locator('#services dl > div')).toHaveCount(2);
  await expect(
    page.locator('#services dl > div').filter({ hasText: 'Thaw platform' }),
  ).toContainText('Live in a future release');

  await whose.getByRole('link', { name: 'Punkto' }).click();
  await expect(page).toHaveURL(/\/trust\/punkto$/);
  await expect(page.locator('#reach')).toContainText('updates.thaw.run');
  await expect(page.locator('#services dl > div')).toHaveCount(1);
  await expect(page.locator('#services')).toContainText('updates.thaw.run');
  await expect(page.locator('#verified, .trust-values')).toHaveCount(0);

  await whose.getByRole('link', { name: 'Website' }).click();
  await expect(page).toHaveURL(/\/trust\/website$/);
  await expect(page.locator('#collects dl > div').filter({ hasText: 'Cookies' })).toContainText(
    'None',
  );
  await expect(page.locator('#services')).toHaveCount(0);
  // The website is no product, so its page takes neither Thaw's blue nor Floe's green.
  await expect(page.locator('main')).toHaveAttribute('data-tone', 'website');
  await expect(page.locator('body')).not.toHaveCSS('background-color', thawGround);

  // What Verified means, for each product, and the site's privacy page were pages of their own,
  // and one page held all three apps and the website: Floe's Privacy page opens /trust#floe.
  for (const [old, now] of [
    ['/verified', '/trust#verified'],
    ['/floe/verified', '/floe/trust#verified'],
    ['/privacy', '/trust/website'],
    ['/trust#website', '/trust/website'],
    ['/trust#floe', '/floe/trust'],
    ['/trust#punkto', '/trust/punkto'],
    ['/trust#floe-network', '/floe/trust#network'],
    ['/trust#thaw-permissions', '/trust#permissions'],
  ]) {
    await page.goto('/built-with');
    await page.goto(old);
    await expect(page, old).toHaveURL(new RegExp(`${now}$`));
    const part = now.split('#')[1];
    if (part) await expect(page.locator(`#${part}`), old).toBeInViewport();
    // Whoever asks what Verified means finds the meanings open.
    if (part === 'verified')
      await expect(page.locator('#verified details'), old).toHaveAttribute('open');
  }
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
  // The button is gone with the search, and the keyboard is back in the field.
  await expect(page.getByRole('searchbox', { name: 'Search features' })).toBeFocused();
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

test('Floe’s features page has Floe’s list under the same search', async ({ page }) => {
  await page.goto('/floe/features');
  const cards = page.getByRole('main').getByRole('heading', { level: 3 });
  const search = page.getByRole('searchbox', { name: 'Search features' });
  const first = await cards.count();
  expect(await page.locator('.features-card').count()).toBeGreaterThan(150);
  await expect(async () => {
    await search.fill('restore tiled');
    await expect(cards).toHaveCount(1, { timeout: 1000 });
  }).toPass();
  await expect(cards).toContainText('Restore Window');
  // Its sync through iCloud is on the list, as its settings name it.
  await search.fill('icloud keychain');
  await expect(cards.filter({ hasText: 'Sync through iCloud' })).toHaveCount(1);
  // Profiles are Thaw's, so Floe's list has none to find.
  await search.fill('profiles');
  await page.getByRole('button', { name: 'Clear the search' }).click();
  await expect(cards).toHaveCount(first);
  await expect(search).toBeFocused();
});

test('a group of Floe’s features takes the place of the one before it', async ({ page }) => {
  await page.goto('/floe/features');
  const groups = page
    .getByRole('main')
    .getByRole('heading', { level: 2 })
    .filter({ hasNotText: 'Works with' });
  const nav = page.getByRole('navigation', { name: 'Feature groups' });
  await expect(groups).toHaveText(['Search']);
  const last = nav.getByRole('link').last();
  const title = await last.innerText();
  await expect(async () => {
    await last.click();
    await expect(groups).toHaveText([title], { timeout: 1000 });
  }).toPass();
  await expect(last).toHaveAttribute('aria-current', 'true');
  await expect(nav).toBeInViewport();
  await page.reload();
  await expect(groups).toHaveText([title]);
  await page.getByRole('searchbox', { name: 'Search features' }).fill('clipboard');
  await expect.poll(() => groups.count()).toBeGreaterThan(1);
});

test('without scripts, Floe’s features page shows every group', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/floe/features');
  const links = page.getByRole('navigation', { name: 'Feature groups' }).getByRole('link');
  const groups = page.locator('.features-title h2');
  await expect(groups).toHaveCount(await links.count());
  for (const group of await groups.all()) await expect(group).toBeVisible();
  await context.close();
});

test('the trust page sums up an app from its docs, and links to them', async ({ page }) => {
  await page.goto('/trust');
  for (const name of [
    'Verified',
    'What it asks macOS for',
    'What it sends over the network',
    'Risks that remain',
  ]) {
    await expect(
      page.getByRole('main').getByRole('heading', { level: 2, name, exact: true }),
    ).toBeVisible();
  }
  // A table of the docs is a table: a header is read once, over its column, and a row is found
  // by its name.
  const permissions = page.locator('#permissions table');
  await expect(permissions.getByRole('columnheader', { name: 'Do you need it?' })).toHaveCount(1);
  await expect(permissions.getByRole('row', { name: /Screen Recording/ })).toContainText('No');
  await expect(
    page.locator('#check').getByRole('link', { name: 'Verifying releases' }),
  ).toHaveAttribute('href', '/docs/thaw/verifying-releases');
  await expect(page.getByText('System & App Protection Override').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Thaw’s permissions in the docs' })).toHaveAttribute(
    'href',
    /^\/docs\/thaw\/permissions#/,
  );
  const tabs = page.getByRole('navigation', { name: 'On this page' });
  await tabs.getByRole('link', { name: 'Network' }).click();
  await expect(page).toHaveURL(/\/trust#network$/);
  // The part in view is marked: by the docs' own list beside the parts, or the tabs on a phone.
  await expect(tabs.locator('a[data-active="true"], a[aria-current="true"]')).toHaveText([
    'Network',
  ]);
  // A part further up is reached from one further down.
  await tabs.getByRole('link', { name: 'Verified' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Verified' })).toBeInViewport();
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
  await expect(site.getByRole('link', { name: 'Community' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(site).toHaveCount(0);
});

test('the notch page shows the hidden items in each of their three places', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/for/notch');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'The notch is hiding your icons.',
  );
  const notch = page.getByRole('region', { name: 'Where the hidden items show.' });
  const thawBar = notch.locator('.home-thawbar-bar');
  const panel = notch.locator('.home-thawbar-panel');
  await expect(thawBar).toHaveAttribute('data-open', 'true');
  await expect(panel).toHaveAttribute('data-layout', 'row');
  await notch.getByRole('button', { name: 'Grid' }).click();
  await expect(panel).toHaveAttribute('data-layout', 'grid');

  await notch.getByRole('button', { name: 'In the menu bar' }).click();
  await expect(thawBar).toHaveAttribute('data-open', 'false');
  await expect(notch.locator('[data-section="kept"] [data-id="github"]')).toBeVisible();

  await notch.getByRole('button', { name: 'In the notch', exact: true }).click();
  await expect(notch.locator('.droppy-notch')).toHaveAttribute('data-open', 'items');
  await expect(thawBar).toHaveAttribute('data-open', 'false');

  // A layout is the Thaw Bar's alone, so choosing one goes back to it.
  await notch.getByRole('button', { name: 'Column' }).click();
  await expect(panel).toHaveAttribute('data-layout', 'column');
  await expect(thawBar).toHaveAttribute('data-open', 'true');
  await expect(notch.getByRole('button', { name: 'Below the notch' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  // Droppy's own page for its Thaw Droplet, at the address the project's data has for it.
  await expect(page.getByRole('link', { name: 'Droppy’s Thaw Droplet' })).toHaveAttribute(
    'href',
    'https://getdroppy.app/droplets#thaw',
  );
});

test('the keyboard page finds an item by its name, by a letter and with the arrow keys', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/for/keyboard');
  const keys = page.getByRole('region', { name: 'Every item is a few keys away.' });
  await keys.locator('.for-piece').scrollIntoViewIfNeeded();
  // The page types the name of an item that is hidden, and search finds it.
  await expect(keys.getByLabel('Search menu bar items')).toHaveValue('git');
  await expect(keys.locator('.home-search li')).toHaveText(['GitHubHidden']);

  // Each item the bar shows gets a letter, home row first, and typing one clicks its item.
  await keys.getByRole('button', { name: 'By letter', exact: true }).click();
  const letters = keys.locator('.for-letter');
  await expect(letters.first()).toContainText('A');
  const first = (await letters.first().locator('.sr-only').textContent())?.trim();
  await page.keyboard.press('a');
  await expect(keys.getByRole('status')).toHaveText(`Thaw clicks ${first}`);
  await expect(letters).toHaveCount(0);
  // Any other key puts the letters away, and so does opening the Thaw Bar.
  await keys.getByRole('button', { name: 'Press the shortcut' }).click();
  await expect(letters.first()).toBeVisible();
  await keys.locator('.home-scene-bar [data-id="thaw"]').click();
  await expect(letters).toHaveCount(0);

  // In Layout the arrows go from item to item, and move one only with Option held.
  await keys.getByRole('button', { name: 'Layout', exact: true }).click();
  const shown = keys.locator('.home-layout [data-bar="visible"] [data-item]');
  await keys.locator('.home-layout [data-item="droppy"]').focus();
  await page.keyboard.press('ArrowRight');
  await expect(keys.locator('.home-layout [data-item="wifi"]')).toBeFocused();
  await expect(shown.nth(1)).toHaveAttribute('data-item', 'droppy');
  await page.keyboard.press('Alt+ArrowLeft');
  await expect(shown.nth(1)).toHaveAttribute('data-item', 'wifi');
  // The menu bar over it follows.
  await expect(
    keys.locator('.home-scene-bar [data-section="visible"] [data-id]').nth(1),
  ).toHaveAttribute('data-id', 'wifi');
});

test('a Focus switches the profile, and its end brings the display’s back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/for/profiles');
  const profiles = page.getByRole('region', { name: 'One for work, one for after.' });
  const first = profiles.locator('.home-scene-bar [data-section="visible"] [data-id]').first();
  await expect(profiles.getByRole('status')).toHaveText('Personal profile');
  await expect(first).toHaveAttribute('data-id', 'github');

  await profiles.getByRole('button', { name: 'Turn on Work Focus' }).click();
  await expect(profiles.getByRole('status')).toHaveText('Work profile');
  await expect(first).toHaveAttribute('data-id', 'dockdoor');

  await profiles.getByRole('button', { name: 'Turn off Work Focus' }).click();
  await expect(profiles.getByRole('status')).toHaveText('Personal profile');
  await expect(first).toHaveAttribute('data-id', 'github');
  await expect(profiles.getByRole('button', { name: 'Work Focus off' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('the features page leads to each page on Thaw in one situation', async ({ page }) => {
  await page.goto('/features');
  const pages = page.getByRole('navigation', { name: 'Thaw in one situation' });
  for (const [name, path] of [
    ['Thaw on a call', '/for/calls'],
    ['Thaw and the notch', '/for/notch'],
    ['Thaw from the keyboard', '/for/keyboard'],
    ['Thaw at work and at home', '/for/profiles'],
  ]) {
    await expect(pages.getByRole('link', { name }), path).toHaveAttribute('href', path);
  }
});

test('the pages a visitor moves between all answer', async ({ page }) => {
  for (const path of [
    '/',
    '/floe',
    '/floe/roadmap',
    '/floe/community',
    '/floe/trust',
    '/floe/features',
    '/trust',
    '/trust/punkto',
    '/trust/website',
    '/trust/website',
    '/for/calls',
    '/for/notch',
    '/for/keyboard',
    '/for/profiles',
    '/features',
    '/community',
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
  expect(data.map((item) => item['@type'])).toEqual(['SoftwareApplication', 'WebSite']);
  expect(described.operatingSystem).toBe('macOS');
  expect(described.offers.price).toBe('0');
  await expect(page.locator('link[type="application/atom+xml"]')).toHaveCount(2);
  for (const path of ['/community', '/punkto', '/changelog/punkto']) {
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
  // The home page had the first of them, and then its contents led here; both are switched
  // off there, and the page is reached from the header's search and the foot.
  await page.goto('/faq');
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
  for (const path of [
    '/floe',
    '/floe/roadmap',
    '/floe/community',
    '/floe/trust',
    '/floe/features',
    '/changelog/floe',
  ]) {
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

test('the papel picado comes down after November 4, and the name comes back', async ({ page }) => {
  const fetched: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/papel-picado/')) fetched.push(request.url());
  });
  // The last minute of the 4th, and the first of the 5th.
  await page.clock.setFixedTime(new Date(2026, 10, 4, 23, 59));
  await page.goto('/');
  await expect(page.locator('.papel-picado')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await page.clock.setFixedTime(new Date(2026, 10, 5, 0, 1));
  await page.goto('about:blank');
  fetched.length = 0;
  // The page that is not there ends on the same foot as the rest.
  for (const path of ['/', '/floe', '/no-such-page']) {
    await page.goto(path);
    await expect(page.locator('.foot-name .foot-solid')).toBeVisible();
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
  for (let i = 0; i < 2; i++) await page.keyboard.press('Tab');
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
    // Thaw's cover is drawn in as the page is scrolled: let it take its place before the
    // headline is measured.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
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

test('each product’s page has its own name in the tab, no news over it, and says under its download what is fetched', async ({
  page,
}) => {
  for (const [path, title, facts] of [
    ['/', /^Thaw: /, /^v\d+\.\d+\.\d+ · \d+\.\d MB download · macOS 15 to 27 · free · GPL-3\.0$/],
    [
      '/floe',
      /^Floe: /,
      /^v\d+\.\d+\.\d+ · \d+\.\d MB download · macOS 26 or later · free · AGPL-3\.0$/,
    ],
  ] as const) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('.site-news')).toHaveCount(0);
    await expect(page.locator('.home-hero .product-facts')).toHaveText(facts);
  }
});

test('Christmas runs from December 12 to January 6, with snow round each name that takes no clicks', async ({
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
    await expect(page.locator('.foot-name .foot-solid')).toBeVisible();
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
  // The snow lies over the name, and a point on the name is still the name's.
  const signed = page.locator('.foot-name .foot-signed');
  await signed.scrollIntoViewIfNeeded();
  const box = await signed.boundingBox();
  if (!box) throw new Error('no name');
  const hit = await page.evaluate(
    ([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('.foot-signed')),
    [box.x + box.width / 2, box.y + box.height / 2],
  );
  expect(hit).toBe(true);
});

test('New Year is December 31 and January 1, with fireworks in place of the snow', async ({
  page,
}) => {
  const root = page.locator('html');
  const fireworks = page.locator('canvas.fireworks');
  const snow = page.locator('canvas.snowfall');
  // The last minute before it, the first of it, the last of it and the first after.
  for (const [at, on] of [
    [new Date(2026, 11, 30, 23, 59), false],
    [new Date(2026, 11, 31, 0, 1), true],
    [new Date(2027, 0, 1, 23, 59), true],
    [new Date(2027, 0, 2, 0, 1), false],
  ] as const) {
    await page.clock.setFixedTime(at);
    await page.goto('/');
    await expect(root).toHaveAttribute('data-christmas', '');
    await expect(fireworks).toHaveCount(on ? 1 : 0);
    await expect(snow).toHaveCount(on ? 0 : 1);
  }
  // Christmas can still be seen on those two days, and New Year on any other.
  await page.clock.setFixedTime(new Date(2026, 11, 31, 12));
  await page.goto('/?season=christmas');
  await expect(snow).toHaveCount(1);
  await expect(fireworks).toHaveCount(0);
  await page.clock.setFixedTime(new Date(2027, 5, 1));
  await page.goto('/floe?season=newyear');
  await expect(fireworks).toHaveCount(1);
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
  await expect.poll(bars).toEqual(['#0a0f0e']);
  test.skip(isMobile, 'the header folds its links away on a phone');
  await page.goto('/?season=christmas');
  await expect.poll(bars).toContain('#fcfaf5');
  await bringHeaderOut(page);
  await page.locator('header').first().getByRole('link', { name: 'Punkto', exact: true }).click();
  await expect(page).toHaveURL(/\/punkto$/);
  await expect.poll(bars).toEqual(['#0a0f0e']);
  await page.goBack();
  await expect.poll(bars).toContain('#fcfaf5');
});

test('Punkto has a page in the changelog, and a colour of its own on the site’s pages', async ({
  page,
}) => {
  const ground = (of = 'body') =>
    page.locator(of).evaluate((element) => getComputedStyle(element).backgroundColor);
  await page.goto('/changelog');
  const whose = page.getByRole('navigation', { name: 'Whose changelog' });
  await expect(whose.getByRole('link')).toHaveText(['Thaw', 'Punkto', 'Floe']);
  const thaw = await ground();
  await whose.getByRole('link', { name: 'Punkto' }).click();
  await expect(page).toHaveURL(/\/changelog\/punkto$/);
  await expect(whose.getByRole('link', { name: 'Punkto' })).toHaveAttribute('aria-current', 'page');
  // Every release is written out, under a number that leads to the release itself.
  const versions = page.locator('.release-version');
  await expect(versions.first()).toHaveAttribute('href', /\/releases\/tag\/punkto-/);
  await expect(page.locator('.release-notes h2')).toHaveCount(
    await page.locator('.release-notes ul').count(),
  );
  await expect(page.locator('.release-notes li').first()).not.toBeEmpty();
  const punkto = await ground();
  expect(punkto).not.toBe(thaw);
  await page.goto('/trust/punkto');
  expect(await ground()).toBe(punkto);

  // The pages about the site itself have another, which is neither app's.
  await page.goto('/built-with');
  const site = await ground();
  expect([thaw, punkto]).not.toContain(site);
  await page.goto('/trust/website');
  expect(await ground()).toBe(site);

  // Punkto's own page is on its black, and its foot leads to the site's changelog, as the page
  // it once had does.
  await page.goto('/punkto');
  expect(await ground('html')).toBe('rgb(10, 15, 14)');
  await page
    .getByRole('navigation', { name: 'Site map' })
    .getByRole('link', { name: 'Changelog' })
    .click();
  await expect(page).toHaveURL(/\/changelog\/punkto$/);
  await page.goto('/punkto/changelog');
  await expect(page).toHaveURL(/\/changelog\/punkto$/);
  await expect(versions).not.toHaveCount(0);
});

test('Punkto’s front page is a design of its own in one colour, under its own header and the site’s foot', async ({
  page,
  isMobile,
}) => {
  await page.goto('/punkto');
  const home = page.locator('main.home[data-tone="punkto"]');
  await expect(home.locator('h1')).toHaveText('Hides the menu bar items you choose.');
  // Its display face is its own, Figtree, on this page alone.
  expect(await home.locator('h1').evaluate((title) => getComputedStyle(title).fontFamily)).toMatch(
    /^Figtree/,
  );
  // One way to get it under what it is, and one at the end.
  const downloads = home.getByRole('link', { name: 'Download Punkto' });
  await expect(downloads).toHaveCount(2);
  await expect(downloads.first()).toHaveAttribute('href', /\/punkto-[^/]+\/Punkto[^/]*\.dmg$/);
  await expect(home.getByRole('button', { name: 'Copy brew install --cask punkto' })).toHaveCount(
    2,
  );
  await expect(home.getByRole('link', { name: /^Changelog/ })).toHaveAttribute(
    'href',
    '/changelog/punkto',
  );
  await expect(home.locator('.punkto-does > li')).toHaveCount(7);
  await expect(home.getByRole('link', { name: 'See what it can access' })).toHaveAttribute(
    'href',
    '/trust/punkto',
  );
  // Each part is named small at the left, as on the site's other pages.
  await expect(home.getByRole('heading', { level: 2 })).toHaveText([
    'What it does',
    'The point',
    'Install',
  ]);
  // Nothing on it has a hue: the screen's photograph is read in greys.
  expect(
    await home.locator('.punkto-stage > img').evaluate((image) => getComputedStyle(image).filter),
  ).toContain('grayscale(1)');
  // It has a Mac screen's edges, as Thaw's desktop has: the photograph stays inside its round
  // corners, clear of the page's sides, and the Dock at its foot has Droppy with its badge.
  const stage = home.locator('.punkto-stage');
  expect(await stage.evaluate((element) => getComputedStyle(element).borderRadius)).toBe('24px');
  const edges = await stage.boundingBox();
  const pageWidth = page.viewportSize()?.width ?? 0;
  expect((edges?.x ?? 0) > 8).toBe(true);
  expect((edges?.x ?? 0) + (edges?.width ?? 0) < pageWidth - 8).toBe(true);
  await expect(stage.locator('.dock-tile [data-badge]')).toHaveText('2');
  // The screen is a Mac's: the panel is there from the start as a sidebar, pinned, in the dark
  // glass Thaw's sidebar has on its front page, inside the screen, and it leaves the keyboard
  // and the page where they were.
  const panel = page.getByRole('dialog', { name: 'Punkto' });
  await expect(panel).toBeVisible();
  await expect(panel).toHaveClass(/punkto-column/);
  const pin = panel.getByRole('button', { name: 'Keep Open' });
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.activeElement === document.body && scrollY === 0)).toBe(
    true,
  );
  expect(
    await panel
      .locator('.punkto-card')
      .first()
      .evaluate((card) => getComputedStyle(card).backgroundColor),
  ).toBe('rgba(40, 40, 44, 0.8)');
  const [screen, opened] = await Promise.all([
    home.locator('.punkto-stage').boundingBox(),
    panel.boundingBox(),
  ]);
  expect((opened?.y ?? 0) + (opened?.height ?? 0)).toBeLessThanOrEqual(
    (screen?.y ?? 0) + (screen?.height ?? 0),
  );
  // An app is dragged from one list to the other and lands before the row it is dropped on, and
  // the bar follows: Punkto's item stays, the hidden apps leave no room, and macOS's own don't go.
  const visible = panel.getByRole('region', { name: 'Visible' });
  const hiddenList = panel.getByRole('region', { name: 'Hidden' });
  const row = (list: typeof visible, name: string) =>
    list.getByRole('listitem').filter({ hasText: name });
  // A finger has the rows’ Hide and Show, not a drag.
  if (!isMobile) {
    // The screen lifts into place as it is reached, and a row is dropped on where it rests.
    await row(hiddenList, 'Droppy').scrollIntoViewIfNeeded();
    await expect(stage).toHaveAttribute('data-revealed', '');
    await stage.evaluate((element) =>
      Promise.all(element.getAnimations().map((animation) => animation.finished)),
    );
    await row(hiddenList, 'Droppy').dragTo(row(visible, 'Control Center'));
    await expect(visible.locator('li .truncate')).toHaveText([
      'WiFi',
      'Droppy',
      'Control Center',
      'Clock',
    ]);
    await row(visible, 'WiFi').dragTo(hiddenList);
    await expect(hiddenList.locator('li .truncate')).toHaveText(['Thaw', 'Floe']);
    const widths = await home
      .locator('.punkto-desk > :first-child > span')
      .evaluateAll((items) => items.map((item) => Math.round(item.getBoundingClientRect().width)));
    expect(widths.slice(0, 2)).toEqual([0, 0]);
    expect(widths.slice(2).every((width) => width > 20)).toBe(true);
  }
  // The pin lets it go, and the line under the screen brings it back with the keyboard in it.
  await pin.click();
  await expect(panel).toBeHidden();
  await home.locator('figcaption button').click();
  await expect(panel).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ),
  ).toBe(true);
  // The foot is the site's, as Thaw's and Floe's is, with Punkto's pages in its columns and no
  // numbers, since it has none of its own. Its name at the end is not drawn in characters: it
  // is solid letters in lowercase, in Figtree, from one edge of the window to the other.
  const foot = page.locator('footer.site-footer[data-product="punkto"]');
  await expect(foot.getByRole('navigation', { name: 'Site map' }).getByRole('link')).toHaveText([
    'Download',
    'Changelog',
    'Trust',
    'Source code',
    'Report a problem',
    'Discord',
    'Droppy',
    'Punkto’s droplet',
    'Thaw',
    'Floe',
  ]);
  await expect(foot.locator('.foot-numbers')).toHaveCount(0);
  const name = foot.locator('.foot-name .foot-solid');
  await expect(name).toHaveText('punkto');
  await expect(name.locator('canvas')).toHaveCount(0);
  // Behind it, dots that drift like smoke, which are scenery.
  await expect(foot.locator('.foot-name canvas.foot-halftone')).toHaveAttribute(
    'aria-hidden',
    'true',
  );
  const letters = await name.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const ink = range.getBoundingClientRect();
    const wide = document.documentElement.clientWidth;
    return {
      family: getComputedStyle(element).fontFamily,
      off: Math.abs(ink.left + ink.width / 2 - wide / 2) / wide,
      share: ink.width / wide,
    };
  });
  expect(letters.family).toMatch(/^Figtree/);
  // In the middle, as Thaw's and Floe's are: about three fifths of a wide window, and nearly
  // all of a phone's.
  expect(letters.off).toBeLessThan(0.02);
  expect(letters.share).toBeGreaterThan(isMobile ? 0.8 : 0.45);
  expect(letters.share).toBeLessThan(isMobile ? 1 : 0.7);
  test.skip(isMobile, 'the header folds its links away on a phone');
  const header = page.locator('header').first();
  await expect(header.getByRole('link', { name: 'Punkto, home' })).toHaveAttribute(
    'href',
    '/punkto',
  );
  await expect(header.locator('nav ul').first().getByRole('link')).toHaveText([
    'Changelog',
    'Trust',
    'Thaw',
    'Floe',
  ]);
});

test('the foot of a page says whether everything works', async ({ page }) => {
  for (const [status, words] of [
    ['up', 'Everything is working'],
    ['down', 'Something is not working'],
    ['unknown', 'Status'],
  ] as const) {
    await page.route('**/api/status', (route) => route.fulfill({ json: { status } }));
    const answered = page.waitForResponse('**/api/status');
    await page.goto('/faq');
    const foot = page.locator('footer.site-footer');
    await foot.scrollIntoViewIfNeeded();
    await answered;
    await expect(foot.locator('.status-dot')).toHaveAttribute('data-status', status);
    await expect(foot.getByRole('link', { name: words, exact: true })).toHaveAttribute(
      'href',
      'https://status.getthaw.app',
    );
    await page.unroute('**/api/status');
  }
});

test('the foot of Thaw’s and Floe’s pages ends on the product’s mark and its name, over the dots', async ({
  page,
  isMobile,
}) => {
  for (const [path, product, name] of [
    ['/faq', 'thaw', 'Thaw'],
    ['/floe/roadmap', 'floe', 'Floe'],
  ] as const) {
    await page.goto(path);
    const foot = page.locator(`footer.site-footer[data-product="${product}"]`);
    const letters = foot.locator('.foot-name .foot-solid');
    await expect(letters).toHaveText(name);
    // It is not drawn in characters: the mark is a drawing in one colour, and the name is in
    // the face of Punkto's.
    await expect(letters.locator('canvas')).toHaveCount(0);
    await expect(letters.locator('svg.foot-mark')).toHaveCount(1);
    await expect(letters).toHaveCSS('font-family', /^Figtree/);
    await expect(foot.locator('.foot-name canvas.foot-halftone')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    await letters.scrollIntoViewIfNeeded();
    // In the middle, about two thirds of a wide window at most and nearly all of a phone's,
    // and the page is no wider for it.
    const { share, off } = await letters.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const ink = range.getBoundingClientRect();
      const wide = document.documentElement.clientWidth;
      return { share: ink.width / wide, off: Math.abs(ink.left + ink.width / 2 - wide / 2) / wide };
    });
    expect(off).toBeLessThan(0.02);
    if (isMobile) expect(share).toBeGreaterThan(0.8);
    else expect(share).toBeGreaterThan(0.45);
    if (!isMobile) expect(share).toBeLessThan(0.7);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);
  }
});

test('Punkto’s text comes in as it is reached and is left as it was written, and stays put for a reader who asked for less motion', async ({
  page,
}) => {
  await page.goto('/punkto');
  const title = page.getByRole('heading', { level: 1 });
  // Cut into the lines the browser broke it into, then put back whole.
  await expect(title).toHaveAttribute('data-revealed', '');
  await expect(title.locator('[data-line]')).toHaveCount(0);
  await expect(title).toHaveText('Hides the menu bar items you choose.');
  await expect(title).toHaveCSS('opacity', '1');

  const name = page.locator('.foot-name .foot-solid');
  await expect(name).not.toHaveAttribute('data-revealed', '');
  await name.scrollIntoViewIfNeeded();
  await expect(name).toHaveAttribute('data-revealed', '');
  await expect(name.locator('[data-char]')).toHaveCount(0);
  await expect(name).toHaveText('punkto');
  // What was jumped over waits for its turn, and has it when it is reached.
  const statement = page.locator('.punkto-statement');
  await statement.scrollIntoViewIfNeeded();
  await expect(statement).toHaveAttribute('data-revealed', '');
  await expect(statement.locator('[data-line]')).toHaveCount(0);
  await expect(statement).toHaveCSS('opacity', '1');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(title).toHaveCSS('opacity', '1');
  await expect(title).not.toHaveAttribute('data-revealed', '');
  await expect(name).toHaveCSS('opacity', '1');
});

test('the section titles of Thaw’s and Floe’s pages come in by their lines and are left as written', async ({
  page,
}) => {
  await page.goto('/features');
  const title = page.getByRole('heading', { level: 1 });
  await expect(title).toHaveAttribute('data-revealed', '');
  await expect(title.locator('[data-line]')).toHaveCount(0);
  await expect(title).toHaveText('Everything Thaw can do.');
  await expect(title).toHaveCSS('opacity', '1');

  // The reveal outlives a page, and starts over on the next one.
  for (const path of ['/', '/floe']) {
    await page.goto(path);
    const statement = page.locator('#trust');
    const written = await statement.innerHTML();
    await statement.scrollIntoViewIfNeeded();
    await expect(statement).toHaveAttribute('data-revealed', '');
    await expect(statement.locator('[data-line]')).toHaveCount(0);
    expect(await statement.innerHTML()).toBe(written);
    await expect(statement).toHaveCSS('opacity', '1');
  }
});

test('Punkto’s demo keeps to itself: Escape elsewhere is not its own, a shut panel gives its room back on a phone, and a finger is not told to right-click', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/punkto');
  const panel = page.getByRole('dialog', { name: 'Punkto' });
  const stage = page.locator('.punkto-stage');
  await expect(panel).toBeVisible();
  // The panel is open from the start, and a key pressed at the top of the page is not for it.
  await page.keyboard.press('Escape');
  await expect(panel).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  // Its icon is a black tile on a black page, and has an edge to be seen by.
  expect(
    await page
      .locator('.punkto-hero .punkto-tile')
      .evaluate((tile) => getComputedStyle(tile).filter),
  ).toContain('drop-shadow');
  // The list is in three groups, and what Punkto holds to stands apart in The point.
  await expect(page.locator('.punkto-does > li[data-begins]')).toHaveCount(2);
  await expect(page.locator('.punkto-creed')).toHaveText(
    'It’s meant to ship complete, with updates to keep it working rather than a growing list of features.',
  );

  // With the keyboard in it, Escape is the demo's: back from a page, then shut.
  const open = (await stage.boundingBox())?.height ?? 0;
  await panel.getByRole('button', { name: 'Settings', exact: true }).click();
  // At any width the panel's longest page stays clear of the Dock.
  const [page2, tile] = await Promise.all([
    panel.boundingBox(),
    stage.locator('.dock-tile').first().boundingBox(),
  ]);
  expect((page2?.y ?? 0) + (page2?.height ?? 0)).toBeLessThan(tile?.y ?? 0);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  const caption = page.locator('.punkto-stage figcaption button');
  if (isMobile) {
    await expect(caption).toHaveAccessibleName('Open its panel');
    await expect.poll(async () => (await stage.boundingBox())?.height).toBeLessThan(open / 1.5);
  } else {
    await expect(caption).toHaveAccessibleName('Right-click it for its panel');
  }
  await caption.click();
  await expect(panel).toBeVisible();
  await expect.poll(async () => (await stage.boundingBox())?.height).toBe(open);
});

test('at the narrowest phone the panel of Punkto’s demo stays clear of its Dock', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 720 } });
  const page = await context.newPage();
  await page.goto('/punkto');
  const panel = page.getByRole('dialog', { name: 'Punkto' });
  await panel.getByRole('button', { name: 'Settings', exact: true }).click();
  const [sheet, tile] = await Promise.all([
    panel.boundingBox(),
    page.locator('.punkto-stage .dock-tile').first().boundingBox(),
  ]);
  expect((sheet?.y ?? 0) + (sheet?.height ?? 0)).toBeLessThan(tile?.y ?? 0);
  await context.close();
});

test('on a short desktop Punkto’s demo is in sight before any scrolling', async ({
  browser,
  baseURL,
}) => {
  // Still, so the screen is where it rests and not on its way up.
  const context = await browser.newContext({
    baseURL,
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto('/punkto');
  const top = (await page.locator('.punkto-stage').boundingBox())?.y ?? 0;
  expect(top).toBeLessThan(768 - 40);
  await context.close();
});

test('Punkto’s pages are dark whatever theme the reader has, and the rest of the site keeps theirs', async ({
  page,
  isMobile,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  for (const address of ['/punkto', '/changelog/punkto', '/trust/punkto']) {
    await page.goto(address);
    await expect(page.locator('html')).toHaveClass(/(^| )dark( |$)/);
    expect(
      await page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--color-fd-background').trim(),
      ),
    ).toBe('#0a0f0e');
    // Each is under Punkto's own header and foot, not Thaw's. A phone folds the name's label away.
    await expect(page.locator('footer.site-footer')).toHaveAttribute('data-product', 'punkto');
    if (!isMobile) {
      await expect(
        page.locator('header').first().getByRole('link', { name: 'Punkto, home' }),
      ).toBeVisible();
    }
    // The header's choice of theme would change nothing here, so it is not offered.
    await expect(page.locator('[data-theme-toggle]:visible')).toHaveCount(0);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0a0f0e');
  }
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/(^| )dark( |$)/);
});

// The demo as the app first opens it, its panel shut and under its item, is thawsucks.app's.
// Punkto's front page starts the same demo as a sidebar (the test above).
test('Punkto’s dot hides Thaw, Floe and Droppy, and its panel works by pointer and keyboard', async ({
  page,
  isMobile,
}) => {
  await page.goto('/thawsucks');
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
  await page.goto('/thawsucks');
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
  // Droppy's Dock badge is on its item in the bar.
  await expect(bar.getByRole('button', { name: 'Open Droppy' }).locator('[data-badge]')).toHaveText(
    '2',
  );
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
  // Native hiding leaves macOS's own items alone: their rows say why and have no Hide. Full
  // hiding can take WiFi, but not the two macOS keeps. With all it can hide hidden the bar is
  // at its widest, and it stays inside the demo.
  await page.locator('figcaption button').click();
  const visible = panel.getByRole('region', { name: 'Visible' });
  await expect(visible.getByRole('button', { name: /^Hide / })).toHaveCount(0);
  await expect(visible.getByRole('listitem').filter({ hasText: 'WiFi' })).toHaveAttribute(
    'title',
    'Native hiding can’t hide macOS’s own items.',
  );
  await panel.getByRole('button', { name: 'Settings', exact: true }).click();
  await panel.getByRole('radio', { name: 'Full' }).click();
  await page.keyboard.press('Escape');
  await expect(visible.getByRole('button', { name: /^Hide / })).toHaveText(['Hide']);
  await expect(visible.getByRole('listitem').filter({ hasText: 'Clock' })).toHaveAttribute(
    'title',
    'macOS keeps this item shown, so it can’t be hidden.',
  );
  await panel.getByRole('button', { name: 'Hide WiFi' }).click();
  await page.keyboard.press('Escape');
  await dot.click();
  await expect(bar.getByRole('button')).toHaveCount(4);
  const frame = await page.locator('figure').boundingBox();
  const box = await bar.boundingBox();
  expect(box && frame && box.x >= frame.x && box.x + box.width <= frame.x + frame.width).toBe(true);
});

test('Punkto’s demo is the 0.2.0 app: a Dock badge’s dot, the Chevron, the note on what it can access, and the panel as a sidebar with a pin', async ({
  page,
}) => {
  await page.goto('/thawsucks');
  const dot = page.getByRole('button', { name: /^Punkto:/ });
  const panel = page.getByRole('dialog', { name: 'Punkto' });
  // Droppy is hidden and has a badge on its Dock icon: a dot on Punkto's icon, the badge in the panel.
  await expect(dot.locator('[data-badge-dot]')).toBeVisible();
  await page.locator('figcaption button').click();
  await expect(panel.getByRole('region', { name: 'Hidden' }).locator('[data-badge]')).toHaveText(
    '2',
  );
  // The note leads to the site's own page, and closing it takes it away.
  const note = panel.getByRole('link', { name: /^See What Punkto Can Access/ });
  await expect(note).toHaveAttribute('href', '/trust/punkto');
  await panel.getByRole('button', { name: 'Close' }).click();
  await expect(note).toHaveCount(0);
  // In Visible the app's badge is not Punkto's to show, and the dot goes with it.
  await panel.getByRole('button', { name: 'Show Droppy' }).click();
  await expect(panel.locator('[data-badge]')).toHaveCount(0);
  await expect(dot.locator('[data-badge-dot]')).toHaveCount(0);
  await panel.getByRole('button', { name: 'Hide Droppy' }).click();
  await expect(dot.locator('[data-badge-dot]')).toBeVisible();

  await panel.getByRole('button', { name: 'Settings', exact: true }).click();
  // The Chevron points left while apps are hidden, right while everything is on the bar.
  const icon = panel.getByLabel('Menu Bar Icon');
  await expect(icon.locator('option')).toHaveText([
    'Dot',
    'Puck',
    'Ellipsis',
    'Eye',
    'Chevron',
    'Image',
    'None',
  ]);
  await icon.selectOption('Chevron');
  await expect(dot.locator('svg.lucide-chevron-left')).toBeVisible();
  await dot.click();
  await expect(dot.locator('svg.lucide-chevron-right')).toBeVisible();
  await dot.click();
  // The override indicator's switch belongs to Native; with Full it stays only while it is on.
  const indicator = panel.getByRole('switch', { name: 'Hide the Protection Override Indicator' });
  await indicator.click();
  await expect(indicator).toHaveAttribute('aria-checked', 'true');
  await panel.getByRole('radio', { name: 'Full' }).click();
  await indicator.click();
  await expect(indicator).toHaveCount(0);
  await panel.getByRole('radio', { name: 'Native' }).click();
  await expect(indicator).toBeVisible();

  // The panel becomes a sidebar at once, and the choice that moved it keeps the keyboard.
  await panel.getByRole('radio', { name: 'Under Icon' }).focus();
  await page.keyboard.press('ArrowRight');
  const sidebar = panel.getByRole('radio', { name: 'Sidebar' });
  await expect(sidebar).toHaveAttribute('aria-checked', 'true');
  await expect(sidebar).toBeFocused();
  await expect(panel).toHaveClass(/punkto-column/);
  await page.keyboard.press('Escape');
  await expect(panel.getByRole('button', { name: 'Settings', exact: true })).toBeFocused();
  // Visible and Hidden are cards that fold, and a folded card's apps are out of reach.
  const visible = panel.getByRole('region', { name: 'Visible' });
  const fold = visible.getByRole('button', { name: 'Visible 3 Apps' });
  await expect(fold).toHaveAttribute('aria-expanded', 'true');
  await fold.focus();
  await page.keyboard.press('Enter');
  await expect(fold).toHaveAttribute('aria-expanded', 'false');
  await expect(visible.locator('[inert]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(visible.locator('[inert]')).toHaveCount(0);
  // More holds what the bar leaves out, and the arrow keys move through it.
  const more = panel.getByRole('button', { name: 'More' });
  await more.focus();
  await page.keyboard.press('Enter');
  const menu = panel.getByRole('menu', { name: 'More' });
  await expect(menu.getByRole('menuitem')).toHaveText([
    'Privacy',
    'Links and Shortcuts',
    'About Punkto',
    'Quit Punkto',
  ]);
  await expect(menu.getByRole('menuitem', { name: 'Privacy' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(menu.getByRole('menuitem', { name: 'Quit Punkto' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(more).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(
    panel.getByRole('link', { name: 'See What Punkto Can Access', exact: true }),
  ).toHaveAttribute('href', '/trust/punkto');
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
  // Pinned, the panel stays through a click elsewhere; unpinning closes it.
  const pin = panel.getByRole('button', { name: 'Keep Open' });
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await page.locator('h1').click();
  await expect(panel).toBeVisible();
  await pin.click();
  await expect(panel).toBeHidden();
  await expect(dot).toBeFocused();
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
  await expect(page.locator('.footer-art svg.footer-wordmark')).toBeVisible();
  await expect(page.locator('.footer-conure')).toHaveCount(1);
  // Nothing on it is drawn in characters: the words are type, and it ends on the foot the
  // other pages have.
  await expect(page.locator('.footer-art canvas.footer-wordmark')).toHaveCount(0);
  await expect(page.locator('.foot-name .foot-signed')).toHaveText('Thaw');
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
  await bringHeaderOut(page);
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
    '/floe/features',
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
    '/community',
    '/floe/community',
    '/floe/features',
    '/floe/trust',
    '/trust',
    '/trust/punkto',
    '/for/calls',
    '/for/notch',
    '/for/keyboard',
    '/for/profiles',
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
  // The pages the trust center took in answer with its Markdown, whole.
  for (const [old, now] of [
    ['/verified.md', '/trust.md'],
    ['/floe/verified.md', '/floe/trust.md'],
  ]) {
    const moved = await request.get(old);
    expect(moved.url(), old).toContain(now);
    const text = await moved.text();
    for (const part of ['## Verified', '## Risks that remain']) {
      expect(text, old).toContain(part);
    }
    // Only an app that goes through thaw.run has its services on its page.
    expect(text.includes('## Services'), old).toBe(now.startsWith('/floe'));
    expect(text, old).toContain(
      now.startsWith('/floe') ? 'how Floe is built' : 'how Thaw is built',
    );
  }
  const privacy = await request.get('/privacy.md');
  expect(privacy.url()).toContain('/trust/website.md');
  expect(await privacy.text()).toContain('## What the site collects');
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

test('the MCP server lists its tools, reads a page and tells a visitor what it is', async ({
  request,
}) => {
  const call = async (method: string, params?: object) => {
    const response = await request.post('/api/mcp', {
      headers: { Accept: 'application/json, text/event-stream' },
      data: { jsonrpc: '2.0', id: 1, method, params },
    });
    expect(response.ok(), method).toBe(true);
    // One answer, as JSON or as the one event of a stream.
    const body = await response.text();
    const answer = body.startsWith('{') ? body : (body.match(/^data: (.*)$/m)?.[1] ?? '');
    return JSON.parse(answer).result;
  };
  const read = (url: string) => call('tools/call', { name: 'get_page', arguments: { url } });

  const { tools } = await call('tools/list');
  expect(tools.map((tool: { name: string }) => tool.name)).toEqual([
    'search',
    'list_pages',
    'get_page',
  ]);
  for (const tool of tools) expect(tool.annotations.readOnlyHint, tool.name).toBe(true);

  // A docs page by its path, and one of the site's own by its whole address.
  expect((await read('/docs/thaw/permissions')).content[0].text).toContain('# Permissions');
  expect((await read('http://localhost:3000/faq.md')).content[0].text).toContain(
    '# Frequently asked questions',
  );
  expect((await read('/no-such-page')).isError).toBe(true);

  const found = await call('tools/call', { name: 'search', arguments: { query: 'permissions' } });
  expect(JSON.parse(found.content[0].text).length).toBeGreaterThan(0);
  const pages = await call('tools/call', { name: 'list_pages', arguments: {} });
  expect(pages.content[0].text).toContain('/api/mcp');
  expect(await (await request.get('/llms.txt')).text()).toContain('/api/mcp');

  // An MCP client's GET asks for a stream, and there is none. Anyone else is told what this is.
  const stream = await request.get('/api/mcp', { headers: { Accept: 'text/event-stream' } });
  expect(stream.status()).toBe(405);
  expect(await (await request.get('/api/mcp')).text()).toContain('MCP server');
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

test('the demo’s Thaw window names one page in its toolbar, and a module’s switch adds no page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone gets a picture of the demo');
  await page.goto('/#try');
  const window = page.locator('.thaw-window');
  const rows = window.locator('.thaw-sidebar').getByRole('button');
  const title = window.locator('.thaw-lead.thaw-fade');

  // The title is the page's own, and the one before it is gone.
  for (const name of ['General', 'Modules']) {
    await rows.filter({ hasText: new RegExp(`^${name}$`) }).click();
    await expect(title).toHaveCount(1);
    await expect(title).toContainText(name);
  }

  // Scripts is one of the three parts the app ships switched off, with no page of its own.
  const pages = await rows.count();
  const scripts = window.getByRole('switch', { name: 'Scripts' });
  await expect(scripts).toHaveAttribute('aria-checked', 'false');
  await scripts.click();
  await expect(scripts).toHaveAttribute('aria-checked', 'true');
  await expect(rows).toHaveCount(pages);

  // Simple Mode is the same window with fewer pages, and All Settings is the way back.
  await rows.filter({ hasText: /^General$/ }).click();
  await window.getByRole('switch', { name: 'Simple Mode' }).click();
  await expect(window.getByRole('button', { name: 'All Settings' })).toBeVisible();
  await expect(rows.filter({ hasText: /^Advanced$/ })).toBeVisible();
  await expect(title).toHaveCount(1);
  await window.getByRole('button', { name: 'All Settings' }).click();
  await expect(rows).toHaveCount(pages);
});

test('a right-click on Thaw’s icon in the demo opens what General’s Right-click says: the pane under the icon, the pane as a sidebar, or the menu', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone gets a picture of the demo');
  await page.goto('/#try');
  const frame = page.locator('.desktop-wallpaper');
  const window = frame.locator('.thaw-window');
  const icon = frame.locator('[data-section="visible"] [data-id="thaw"]');
  const pane = frame.getByRole('dialog', { name: 'Thaw', exact: true });
  const inBar = (id: string) => frame.locator(`[data-section="visible"] [data-id="${id}"]`);
  const choose = async (choice: string) => {
    await window.getByRole('button', { name: /^Right-click: / }).click();
    await window.getByRole('menu').getByText(choice, { exact: true }).click();
    await expect(window.getByRole('button', { name: `Right-click: ${choice}` })).toBeVisible();
  };

  // As the app is installed: the pane under the icon, one sheet with the bar's apps by section.
  await icon.click({ button: 'right' });
  await expect(pane).toHaveAttribute('data-placement', 'under-icon');
  await expect(pane).toBeFocused();
  await expect(pane.getByRole('heading', { name: 'Visible' })).toBeVisible();
  await expect(pane.getByRole('heading', { name: 'Hidden', exact: true })).toBeVisible();
  await expect(pane.getByRole('button', { name: 'Settings…' })).toBeVisible();
  await expect(frame.locator('.desktop-menu')).toHaveCount(0);
  // Thaw's own row is locked, and the sections' divider is not an app.
  await expect(pane.getByRole('button', { name: 'Hide Thaw' })).toHaveCount(0);
  await expect(
    pane.getByRole('img', { name: 'Thaw’s own icon stays in the menu bar.' }),
  ).toBeVisible();
  await expect(pane.getByText('New Items')).toHaveCount(0);

  // A row's button moves its app in the demo's menu bar, and back.
  await pane.getByRole('button', { name: 'Hide Floe' }).click();
  await expect(inBar('floe')).toHaveCount(0);
  await pane.getByRole('button', { name: 'Show Floe' }).click();
  await expect(inBar('floe')).toHaveCount(1);

  // The icons say the same, and the pane remembers how it listed them.
  await pane.getByRole('button', { name: 'Show as Icons' }).click();
  await expect(pane.getByRole('button', { name: 'Hide Droppy' })).toBeVisible();
  await pane.getByRole('button', { name: 'Show as List' }).click();

  // Escape closes it and hands the keyboard back to the icon; a press elsewhere closes it too.
  await page.keyboard.press('Escape');
  await expect(pane).toHaveCount(0);
  await expect(icon).toBeFocused();
  await icon.click({ button: 'right' });
  await expect(pane).toBeVisible();
  await window
    .locator('.thaw-sidebar')
    .getByRole('button', { name: 'General', exact: true })
    .click();
  await expect(pane).toHaveCount(0);

  // As a sidebar: a column of cards down the screen's edge, each of which folds.
  await choose('Open the pane as a sidebar');
  await icon.click({ button: 'right' });
  await expect(pane).toHaveAttribute('data-placement', 'sidebar');
  const [desk, column] = await Promise.all([frame.boundingBox(), pane.boundingBox()]);
  expect(desk && column && desk.x + desk.width - (column.x + column.width)).toBeLessThan(12);
  const visible = pane.getByRole('region', { name: 'Visible' });
  const fold = visible.getByRole('button', { name: /^Visible/ });
  await expect(fold).toHaveAttribute('aria-expanded', 'true');
  await fold.focus();
  await page.keyboard.press('Enter');
  await expect(fold).toHaveAttribute('aria-expanded', 'false');
  await expect(visible.locator('[inert]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(visible.getByRole('button', { name: 'Hide Droppy' })).toBeVisible();

  // Its search names what it finds, and Escape clears the search before it closes the pane.
  await pane.getByRole('textbox', { name: 'Search Items' }).fill('zzz');
  await expect(pane.getByText('No apps match')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(pane.getByRole('textbox', { name: 'Search Items' })).toHaveValue('');

  // Pinned, it stays while the rest of the demo is used; a section's switch shows its items.
  const pin = pane.getByRole('button', { name: 'Keep Open' });
  await pin.click();
  await expect(pin).toHaveAttribute('aria-pressed', 'true');
  await window
    .locator('.thaw-sidebar')
    .getByRole('button', { name: 'Layout', exact: true })
    .click();
  await expect(pane).toBeVisible();
  await pane.getByRole('switch', { name: 'Show Hidden Items' }).click();
  await expect(icon).toHaveAttribute('aria-pressed', 'true');
  await expect(pane).toBeVisible();

  // The bar's More menu takes the arrows, and gives Escape back to its button alone.
  await pane.getByRole('button', { name: 'More' }).click();
  await expect(pane.getByRole('menuitem', { name: 'What’s New…' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(pane.getByRole('button', { name: 'More' })).toBeFocused();

  // Unpinning closes it.
  await pin.click();
  await expect(pane).toHaveCount(0);

  // The menu, for the visitor who asks General for it.
  await window
    .locator('.thaw-sidebar')
    .getByRole('button', { name: 'General', exact: true })
    .click();
  await choose('Open the menu');
  await icon.click({ button: 'right' });
  await expect(frame.locator('.desktop-menu').getByRole('menuitem').first()).toBeVisible();
  await expect(pane).toHaveCount(0);
});

// The pages the demo is on are dark whatever theme the visitor chose, and the demo is not.
for (const theme of ['light', 'dark'] as const) {
  test(`the demo is drawn in the ${theme} theme when the visitor chose it`, async ({
    page,
    isMobile,
  }) => {
    await page.addInitScript((chosen) => localStorage.setItem('theme', chosen), theme);
    await page.goto('/#try');
    const frame = page.locator('.desktop-wallpaper');
    await expect(frame).toHaveAttribute('data-scheme', theme);
    // The page around it stays as it was made.
    await expect(page.locator('main')).toHaveClass(/\bdark\b/);
    if (isMobile) {
      // A phone's picture is the one taken in that theme.
      const still = frame.getByRole('img');
      await expect(still).toHaveCount(1);
      const dark = await still.evaluate((image: HTMLImageElement) =>
        (image.currentSrc || image.src).includes('still-dark'),
      );
      expect(dark).toBe(theme === 'dark');
      return;
    }
    const lit = theme === 'light';
    // The settings window, the menu bar's glass and the wallpaper's ground, each in the theme.
    await expect(frame.locator('.thaw-window')).toHaveCSS(
      'background-color',
      lit ? 'rgb(255, 255, 255)' : 'rgb(34, 36, 36)',
    );
    await expect(frame.locator('.menu-glass').first()).toHaveCSS(
      'color',
      lit ? 'rgb(17, 17, 19)' : 'rgb(255, 255, 255)',
    );
    await expect(frame).toHaveCSS(
      'background-color',
      lit ? 'rgb(127, 169, 164)' : 'rgb(18, 18, 20)',
    );
    // A cut-out of the window is white, and is turned dark on a light window.
    await expect(frame.locator('.thaw-window .thaw-sidebar img').first()).toHaveCSS(
      'filter',
      lit ? 'invert(1)' : 'none',
    );
    // Thaw's menu is glass in the desktop's theme, as the menu bar is: a right-click on the bar
    // opens it, and one on the icon opens the pane, which is the same panel as Punkto's.
    await frame.locator('[data-section="visible"] [data-id="wifi"]').click({ button: 'right' });
    await expect(frame.locator('.desktop-menu')).toHaveCSS(
      'color',
      lit ? 'oklab(0 0 0 / 0.85)' : 'rgb(255, 255, 255)',
    );
    await page.keyboard.press('Escape');
    await frame.locator('[data-section="visible"] [data-id="thaw"]').click({ button: 'right' });
    await expect(frame.getByRole('dialog', { name: 'Thaw', exact: true })).toHaveCSS(
      'color',
      lit ? 'rgb(29, 29, 31)' : 'rgb(255, 255, 255)',
    );
  });
}

test('the demo’s Theme and Text size change the window they are set in', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone gets a picture of the demo');
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto('/#try');
  const frame = page.locator('.desktop-wallpaper');
  const window = frame.locator('.thaw-window');
  await window
    .locator('.thaw-sidebar')
    .getByRole('button', { name: 'General', exact: true })
    .click();

  // Theme holds the window to a scheme of its own, and System gives it back to the desktop.
  const themes = window.getByRole('radiogroup', { name: 'Theme' });
  const fills = {
    Dark: 'rgb(34, 36, 36)',
    Black: 'rgb(0, 0, 0)',
    Light: 'rgb(255, 255, 255)',
    System: 'rgb(255, 255, 255)',
  };
  for (const [name, fill] of Object.entries(fills)) {
    await themes.getByRole('radio', { name, exact: true }).click();
    await expect(themes.getByRole('radio', { name, exact: true })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(window).toHaveCSS('background-color', fill);
    // The desktop around the window keeps the visitor's theme.
    await expect(frame.locator('.menu-glass').first()).toHaveCSS('color', 'rgb(17, 17, 19)');
  }

  // Text size makes the window larger and smaller with its text, and never off the desktop.
  const sizes = window.getByRole('radiogroup', { name: 'Text size' });
  const width = async () => (await window.boundingBox())?.width ?? 0;
  const normal = await width();
  await sizes.getByRole('radio', { name: 'Small', exact: true }).click();
  await expect.poll(width).toBeLessThan(normal - 10);
  await sizes.getByRole('radio', { name: 'Extra Large', exact: true }).click();
  await expect.poll(width).toBeGreaterThan(normal + 10);
  const [desk, box] = await Promise.all([frame.boundingBox(), window.boundingBox()]);
  expect(box && desk && box.x >= desk.x && box.x + box.width <= desk.x + desk.width).toBe(true);
  expect(box && desk && box.y + box.height <= desk.y + desk.height + 1).toBe(true);
  await sizes.getByRole('radio', { name: 'Default', exact: true }).click();
  await expect.poll(width).toBe(normal);

  // Simple Mode's General is the same two settings.
  await themes.getByRole('radio', { name: 'Dark', exact: true }).click();
  await window.getByRole('switch', { name: 'Simple Mode' }).click();
  await expect(window.getByRole('button', { name: 'All Settings' })).toBeVisible();
  await expect(
    window.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name: 'Dark' }),
  ).toHaveAttribute('aria-checked', 'true');
  await expect(window).toHaveCSS('background-color', 'rgb(34, 36, 36)');
});

test('Floe’s Theme and Text size change its settings window in the demo', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'a phone gets a picture of the demo');
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto('/floe#try');
  const frame = page.locator('.desktop-wallpaper');
  await expect(frame).toHaveAttribute('data-scheme', 'dark');
  await frame.getByRole('combobox').first().fill('floe settings');
  await page.keyboard.press('Enter');
  const window = frame.getByRole('dialog', { name: 'Floe Settings' }).locator('.floe-window');
  await expect(window).toHaveCSS('background-color', 'rgb(33, 33, 34)');

  const themes = window.getByRole('radiogroup', { name: 'Theme' });
  await themes.getByRole('radio', { name: 'Light', exact: true }).click();
  await expect(window).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await themes.getByRole('radio', { name: 'Black', exact: true }).click();
  await expect(window).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await themes.getByRole('radio', { name: 'Match System', exact: true }).click();
  await expect(window).toHaveCSS('background-color', 'rgb(33, 33, 34)');

  const width = async () => (await window.boundingBox())?.width ?? 0;
  const normal = await width();
  await window
    .getByRole('radiogroup', { name: 'Text size' })
    .getByRole('radio', { name: 'Large', exact: true })
    .click();
  await expect.poll(width).toBeGreaterThan(normal + 10);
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
