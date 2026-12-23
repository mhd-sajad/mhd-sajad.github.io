import { type Page, expect, test } from '@playwright/test';

const DARK = 'rgb(5, 10, 28)';
const LIGHT = 'rgb(230, 238, 251)';

/** Names every piece of content that is transparent, hidden or outside the page. */
const findHiddenContent = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('main :is(h1, h2, h3, p, li, a, img), footer :is(h2, a)')]
      .filter((element) => {
        for (let node: Element | null = element; node; node = node.parentElement) {
          const style = getComputedStyle(node);
          if (style.opacity !== '1' || style.visibility !== 'visible' || style.transform !== 'none') return true;
        }
        const box = element.getBoundingClientRect();
        return box.width === 0 || box.height === 0;
      })
      .map((element) => element.textContent || element.getAttribute('alt')),
  );

test('no console errors or failed requests, and no requests to other sites', async ({ page, baseURL }) => {
  const problems: string[] = [];
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith('data:')) problems.push(`third party: ${request.url()}`);
  });
  await page.goto('/');
  for (const image of await page.locator('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveJSProperty('complete', true);
  }
  expect(problems).toEqual([]);
});

for (const [system, own, other] of [
  ['dark', DARK, LIGHT],
  ['light', LIGHT, DARK],
] as const) {
  test(`theme follows a ${system} system, then remembers the visitor's choice`, async ({ page }) => {
    const opposite = system === 'dark' ? 'light' : 'dark';
    await page.emulateMedia({ colorScheme: system });
    await page.goto('/');
    const header = page.locator('.bar');
    await expect(header).toHaveCSS('background-color', own);

    await page.getByRole('button', { name: `Switch to ${opposite} mode` }).click();
    await expect(header).toHaveCSS('background-color', other);

    await page.reload();
    await expect(header).toHaveCSS('background-color', other);
    await expect(page.getByRole('button', { name: `Switch to ${system} mode` })).toBeVisible();
    for (const meta of await page.locator('meta[name="theme-color"]').all()) {
      await expect(meta).toHaveAttribute('content', opposite === 'dark' ? '#050a1c' : '#e6eefb');
    }
  });
}

test('all content shows with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await findHiddenContent(page)).toEqual([]);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'light' });

  test('the page follows the system theme and hides the switch', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.bar')).toHaveCSS('background-color', LIGHT);
    await expect(page.locator('#theme')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cardiac risk app' })).toBeVisible();
  });
});

test('both Download CV links download the PDF', async ({ page }) => {
  await page.goto('/');
  const links = page.getByRole('link', { name: 'Download CV' });
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) {
    const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
    expect(download.suggestedFilename()).toBe('Muhammed_Sajad_CV.pdf');
  }
});

for (const path of ['/', '/404.html']) {
  test(`internal links and files on ${path} resolve`, async ({ page, request }) => {
    await page.goto(path);
    const urls = await page.evaluate(() => {
      const found = [...document.querySelectorAll('a[href], link[href]')].map((element) => element.getAttribute('href')!);
      for (const image of document.querySelectorAll('img')) {
        found.push(image.getAttribute('src')!, ...image.srcset.split(', ').map((entry) => entry.split(' ')[0]));
      }
      const shared = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
      if (shared) found.push(shared.content);
      return [...new Set(found)]
        .map((url) => new URL(url.replace('https://mhdsajad.me', location.origin), location.href))
        .filter((url) => url.origin === location.origin)
        .map(({ pathname, hash }) => ({ pathname, hash }));
    });
    expect(urls.length).toBeGreaterThan(5);

    for (const { pathname, hash } of urls) {
      const response = await request.get(pathname);
      expect(response.status(), pathname).toBe(200);
      if (hash) expect(await response.text(), hash).toContain(`id="${hash.slice(1)}"`);
    }
  });
}

test('an unknown address shows the 404 page', async ({ page }) => {
  const response = await page.goto('/nothing-here');
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page).toHaveTitle('Muhammed Sajad | AI Engineer, GenAI and MLOps');
});

test('project links open in a new tab and keep the portfolio open', async ({ page, context }) => {
  // Stand in for the other sites, so the test needs no network.
  await context.route(/^https:\/\//, (route) => route.fulfill({ body: 'A project' }));
  await page.goto('/');
  const links = page.locator('#work a');
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAccessibleName(/\(opens in a new tab\)$/);
  }
  const [opened] = await Promise.all([context.waitForEvent('page'), links.first().click()]);
  await expect(opened).toHaveURL('https://hotelflow.mhdsajad.me/');
  await expect(page).toHaveURL('/');
});
