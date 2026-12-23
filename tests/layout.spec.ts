import { type Page, expect, test } from '@playwright/test';

const HEADER_HEIGHT = 76;

const computerSizes = [
  [1280, 800],
  [1366, 620],
  [1536, 730],
  [1920, 960],
  [1100, 650],
  [900, 560],
] as const;

/** Scrolls from top to bottom and runs `read` in the page at every stop. */
async function readWhileScrolling<T>(page: Page, step: number, read: () => T): Promise<T[]> {
  await page.evaluate(() => document.fonts.ready);
  return page.evaluate(
    async ({ step, source }) => {
      const read = new Function(`return (${source})()`) as () => T;
      const results: T[] = [];
      const end = document.documentElement.scrollHeight - innerHeight;
      for (let y = 0; ; y = Math.min(y + step, end)) {
        scrollTo(0, y);
        // Scroll-driven animations catch up on the next frame.
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        results.push(read());
        if (y >= end) return results;
      }
    },
    { step, source: read.toString() },
  );
}

/** Scrolls each card to where it rests on screen, and measures it there. */
const measureCards = (page: Page, headerHeight: number) =>
  page.evaluate(async (headerHeight) => {
    await document.fonts.ready;
    const about = document.querySelector<HTMLElement>('#about')!;
    const cards = [...document.querySelectorAll<HTMLElement>('#about .glass, .panel')];
    const isPinned = (element: Element) => getComputedStyle(element).position === 'sticky';

    // Measured before scrolling, while no card is pinned yet.
    const restingPlaces = cards.map((card) => {
      if (about.contains(card) && isPinned(about.firstElementChild!)) {
        return about.offsetTop + about.offsetHeight - innerHeight;
      }
      let top = 0;
      for (let node: HTMLElement | null = card; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
      return top - (isPinned(card) ? parseFloat(getComputedStyle(card).top) : headerHeight);
    });

    // Pinned panels keep growing into place while the next ones arrive, so measure
    // them all once the last one has pinned and the whole stack is at rest.
    const stackAtRest = restingPlaces.at(-1)! + innerHeight * 0.1;

    const results = [];
    for (const [index, card] of cards.entries()) {
      scrollTo(0, isPinned(card) ? stackAtRest : restingPlaces[index]);
      // Scroll-driven animations catch up on the next frame.
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const box = card.getBoundingClientRect();
      const last = card.querySelector('.lines > :last-child, .words > :last-child')!;
      results.push({
        name: card.querySelector('h2')!.textContent!,
        top: box.top,
        bottom: box.bottom,
        width: box.width,
        height: box.height,
        settled: getComputedStyle(last).opacity === '1' && Math.abs(box.width - card.offsetWidth) < 0.6,
        contentInside: last.getBoundingClientRect().bottom <= box.bottom,
      });
    }
    return results;
  }, headerHeight);

for (const [width, height] of computerSizes) {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test(`About and every project panel fit below the header at ${width}x${height}, motion ${reducedMotion}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion });
      await page.goto('/');
      const cards = await measureCards(page, HEADER_HEIGHT);
      expect(cards.map((card) => card.name)).toEqual([
        'About me',
        'HotelFlow AI',
        'Recruit Lens',
        'Ticket-IQ',
        'Cardiac risk app',
      ]);

      for (const card of cards) {
        expect(card, card.name).toMatchObject({ settled: true, contentInside: true });
        // Scroll positions round to whole pixels, so allow one.
        expect(card.top, `${card.name} top`).toBeGreaterThanOrEqual(HEADER_HEIGHT - 1);
        expect(card.bottom, `${card.name} bottom`).toBeLessThanOrEqual(height + 1);
      }

      // Every card is as wide as the header pill, which fills the screen between its side gaps.
      const pill = await page.locator('.bar .wrap > *').first().evaluate((element) => element.getBoundingClientRect().width);
      expect(pill, 'header width').toBeGreaterThan(width * 0.9);
      for (const card of cards) expect(card.width, `${card.name} width`).toBeCloseTo(pill, 0);

      const [, firstPanel, ...otherPanels] = cards;
      for (const panel of otherPanels) {
        expect(panel.width, `${panel.name} width`).toBeCloseTo(firstPanel.width, 0);
        expect(panel.height, `${panel.name} height`).toBeCloseTo(firstPanel.height, 0);
      }
    });
  }
}

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1366, 620],
  [1920, 960],
] as const) {
  test(`no sideways scroll, and nothing covers the header, at ${width}x${height}`, async ({ page, browserName }) => {
    // WebKit draws the blur without a graphics card in CI, which takes several times longer.
    test.slow(browserName === 'webkit');
    await page.setViewportSize({ width, height });
    await page.goto('/');

    const stops = await readWhileScrolling(page, 200, () => {
      const page = document.documentElement;
      scrollBy(200, 0);
      const covered = [0.02, 0.25, 0.5, 0.75, 0.98].flatMap((x) =>
        [2, 38, 74].filter((y) => !document.elementFromPoint(page.clientWidth * x, y)?.closest('.bar')),
      );
      return { sideways: scrollX, extraWidth: page.scrollWidth - page.clientWidth, covered: covered.length };
    });

    for (const stop of stops) expect(stop).toEqual({ sideways: 0, extraWidth: 0, covered: 0 });
    // The strip behind the pill must be solid, or content would show through it.
    await expect(page.locator('.bar')).toHaveCSS('background-color', /^rgb\(/);
  });
}

test('scroll animations survive the production build', async ({ page }) => {
  await page.goto('/');
  test.skip(
    !(await page.evaluate(() => CSS.supports('animation-timeline: view()'))),
    'This browser has no scroll-driven animations, so it shows everything at once.',
  );
  const name = page.locator('h1 span').first();
  await expect(name).toHaveCSS('opacity', '1');
  await page.evaluate(() => scrollTo(0, innerHeight / 2));
  await expect(name).not.toHaveCSS('opacity', '1');
});

test('project panels are solid, because blurring behind the stack made laptops lag', async ({ page }) => {
  await page.goto('/');
  for (const panel of await page.locator('.panel').all()) {
    await expect(panel).toHaveCSS('backdrop-filter', 'none');
    await expect(panel).toHaveCSS('background-color', /^rgb\(/);
  }
});

test('header links and buttons are at least 44px high', async ({ page }) => {
  for (const width of [320, 1366]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/');
    for (const target of await page.locator('.bar a, .bar button, .btn').all()) {
      const height = await target.evaluate((element) => (element as HTMLElement).offsetHeight);
      expect(height, await target.innerText()).toBeGreaterThanOrEqual(44);
    }
  }
});
