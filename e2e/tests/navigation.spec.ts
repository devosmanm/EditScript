import { expect, test } from '../fixtures';

// Finding things and getting around: search, menus, landing pages, Settings, the skip link.

test.describe('navigation', () => {
  test.beforeEach(async ({ page, account }) => {
    const { collection } = await account.api.seed('Library', ['Borrow book', 'Return book']);
    await account.api.folder(collection.id, 'Members');
    await page.goto('/');
    await expect(page.getByRole('list', { name: 'Collections' })).toBeVisible();
  });

  test('Ctrl+K finds a request, and Enter opens it', async ({ page }) => {
    await page.keyboard.press('Control+K');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole('combobox', { name: 'Search requests and collections' });
    await expect(input).toBeFocused();

    await input.fill('return');
    const option = dialog.getByRole('option', { name: /Return book/ });
    await expect(option).toHaveAttribute('aria-selected', 'true');
    await expect(option).toContainText('Library');
    await page.keyboard.press('Enter');

    await expect(dialog).toHaveCount(0);
    await expect(page).toHaveURL(/\/requests\/[0-9a-f-]+$/);
    await expect(
      page.locator('[id^="tab-panel-"]:not([hidden])').getByLabel('Name', { exact: true }),
    ).toHaveValue('Return book');
  });

  test('the search dialog closes with Escape and says when nothing matches', async ({ page }) => {
    await page.getByRole('button', { name: 'Open search' }).click();
    const dialog = page.getByRole('dialog', { name: 'Search' });
    await dialog.getByRole('combobox').fill('zzzzzz');
    await expect(dialog.getByText(/No matches for/)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('the sidebar search filters the tree and offers a way back', async ({ page }) => {
    const tree = page.getByRole('navigation', { name: 'Collections' });
    await page.getByLabel('Search collections and requests').fill('borrow');
    await expect(tree.getByRole('link', { name: /Borrow book/ })).toBeVisible();
    await expect(tree.getByRole('link', { name: /Return book/ })).toHaveCount(0);

    await page.getByLabel('Search collections and requests').fill('nothing like this');
    await expect(page.getByText(/No matches for/)).toBeVisible();
    await page.getByRole('button', { name: 'Clear search' }).click();
    await expect(tree.getByRole('link', { name: /Return book/ })).toBeVisible();
  });

  test('a collection page lists its contents and creates a folder', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Collections' })
      .getByRole('link', { name: 'Library' })
      .click();
    await expect(page.getByRole('heading', { name: 'Library', level: 1 })).toBeVisible();
    await expect(page.getByText('2 requests · 1 folder')).toBeVisible();
    await expect(page.getByRole('region', { name: 'Requests' }).getByRole('link')).toHaveCount(2);

    await page.getByRole('button', { name: 'New folder', exact: true }).click();
    await page.getByLabel('Folder name').fill('Staff');
    await page.getByRole('button', { name: 'Create folder' }).click();
    await expect(
      page.getByRole('region', { name: 'Folders' }).getByRole('link', { name: /Staff/ }),
    ).toBeVisible();
  });

  test('an empty collection says what to do next', async ({ page }) => {
    await page.getByRole('button', { name: 'New', exact: true }).click();
    await page.getByRole('menuitem', { name: 'New collection' }).click();
    await page.getByLabel('Collection name').fill('Empty one');
    await page.getByRole('button', { name: 'Create collection' }).click();

    await page
      .getByRole('navigation', { name: 'Collections' })
      .getByRole('link', { name: 'Empty one' })
      .click();
    await expect(page.getByText('Nothing here yet')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Create request' })).toBeVisible();
  });

  test('menus work by keyboard: open, move, close, and focus goes back', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'New', exact: true });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    const items = page.getByRole('menu', { name: 'New' }).getByRole('menuitem');
    await expect(items.first()).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(items.nth(1)).toBeFocused();
    await page.keyboard.press('End');
    await expect(items.last()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('Settings shows the account, and the footer says the API is reachable', async ({
    page,
    account,
  }) => {
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Settings' })
      .click();
    await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Account' })).toContainText(account.email);
    await expect(page.getByRole('region', { name: 'Workspace' })).toContainText('Owner');
    await expect(page.getByText('Connected to API')).toBeVisible();
  });

  test('the skip link is the first thing a keyboard user reaches', async ({ page }) => {
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('a missing page and a missing request say so plainly', async ({ page }) => {
    await page.goto('/nowhere');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

    await page.goto('/requests/00000000-0000-4000-8000-000000000000');
    await expect(page.getByText('This request no longer exists.')).toBeVisible();
  });
});
