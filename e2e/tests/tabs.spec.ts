import { browserLeftovers, expect, test } from '../fixtures';
import type { Page } from '@playwright/test';

// The request tabs in a real browser: state kept per tab, the close question, the limit of 8,
// and what survives a reload (only the ids of the open requests).

const NAMES = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'India'];

const sidebarLink = (page: Page, name: string) =>
  page
    .getByRole('navigation', { name: 'Collections' })
    .getByRole('link', { name: new RegExp(`${name}$`) });
const strip = (page: Page) => page.getByRole('tablist', { name: 'Open requests' });
const panel = (page: Page) => page.locator('[id^="tab-panel-"]:not([hidden])');
const nameField = (page: Page) => panel(page).getByLabel('Name', { exact: true });

async function open(page: Page, name: string) {
  await sidebarLink(page, name).click();
  await expect(nameField(page)).toHaveValue(name);
}

test.describe('request tabs', () => {
  test.beforeEach(async ({ page, account }) => {
    await account.api.seed('Greek', NAMES);
    await page.goto('/');
    await expect(page.getByRole('list', { name: 'Collections' })).toBeVisible();
  });

  test('each request opens in its own tab, and an open one is focused, not duplicated', async ({
    page,
  }) => {
    await open(page, 'Alpha');
    await open(page, 'Bravo');
    await expect(strip(page).getByRole('tab')).toHaveCount(2);

    await sidebarLink(page, 'Alpha').click();
    await expect(nameField(page)).toHaveValue('Alpha');
    await expect(strip(page).getByRole('tab')).toHaveCount(2);
    await expect(strip(page).getByRole('tab', { name: /Alpha/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  test('unsaved edits survive switching tabs, with no question asked', async ({ page }) => {
    await open(page, 'Alpha');
    await nameField(page).fill('Alpha edited');
    await expect(
      panel(page).getByRole('status').filter({ hasText: 'Unsaved changes' }),
    ).toBeVisible();

    await open(page, 'Bravo');
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(strip(page).getByRole('tab', { name: /Alpha/ })).toContainText(
      'has unsaved edits',
    );

    await strip(page).getByRole('tab', { name: /Alpha/ }).click();
    await expect(nameField(page)).toHaveValue('Alpha edited');
    await expect(
      panel(page).getByRole('status').filter({ hasText: 'Unsaved changes' }),
    ).toBeVisible();
  });

  test('closing a tab with changes asks Save, Discard or Cancel, focusing Save first', async ({
    page,
  }) => {
    await open(page, 'Alpha');
    await nameField(page).fill('Alpha edited');
    await page.getByRole('button', { name: 'Close Alpha' }).click();

    const dialog = page.getByRole('alertdialog', { name: 'Unsaved changes' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Save' })).toBeFocused();

    // Tab stays inside the question.
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press('Tab');
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
      expect(inside).toBe(true);
    }

    // Escape means Cancel: the tab and the edit are still there.
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(nameField(page)).toHaveValue('Alpha edited');
  });

  test('Discard closes the tab and the edit is gone for good', async ({ page }) => {
    await open(page, 'Alpha');
    await nameField(page).fill('Alpha edited');
    await page.getByRole('button', { name: 'Close Alpha' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Discard' }).click();
    await expect(strip(page)).toHaveCount(0);

    await open(page, 'Alpha');
    await expect(nameField(page)).toHaveValue('Alpha');
  });

  test('Save stores the change, closes the tab, and it is still saved after a reload', async ({
    page,
  }) => {
    await open(page, 'Alpha');
    await nameField(page).fill('Alpha renamed');
    await page.getByRole('button', { name: 'Close Alpha' }).click();
    await page.getByRole('alertdialog').getByRole('button', { name: 'Save' }).click();
    await expect(strip(page)).toHaveCount(0);

    await page.reload();
    await expect(sidebarLink(page, 'Alpha renamed')).toBeVisible();
  });

  test('the ninth tab is refused with a message, and opens once a tab is closed', async ({
    page,
  }) => {
    for (const name of NAMES.slice(0, 8)) await open(page, name);
    await expect(strip(page).getByRole('tab')).toHaveCount(8);
    await expect(page.getByRole('button', { name: 'New request tab' })).toBeDisabled();

    await sidebarLink(page, 'India').click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'already have 8 request tabs' }),
    ).toBeVisible();
    await expect(strip(page).getByRole('tab')).toHaveCount(8);

    await page.getByRole('button', { name: 'Close Hotel' }).click();
    await expect(nameField(page)).toHaveValue('India');
    await expect(strip(page).getByRole('tab')).toHaveCount(8);
  });

  test('a reload reopens the open requests but not the unsaved edits', async ({ page }) => {
    await open(page, 'Alpha');
    await open(page, 'Bravo');
    await nameField(page).fill('Bravo unsaved edit');
    await page.reload();

    await expect(strip(page).getByRole('tab')).toHaveCount(2);
    await expect(nameField(page)).toHaveValue('Bravo');
    await expect(strip(page).getByRole('tab', { name: /Alpha/ })).toBeVisible();
  });

  test('only the ids of the open requests are kept in the browser', async ({ page }) => {
    await open(page, 'Alpha');
    await nameField(page).fill('A name nobody should find in storage');
    await panel(page)
      .getByRole('tab', { name: /^Headers/ })
      .click();
    await panel(page).getByRole('button', { name: 'Add header' }).click();
    await panel(page).getByLabel('Header value 1').fill('typed-header-value-xyz');

    const stored = await page.evaluate(() =>
      Object.fromEntries(
        Object.keys(window.localStorage)
          .filter((key) => key.startsWith('devapi.openTabs.'))
          .map((key) => [key, window.localStorage.getItem(key)]),
      ),
    );
    const values = Object.values(stored);
    expect(values).toHaveLength(1);
    const parsed = JSON.parse(values[0] as string) as { ids: string[]; active: string | null };
    expect(Object.keys(parsed).sort()).toEqual(['active', 'ids']);
    expect(parsed.ids).toHaveLength(1);

    const everything = await browserLeftovers(page);
    expect(everything).not.toContain('A name nobody should find');
    expect(everything).not.toContain('typed-header-value-xyz');
  });

  test('arrow keys move between tabs', async ({ page }) => {
    await open(page, 'Alpha');
    await open(page, 'Bravo');
    await strip(page).getByRole('tab', { name: /Bravo/ }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(nameField(page)).toHaveValue('Alpha');
    await expect(strip(page).getByRole('tab', { name: /Alpha/ })).toBeFocused();
    await page.keyboard.press('End');
    await expect(nameField(page)).toHaveValue('Bravo');
  });

  test('"+" opens an unsaved draft whose first Save asks where to put it', async ({ page }) => {
    await open(page, 'Alpha');
    await page.getByRole('button', { name: 'New request tab' }).click();
    await expect(strip(page).getByRole('tab')).toHaveCount(2);
    // The new tab's panel replaces the old one a moment after the tab appears: wait for it, or
    // typing can aim at the panel that is about to be hidden.
    await expect(nameField(page)).toHaveValue('');
    await nameField(page).fill('Drafted');
    await panel(page).getByLabel('URL', { exact: true }).fill('https://example.test/drafted');
    await panel(page).getByRole('button', { name: 'Create request' }).click();

    const dialog = page.getByRole('dialog', { name: 'Save Drafted' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Save here' }).click();

    // The same tab becomes the saved request, and it shows up in the sidebar.
    await expect(
      panel(page)
        .getByRole('status')
        .filter({ hasText: /^\s*✓?\s*Saved\s*$/ }),
    ).toBeVisible();
    await expect(strip(page).getByRole('tab')).toHaveCount(2);
    await expect(sidebarLink(page, 'Drafted')).toBeVisible();
  });
});
