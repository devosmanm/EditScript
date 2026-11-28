import { expect, test } from '../fixtures';
import type { Page } from '@playwright/test';

// Move, Move up and Move down in a real browser, checked on screen and in what the server holds.

type Node = {
  id: string;
  name: string;
  requests: { id: string; name: string }[];
  folders: Node[];
};

const treeLinks = (page: Page) =>
  page.getByRole('navigation', { name: 'Collections' }).locator('a[href^="/requests/"]');
const names = async (page: Page) =>
  (await treeLinks(page).allTextContents()).map((text) =>
    text.replace(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)/, '').trim(),
  );

async function serverTree(page: Page, workspaceId: string): Promise<Node[]> {
  const response = await page.request.get(`/api/v1/workspaces/${workspaceId}/collections`);
  return ((await response.json()) as { data: Node[] }).data;
}

const menu = async (page: Page, forName: string, item: string) => {
  await page.getByRole('button', { name: `Actions for ${forName}` }).click();
  await page.getByRole('menuitem', { name: item, exact: true }).click();
};

test.describe('move and reorder', () => {
  let shopId = '';
  test.beforeEach(async ({ page, account }) => {
    const { collection } = await account.api.seed('Shop', ['First', 'Second', 'Third'], {
      ordered: true,
    });
    shopId = collection.id;
    const [orders, billing] = await Promise.all([
      account.api.folder(collection.id, 'Orders'),
      account.api.folder(collection.id, 'Billing'),
    ]);
    await Promise.all([
      account.api.folder(collection.id, 'Returns', orders.id),
      account.api.collection('Other').then((other) => account.api.folder(other.id, 'Archive')),
    ]);
    void billing;
    await page.goto('/');
    await expect(treeLinks(page).first()).toBeVisible();
  });

  test('Move down and Move up change the order, and the order is kept after a reload', async ({
    page,
  }) => {
    expect(await names(page)).toEqual(['First', 'Second', 'Third']);

    await page.getByRole('button', { name: 'Actions for First' }).click();
    await expect(page.getByRole('menuitem', { name: 'Move up' })).toBeDisabled();
    await page.getByRole('menuitem', { name: 'Move down' }).click();
    await expect.poll(() => names(page)).toEqual(['Second', 'First', 'Third']);

    await menu(page, 'Third', 'Move up');
    await expect.poll(() => names(page)).toEqual(['Second', 'Third', 'First']);

    await page.reload();
    await expect(treeLinks(page).first()).toBeVisible();
    expect(await names(page)).toEqual(['Second', 'Third', 'First']);

    // The last one cannot go further down.
    await page.getByRole('button', { name: 'Actions for First' }).click();
    await expect(page.getByRole('menuitem', { name: 'Move down' })).toBeDisabled();
  });

  test('a request moves into a folder, and it is there on the server', async ({
    page,
    account,
  }) => {
    await menu(page, 'Second', 'Move…');
    const dialog = page.getByRole('dialog', { name: 'Move Second' });
    await expect(dialog.getByRole('button', { name: 'Move here' })).toBeDisabled();
    await dialog.getByLabel('Folder', { exact: true }).selectOption({ label: 'Billing' });
    await dialog.getByRole('button', { name: 'Move here' }).click();
    await expect(dialog).toHaveCount(0);

    await expect
      .poll(async () => {
        const tree = await serverTree(page, account.api.workspaceId);
        const shop = tree.find((c) => c.id === shopId);
        return shop?.folders.find((f) => f.name === 'Billing')?.requests.map((r) => r.name);
      })
      .toEqual(['Second']);
    const shop = (await serverTree(page, account.api.workspaceId)).find((c) => c.id === shopId);
    expect(shop?.requests.map((r) => r.name)).toEqual(['First', 'Third']);
  });

  test('a request moves to the root of another collection', async ({ page, account }) => {
    await menu(page, 'Third', 'Move…');
    const dialog = page.getByRole('dialog', { name: 'Move Third' });
    await dialog.getByLabel('Collection', { exact: true }).selectOption({ label: 'Other' });
    // The folder list now belongs to the new collection, starting at its root.
    const folder = dialog.getByLabel('Folder', { exact: true });
    await expect(folder).toHaveValue('');
    await expect(folder.getByRole('option')).toHaveText(['Collection root (no folder)', 'Archive']);
    await dialog.getByRole('button', { name: 'Move here' }).click();

    await expect
      .poll(async () => {
        const other = (await serverTree(page, account.api.workspaceId)).find(
          (c) => c.name === 'Other',
        );
        return other?.requests.map((r) => r.name);
      })
      .toEqual(['Third']);
  });

  test('a folder is offered only places inside its own collection, never itself or its subfolders', async ({
    page,
    account,
  }) => {
    await menu(page, 'Orders', 'Move…');
    const dialog = page.getByRole('dialog', { name: 'Move Orders' });
    await expect(dialog.getByLabel('Collection', { exact: true })).toBeDisabled();
    await expect(dialog.getByText('only be moved within its own collection')).toBeVisible();
    await expect(dialog.getByLabel('Inside folder').getByRole('option')).toHaveText([
      'Collection root (no folder)',
      'Billing',
    ]);

    await dialog.getByLabel('Inside folder').selectOption({ label: 'Billing' });
    await dialog.getByRole('button', { name: 'Move here' }).click();
    await expect
      .poll(async () => {
        const shop = (await serverTree(page, account.api.workspaceId)).find((c) => c.id === shopId);
        return shop?.folders.find((f) => f.name === 'Billing')?.folders.map((f) => f.name);
      })
      .toEqual(['Orders']);
  });

  test('a collection has no Move action', async ({ page }) => {
    await page.getByRole('button', { name: 'Actions for Shop' }).click();
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: /Move/ })).toHaveCount(0);
  });

  test('moving the request that is open keeps its unsaved edits', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Collections' })
      .getByRole('link', { name: /Second/ })
      .click();
    const panel = page.locator('[id^="tab-panel-"]:not([hidden])');
    await panel.getByLabel('Name', { exact: true }).fill('Second, edited');

    await panel.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Move…' }).click();
    const dialog = page.getByRole('dialog', { name: 'Move Second' });
    await dialog.getByLabel('Folder', { exact: true }).selectOption({ label: 'Billing' });
    await dialog.getByRole('button', { name: 'Move here' }).click();
    await expect(dialog).toHaveCount(0);

    // The breadcrumb follows the move; the edit is untouched.
    await expect(panel.getByRole('navigation', { name: 'Breadcrumb' })).toContainText('Billing');
    await expect(panel.getByLabel('Name', { exact: true })).toHaveValue('Second, edited');
    await expect(panel.getByRole('status').filter({ hasText: 'Unsaved changes' })).toBeVisible();
  });
});
