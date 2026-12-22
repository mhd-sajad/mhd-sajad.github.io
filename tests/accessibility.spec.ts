import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const colorScheme of ['dark', 'light'] as const) {
  for (const path of ['/', '/404.html']) {
    test(`axe finds no problems on ${path} in ${colorScheme}`, async ({ page }) => {
      // Reduced motion shows everything at once, so axe can check all of it.
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target) }))).toEqual([]);
    });
  }
}

test('the skip link is the first stop and moves to the content', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari only tabs to links when its own setting is on.');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('every link and button reached with Tab is visible and not covered', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari only tabs to links when its own setting is on.');
  await page.setViewportSize({ width: 1366, height: 700 });
  await page.goto('/');
  const count = await page.locator('a[href], button').count();

  for (const key of ['Tab', 'Shift+Tab']) {
    for (let press = 0; press < count; press++) {
      await page.keyboard.press(key);
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const problem = await page.evaluate(() => {
        const focused = document.activeElement!;
        if (!focused.matches('a, button')) return null;
        const box = focused.getClientRects()[0];
        const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        const covered = !(top && (focused.contains(top) || top.contains(focused)));
        const faded = focused.closest('p') && getComputedStyle(focused.closest('p')!).opacity !== '1';
        return covered || faded ? focused.textContent : null;
      });
      expect(problem, `${key} press ${press + 1}`).toBeNull();
    }
  }
});
