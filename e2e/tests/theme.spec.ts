import { expect, test } from '../fixtures';

// The light and dark theme in a real browser: it is chosen in the header, remembered after the page
// is closed and opened again, and shown before the app starts (no flash of the other theme).

const background = (page: import('@playwright/test').Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe('theme', () => {
  test('dark is chosen in the header and is still there after a reload and in a new tab', async ({
    page,
    account,
    context,
  }) => {
    expect(account.email).toContain('@');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const light = await background(page);

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await background(page)).not.toBe(light);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

    // Another tab of the same browser opens straight into dark.
    const other = await context.newPage();
    await other.goto('/settings');
    await expect(other.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(other.getByLabel('Dark', { exact: true })).toBeChecked();
    await other.close();
  });

  test('the saved theme is applied before the app starts, so there is no light flash', async ({
    page,
    account,
  }) => {
    expect(account.email).toContain('@');
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    // Look at the page the moment the document is parsed, before any app code ran.
    await page.route('**/src/main.tsx*', (route) => route.abort());
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('Settings can follow the device: a dark device shows dark, a light one shows light', async ({
    page,
    account,
  }) => {
    expect(account.email).toContain('@');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/settings');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByLabel('Same as my device')).toBeChecked();

    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.getByLabel('Dark', { exact: true }).check();
    await page.emulateMedia({ colorScheme: 'light' });
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
