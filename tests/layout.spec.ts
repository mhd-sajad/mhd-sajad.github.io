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

for (const [width, height] of computerSizes) {
  test(`About and every project panel fit below the header at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');

    const stops = await readWhileScrolling(page, 50, () =>
      [...document.querySelectorAll('#about .glass, .panel')].map((card) => {
        const box = card.getBoundingClientRect();
        const last = card.querySelector('.lines > :last-child, .words > :last-child')!;
        return {
          name: card.querySelector('h2')!.textContent!,
          top: box.top,
          bottom: box.bottom,
          width: box.width,
          height: box.height,
          settled: getComputedStyle(last).opacity === '1' && Math.abs(box.width - (card as HTMLElement).offsetWidth) < 0.5,
          contentInside: last.getBoundingClientRect().bottom <= box.bottom,
        };
      }),
    );

    const names = stops[0].map((card) => card.name);
    expect(names).toEqual(['About me', 'HotelFlow AI', 'Recruit Lens', 'Ticket-IQ', 'Cardiac risk app']);

    for (const [index, name] of names.entries()) {
      const fits = stops
        .map((cards) => cards[index])
        .some((card) => card.settled && card.contentInside && card.top >= HEADER_HEIGHT && card.bottom <= height);
      expect(fits, `${name} fits on screen`).toBe(true);
    }

    const panels = stops.at(-1)!.slice(1);
    for (const panel of panels) {
      expect(panel.width, `${panel.name} width`).toBeCloseTo(panels[0].width, 0);
      expect(panel.height, `${panel.name} height`).toBeCloseTo(panels[0].height, 0);
    }
  });
}

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [768, 1024],
  [1366, 620],
  [1920, 960],
] as const) {
  test(`no sideways scroll, and nothing covers the header, at ${width}x${height}`, async ({ page }) => {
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
