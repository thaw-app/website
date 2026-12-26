import { expect, test } from '@playwright/test';

test('the anatomy opens as it is read, and hiding an app changes every layer', async ({ page }) => {
  await page.goto('/anatomy');
  const anatomy = page.locator('.anatomy');
  await expect(anatomy).toHaveAttribute('data-step', 'mac');
  const thaw = page.locator('.anatomy-figure [data-strip="thaw"]');
  await expect(thaw).toHaveCSS('opacity', '0');

  const last = page.getByRole('region', { name: 'Hide one' });
  await last
    .getByRole('heading')
    .evaluate((heading) => heading.scrollIntoView({ block: 'center' }));
  await expect(anatomy).toHaveAttribute('data-step', 'hide');
  await expect(thaw).toHaveCSS('opacity', '1');
  await expect(page.locator('.anatomy-figure .an-deck')).toBeVisible();

  // macOS hides by app, so both of the system monitor's items go. By keyboard.
  const drawn = (id: string) => page.locator(`.an-bar-item[data-item="${id}"] > .an-fade`);
  const monitor = last.getByRole('switch', { name: 'A system monitor in Visible' });
  await monitor.focus();
  await page.keyboard.press('Space');
  await expect(monitor).toHaveAttribute('aria-checked', 'false');
  for (const id of ['load', 'memory']) await expect(drawn(id)).toHaveCSS('opacity', '0');
  await expect(drawn('wifi')).toHaveCSS('opacity', '1');

  // Shown for now, they are on the bar and still in Hidden.
  await last.getByRole('button', { name: 'Show hidden items' }).click();
  await expect(drawn('load')).toHaveCSS('opacity', '1');
  await expect(monitor).toHaveAttribute('aria-checked', 'false');

  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
});

test('the page opens on the whole Mac, beside its title', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone has the Mac under the title');
  await page.goto('/anatomy');
  const window = page.viewportSize();
  const mac = await page.locator('.anatomy-figure .an-trackpad').boundingBox();
  const title = await page.getByRole('heading', { level: 1 }).boundingBox();
  if (!window || !mac || !title) throw new Error('nothing drawn');
  expect(mac.y + mac.height).toBeLessThanOrEqual(window.height);
  expect(title.y + title.height).toBeLessThanOrEqual(window.height);
  expect(title.x + title.width).toBeLessThanOrEqual(mac.x + mac.width);
});

test('on a phone the drawing is at the step whose title has come up under it', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'phones only');
  await page.goto('/anatomy');
  const anatomy = page.locator('.anatomy');
  for (const [name, step] of [
    ['The items', 'items'],
    ['Thaw', 'thaw'],
  ]) {
    const title = anatomy.getByRole('heading', { name, exact: true });
    await title.evaluate((heading) =>
      window.scrollTo(
        0,
        heading.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.66,
      ),
    );
    await expect(anatomy).toHaveAttribute('data-step', step);
    const drawing = await page.locator('.anatomy-figure').boundingBox();
    const at = await title.boundingBox();
    if (!drawing || !at) throw new Error('nothing drawn');
    expect(at.y).toBeGreaterThan(drawing.y + drawing.height);
  }
});

test('the layers of macOS are named beside their step, and one can be shown in the drawing', async ({
  page,
}) => {
  await page.goto('/anatomy');
  const anatomy = page.locator('.anatomy');
  const step = page.getByRole('region', { name: 'macOS' });
  await step
    .getByRole('heading')
    .evaluate((heading) => heading.scrollIntoView({ block: 'center' }));
  await expect(anatomy).toHaveAttribute('data-step', 'agent');
  await expect(step.getByRole('listitem')).toHaveText([
    /The menu bar/,
    /MenuBarAgent/,
    /WindowServer/,
  ]);

  await step.getByRole('button', { name: /WindowServer/ }).click();
  await expect(anatomy).toHaveAttribute('data-pick', 'os');
  const lit = (part: string) => page.locator(`.anatomy-figure [data-part="${part}"] path`).first();
  await expect(lit('os')).toHaveCSS('stroke-opacity', '1');
  await expect(lit('agent')).not.toHaveCSS('stroke-opacity', '1');
});

test('the footer leads to the anatomy', async ({ page }) => {
  await page.goto('/');
  // The home page's own section on the anatomy is off for now (app/(home)/page.tsx).
  // const shown = page.locator('.home-anatomy');
  // await expect(shown.getByRole('heading', { name: 'The anatomy of the menu bar' })).toBeVisible();
  // await expect(shown.getByRole('link', { name: 'The anatomy of the menu bar' })).toHaveAttribute(
  //   'href',
  //   '/anatomy',
  // );
  // await expect(shown.locator('svg[role="img"]')).toBeVisible();
  await expect(
    page.locator('footer').last().getByRole('link', { name: 'The anatomy of the menu bar' }),
  ).toHaveAttribute('href', '/anatomy');
});

test('with motion turned down the anatomy is whole from the start', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/anatomy');
  await expect(page.locator('.anatomy-figure [data-strip="thaw"]')).toHaveCSS('opacity', '1');
  await expect(page.locator('.anatomy-crop')).toHaveCount(5);
  for (const crop of await page.locator('.anatomy-crop').all()) await expect(crop).toBeVisible();
});

test('the anatomy has a Markdown form', async ({ request }) => {
  const response = await request.get('/anatomy.md');
  expect(response.headers()['content-type']).toContain('text/markdown');
  expect(await response.text()).toContain('MenuBarAgent');
});
