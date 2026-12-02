import { expect, test } from '../fixtures';

// The collection runner in a real browser, against the real server. The shipped safety rules
// refuse addresses on this machine and the test addresses do not exist, so these runs show
// failures with their reasons; passing runs and value passing are covered by the client and
// server tests.

test.describe('collection runner', () => {
  test('runs the saved requests in order and reports why each one failed', async ({
    page,
    account,
  }) => {
    const { collection } = await account.api.seed('Smoke', ['Health check'], { ordered: true });
    const folder = await account.api.folder(collection.id, 'Auth');
    await account.api.saved(collection.id, 'Log in', {
      folderId: folder.id,
      method: 'POST',
      urlTemplate: '{{baseUrl}}/login',
    });

    await page.goto(`/collections/${collection.id}`);
    await page.getByRole('link', { name: 'Run', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Run: Smoke' })).toBeVisible();

    const rows = page.getByRole('list', { name: 'Requests in this run' }).locator('> li');
    await expect(rows).toHaveCount(2);
    // Folders first, as in the sidebar.
    await expect(rows.nth(0)).toHaveAttribute('aria-label', 'Log in');
    await expect(rows.nth(1)).toHaveAttribute('aria-label', 'Health check');

    await page.getByRole('button', { name: 'Run 2 requests' }).click();
    await expect(page.getByRole('status', { name: 'Run result' })).toHaveText(
      'Finished. 0 passed, 2 failed, 0 not run.',
      { timeout: 60_000 },
    );
    // A missing variable is explained; the real send reports what went wrong on the network.
    await expect(rows.nth(0)).toContainText('baseUrl');
    await expect(rows.nth(1)).toContainText(/could not|not allowed|turned off/i);

    // The send that went out is in the history, like any other.
    await page.goto('/history');
    await expect(page.getByText('Health check').first()).toBeVisible();
  });

  test('a request left out is not sent', async ({ page, account }) => {
    const { collection } = await account.api.seed('Pick', ['First', 'Second'], { ordered: true });
    await page.goto(`/collections/${collection.id}/run`);
    await page.getByRole('checkbox', { name: 'Include First' }).uncheck();
    await page.getByRole('button', { name: 'Run 1 request' }).click();
    await expect(page.getByRole('status', { name: 'Run result' })).toContainText('Finished.', {
      timeout: 60_000,
    });
    const rows = page.getByRole('list', { name: 'Requests in this run' }).locator('> li');
    await expect(rows.nth(0)).not.toContainText(/Passed|Failed/);
    await expect(rows.nth(1)).toContainText('Failed');
  });
});
