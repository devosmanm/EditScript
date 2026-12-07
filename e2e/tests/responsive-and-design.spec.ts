import { expect, test } from '../fixtures';
import type { Page } from '@playwright/test';

// Layout at different screen sizes, and the approved design (docs/design.md section 19) checked in
// the real CSS the browser applies, not in the source files.

const SIZES = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'tablet', width: 800, height: 1000 },
  { name: 'phone', width: 390, height: 844 },
  { name: 'small phone', width: 360, height: 780 },
] as const;

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const main = document.querySelector('#main-content') as HTMLElement | null;
    return {
      page: document.documentElement.scrollWidth - window.innerWidth,
      main: main ? main.scrollWidth - main.clientWidth : 0,
    };
  });
}

const rgb = (color: string) => (color.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
const luminance = ([r, g, b]: number[]) => {
  const channel = (v: number) => {
    const s = (v ?? 0) / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r ?? 0) + 0.7152 * channel(g ?? 0) + 0.0722 * channel(b ?? 0);
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(rgb(a)), luminance(rgb(b))].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

test.describe('responsive layout', () => {
  let requestPath = '';
  test.beforeEach(async ({ account }) => {
    const { requests } = await account.api.seed('Wide', [
      'A request with a fairly long name to test wrapping',
    ]);
    requestPath = `/requests/${requests[0]?.id}`;
  });

  for (const size of SIZES) {
    test(`${size.name} (${size.width}px): no sideways scrolling on the main screens`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      for (const path of ['/', requestPath, '/history', '/settings', '/environments']) {
        await page.goto(path);
        await expect(page.getByRole('main').first()).toBeVisible();
        const overflow = await horizontalOverflow(page);
        expect(overflow.page, `page overflow on ${path}`).toBeLessThanOrEqual(1);
        expect(overflow.main, `content overflow on ${path}`).toBeLessThanOrEqual(1);
      }
    });
  }

  test('phone: Send and the URL stay on screen and usable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(requestPath);
    const panel = page.locator('[id^="tab-panel-"]:not([hidden])');
    for (const locator of [
      panel.getByRole('button', { name: 'Send', exact: true }),
      panel.getByLabel('URL', { exact: true }),
      panel.getByRole('button', { name: 'Save', exact: true }),
    ]) {
      await expect(locator).toBeVisible();
      const box = await locator.boundingBox();
      expect(box).not.toBeNull();
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(391);
      expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
    }
    expect(
      (await panel.getByLabel('URL', { exact: true }).boundingBox())?.width ?? 0,
    ).toBeGreaterThan(150);
  });

  test('tablet: the sidebar is a drawer that closes on navigation and on Escape', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 800, height: 1000 });
    await page.goto('/');
    const sidebar = page.getByRole('complementary', { name: 'Sidebar' });
    await expect(sidebar).toBeHidden();

    await page.getByRole('button', { name: 'Show sidebar' }).click();
    await expect(sidebar).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sidebar).toBeHidden();

    await page.getByRole('button', { name: 'Show sidebar' }).click();
    await sidebar.getByRole('link', { name: 'History' }).click();
    await expect(page.getByRole('heading', { name: 'History', level: 1 })).toBeVisible();
    await expect(sidebar).toBeHidden();
  });

  test('desktop: the sidebar folds to a strip of icons and opens again', async ({ page }) => {
    await page.goto('/');
    const sidebar = page.getByRole('complementary', { name: 'Sidebar' });
    const tree = page.getByRole('navigation', { name: 'Collections' });
    await expect(sidebar).toBeVisible();
    await expect(tree).toBeVisible();
    const open = (await sidebar.boundingBox())?.width ?? 0;

    await page.getByRole('button', { name: 'Hide sidebar' }).click();
    // Only the icons stay: the strip is narrow, the tree is gone, and the links keep their names.
    await expect(tree).toHaveCount(0);
    await expect(sidebar.getByRole('link', { name: 'History' })).toBeVisible();
    expect((await sidebar.boundingBox())?.width ?? 999).toBeLessThan(open / 2);

    await page.getByRole('button', { name: 'Show sidebar' }).click();
    await expect(tree).toBeVisible();
  });

  test('resizing keeps what the user typed', async ({ page }) => {
    await page.goto(requestPath);
    const panel = page.locator('[id^="tab-panel-"]:not([hidden])');
    await panel.getByLabel('Name', { exact: true }).fill('Typed before resizing');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(panel.getByLabel('Name', { exact: true })).toHaveValue('Typed before resizing');
    await expect(panel.getByRole('status').filter({ hasText: 'Unsaved changes' })).toBeVisible();
  });
});

test.describe('approved design, as the browser renders it', () => {
  let requestPath = '';
  test.beforeEach(async ({ account }) => {
    const { requests } = await account.api.seed('Design', ['Design check']);
    requestPath = `/requests/${requests[0]?.id}`;
  });

  test('the primary button is the brand indigo #6767F3', async ({ page }) => {
    await page.goto(requestPath);
    const send = page
      .locator('[id^="tab-panel-"]:not([hidden])')
      .getByRole('button', { name: 'Send', exact: true });
    await expect(send).toHaveCSS('background-color', 'rgb(103, 103, 243)');
    await expect(send).toHaveCSS('color', 'rgb(255, 255, 255)');
  });

  test('white text on the brand indigo reaches WCAG AA (4.5:1)', async ({ page }) => {
    // KNOWN GAP, recorded in docs/design.md (sections 25 and 27): the specified pairing measures
    // 4.36:1. This test is expected to fail until the owner decides on the button colour; if the
    // colour is changed it will start passing and Playwright will say so.
    test.fail(true, 'White on #6767F3 is 4.36:1, below 4.5:1. Needs an owner decision.');
    await page.goto(requestPath);
    const send = page
      .locator('[id^="tab-panel-"]:not([hidden])')
      .getByRole('button', { name: 'Send', exact: true });
    const [background, color] = await send.evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.backgroundColor, style.color];
    });
    expect(contrast(background as string, color as string)).toBeGreaterThanOrEqual(4.5);
  });

  test('keyboard focus is clearly visible, in the brand colour', async ({ page }) => {
    await page.goto(requestPath);
    const send = page
      .locator('[id^="tab-panel-"]:not([hidden])')
      .getByRole('button', { name: 'Send', exact: true });
    // Reach it with the keyboard, as a keyboard user would.
    await send.focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(send).toBeFocused();
    // The ring fades in, so wait for it rather than reading it mid-animation.
    await expect
      .poll(() =>
        send.evaluate((el) => {
          const style = getComputedStyle(el);
          return `${style.outlineStyle} ${style.outlineWidth} ${style.boxShadow}`;
        }),
      )
      .toMatch(/103, 103, 243/);
  });

  test('active navigation is a light indigo tint with indigo text, not a solid fill', async ({
    page,
  }) => {
    await page.goto('/');
    const active = page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Dashboard' });
    await expect(active).toHaveCSS('background-color', 'rgb(245, 245, 255)');
    await expect(active).toHaveCSS('color', 'rgb(82, 82, 217)');
    const idle = page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'History' });
    await expect(idle).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  });

  // Methods are coloured as in Postman (approved 2026-11-28, docs/design.md section 19).
  test('HTTP methods are quiet text: coloured by method, no fill', async ({ page }) => {
    await page.goto('/');
    const label = page
      .getByRole('navigation', { name: 'Collections' })
      .locator('.method-badge')
      .first();
    await expect(label).toHaveText('GET');
    await expect(label).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(label).toHaveCSS('color', 'rgb(4, 120, 87)'); // --color-method-get
  });

  test('the interface uses the approved fonts and a light page background', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/Inter/);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(247, 248, 252)');
    await page.goto(requestPath);
    const url = page.locator('[id^="tab-panel-"]:not([hidden])').getByLabel('URL', { exact: true });
    expect(await url.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(
      /JetBrains Mono|monospace/,
    );
  });

  test('delete confirmations use the danger red and name what will be deleted', async ({
    page,
  }) => {
    await page.goto(requestPath);
    const panel = page.locator('[id^="tab-panel-"]:not([hidden])');
    await panel.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Delete' }).click();
    const confirm = panel.getByRole('group', { name: 'Confirm deleting this request' });
    await expect(confirm).toBeVisible();
    await expect(confirm.getByRole('button', { name: 'Confirm delete' })).toHaveCSS(
      'background-color',
      'rgb(185, 28, 28)',
    );
    // Cancelling changes nothing.
    await confirm.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'Close Design check' })).toBeVisible();
  });
});
