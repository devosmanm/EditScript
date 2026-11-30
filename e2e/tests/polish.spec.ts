import { expect, test } from '../fixtures';
import type { Page } from '@playwright/test';

// Visual and interaction details that are easy to get wrong and only show in a real browser.

const panel = (page: Page) => page.locator('[id^="tab-panel-"]:not([hidden])');
const tree = (page: Page) => page.getByRole('navigation', { name: 'Collections' });

test.describe('polish', () => {
  test.beforeEach(async ({ page, account }) => {
    await account.api.seed('Polish', ['First request', 'Second request']);
    await page.goto('/');
    await expect(tree(page).getByRole('link', { name: /First request/ })).toBeVisible();
  });

  test.describe('search dialog', () => {
    test('closes with Escape after clicking inside it', async ({ page }) => {
      await page.keyboard.press('Control+K');
      const dialog = page.getByRole('dialog', { name: 'Search' });
      await expect(dialog).toBeVisible();
      // Click on the dialog's own text, so focus is no longer on the search box.
      await dialog.getByText('Showing collections').click();
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
    });

    test('closes when the dimmed screen outside it is clicked', async ({ page }) => {
      await page.getByRole('button', { name: 'Open search' }).click();
      const dialog = page.getByRole('dialog', { name: 'Search' });
      await expect(dialog).toBeVisible();
      await page.mouse.click(30, 700);
      await expect(dialog).toHaveCount(0);
    });

    test('stays open when the dialog itself is clicked', async ({ page }) => {
      await page.keyboard.press('Control+K');
      const dialog = page.getByRole('dialog', { name: 'Search' });
      await dialog.getByText('Showing collections').click();
      await expect(dialog).toBeVisible();
    });
  });

  test.describe('request tabs', () => {
    test('the active tab has its brand-colour line at the very top, across the whole tab', async ({
      page,
    }) => {
      await tree(page)
        .getByRole('link', { name: /First request/ })
        .click();
      await tree(page)
        .getByRole('link', { name: /Second request/ })
        .click();

      const strip = page.getByRole('tablist', { name: 'Open requests' });
      const active = strip.getByRole('tab', { name: /Second request/ });
      const tab = active.locator('..'); // the tab's frame: label and close button together
      await expect(tab).toHaveCSS('border-top-color', 'rgb(103, 103, 243)');
      await expect(tab).toHaveCSS('border-top-width', '2px');

      const [frame, bar, label, close] = await Promise.all([
        tab.boundingBox(),
        page.locator('div.sticky.top-0').filter({ has: strip }).boundingBox(),
        active.boundingBox(),
        tab.getByRole('button', { name: /Close/ }).boundingBox(),
      ]);
      // Flush with the top of the strip, and covering both the label and the close button.
      expect(Math.abs((frame?.y ?? 99) - (bar?.y ?? 0))).toBeLessThanOrEqual(1);
      expect(frame?.x ?? 0).toBeLessThanOrEqual((label?.x ?? 0) + 1);
      expect((frame?.x ?? 0) + (frame?.width ?? 0)).toBeGreaterThanOrEqual(
        (close?.x ?? 0) + (close?.width ?? 0) - 1,
      );
    });

    test('hovering another tab gives it colour', async ({ page }) => {
      await tree(page)
        .getByRole('link', { name: /First request/ })
        .click();
      await tree(page)
        .getByRole('link', { name: /Second request/ })
        .click();
      const other = page
        .getByRole('tablist', { name: 'Open requests' })
        .getByRole('tab', { name: /First request/ });
      const before = await other.evaluate((el) => getComputedStyle(el).color);
      await other.hover();
      await expect.poll(() => other.evaluate((el) => getComputedStyle(el).color)).not.toBe(before);
      await expect(other).toHaveCSS('color', 'rgb(82, 82, 217)');
    });
  });

  test.describe('request name field', () => {
    test('is a compact title with a soft glow, not a tall box with a heavy shadow', async ({
      page,
    }) => {
      await tree(page)
        .getByRole('link', { name: /First request/ })
        .click();
      const name = panel(page).getByLabel('Name', { exact: true });
      const height = (await name.boundingBox())?.height ?? 999;
      expect(height).toBeLessThanOrEqual(40);

      await name.focus();
      await expect
        .poll(() => name.evaluate((el) => getComputedStyle(el).boxShadow))
        .toMatch(/0px 0px 0px 2px/); // 2px, not the 3px used on form fields
    });

    test('an invalid name shows a soft red outline', async ({ page }) => {
      await tree(page)
        .getByRole('link', { name: /First request/ })
        .click();
      const name = panel(page).getByLabel('Name', { exact: true });
      await name.fill('');
      await name.focus();
      await expect(name).toHaveAttribute('aria-invalid', 'true');
      await expect(name).toHaveCSS('border-top-color', 'rgb(185, 28, 28)');
      await expect
        .poll(() => name.evaluate((el) => getComputedStyle(el).boxShadow))
        .toMatch(/0px 0px 0px 2px/);
    });
  });

  test.describe('empty rows', () => {
    test('Params, Headers and Form fields each show one empty row to type in', async ({ page }) => {
      await tree(page)
        .getByRole('link', { name: /First request/ })
        .click();
      const p = panel(page);
      await expect(p.getByLabel('Parameter name 1')).toBeVisible();
      await expect(p.getByLabel('Parameter value 1')).toBeVisible();

      await p.getByRole('tab', { name: /^Headers/ }).click();
      await expect(p.getByLabel('Header name 1')).toBeVisible();

      await p.getByRole('tab', { name: /^Body/ }).click();
      await p.getByLabel('Form (URL-encoded)').check();
      await expect(p.getByLabel('Field name 1')).toBeVisible();
    });

    test('typing in the empty row keeps focus, and "Add" goes to it rather than adding a blank row', async ({
      page,
    }) => {
      await tree(page)
        .getByRole('link', { name: /First request/ })
        .click();
      const p = panel(page);
      await p.getByRole('button', { name: 'Add parameter' }).click();
      await expect(p.getByLabel('Parameter name 1')).toBeFocused();
      await expect(p.getByLabel('Parameter name 2')).toHaveCount(0);

      await page.keyboard.type('page');
      await expect(p.getByLabel('Parameter name 1')).toBeFocused();
      await expect(p.getByLabel('Parameter name 1')).toHaveValue('page');
      await p.getByRole('button', { name: 'Add parameter' }).click();
      await expect(p.getByLabel('Parameter name 2')).toBeVisible();
    });

    test('an untouched empty row is not an unsaved change', async ({ page }) => {
      await tree(page)
        .getByRole('link', { name: /First request/ })
        .click();
      await expect(panel(page).getByRole('status').filter({ hasText: /Saved/ })).toBeVisible();
      await expect(
        panel(page).getByRole('status').filter({ hasText: 'Unsaved changes' }),
      ).toHaveCount(0);
    });

    test('environment variables show an empty row too', async ({ page }) => {
      await page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Environments' })
        .click();
      await page.locator('#env-name').fill('Local');
      await page.getByRole('button', { name: 'Create environment' }).click();
      await expect(page.getByLabel('Variable name 1')).toBeVisible();
      await expect(page.getByLabel('Variable value 1')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Remove variable 1' })).toBeDisabled();
    });
  });

  test.describe('sidebar', () => {
    test('items are medium weight, and hovering colours them in the brand tint', async ({
      page,
    }) => {
      const link = tree(page).getByRole('link', { name: /Second request/ });
      await expect(link).toHaveCSS('font-weight', '500');
      const nav = page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'History' });
      await expect(nav).toHaveCSS('font-weight', '500');

      const grey = 'rgb(239, 240, 245)'; // the old neutral hover
      await link.hover();
      await expect(link).toHaveCSS('color', 'rgb(82, 82, 217)');
      expect(await link.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(grey);

      await nav.hover();
      await expect(nav).toHaveCSS('color', 'rgb(82, 82, 217)');
      expect(await nav.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(grey);
    });

    test('collection and folder names are also medium weight', async ({ page }) => {
      await expect(tree(page).getByRole('link', { name: 'Polish' })).toHaveCSS(
        'font-weight',
        '600',
      );
    });
  });
});
