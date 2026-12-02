import { expect, test } from '../fixtures';

// Import from cURL in a real browser: paste a command, get a new unsaved request, save it, and it is
// still there (with its credential protected) after a reload.

const COMMAND = `curl -X POST 'https://api.example.test/users?active=true' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer super-secret-token-123' \\
  -d '{"name":"Ada"}'`;

async function openImport(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Import from cURL…' }).click();
  return page.getByRole('dialog', { name: 'Import from cURL' });
}

test.describe('import from cURL', () => {
  test('a pasted command becomes a request that can be saved, with its token protected', async ({
    page,
    account,
  }) => {
    await account.api.seed('Imports', []);
    const dialog = await openImport(page);
    // Keyboard users can type straight away.
    await expect(dialog.getByLabel('cURL command')).toBeFocused();

    await dialog.getByLabel('cURL command').fill(COMMAND);
    await dialog.getByRole('button', { name: 'Import' }).click();

    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('POST /users');
    await expect(page.getByLabel('URL', { exact: true })).toHaveValue(
      'https://api.example.test/users',
    );
    await expect(page.getByLabel('Method', { exact: true })).toHaveValue('POST');
    await expect(page.getByText('Not saved yet')).toBeVisible();

    // The token is in the Auth tab, as a hidden value.
    await page.getByRole('tab', { name: /^Auth/ }).click();
    await expect(page.getByLabel('Bearer token')).toBeChecked();
    await expect(page.getByLabel('Token', { exact: true })).toHaveValue('super-secret-token-123');
    await expect(page.getByLabel('Token', { exact: true })).toHaveAttribute('type', 'password');

    // Save asks where; the only collection is already chosen.
    await page.getByRole('button', { name: 'Create request' }).click();
    const chooser = page.getByRole('dialog', { name: /^Save / });
    await expect(chooser.getByLabel('Collection')).toHaveValue(/.+/);
    const created = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().endsWith('/requests'),
    );
    await chooser.getByRole('button', { name: 'Save here' }).click();
    const body = await (await created).text();
    // The saved copy comes back hidden: the token is never returned in plain text.
    expect(body).not.toContain('super-secret-token-123');

    // The tab becomes the saved request, and the address follows.
    await expect(page).toHaveURL(/\/requests\/[0-9a-f-]{36}$/);
    await page.reload();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('POST /users');
    await page.getByRole('tab', { name: /^Auth/ }).click();
    await expect(page.getByText(/Stored securely/)).toBeVisible();
  });

  test('a command it cannot read is explained and nothing is created', async ({
    page,
    account,
  }) => {
    expect(account.email).toContain('@');
    const dialog = await openImport(page);
    await dialog.getByLabel('cURL command').fill('curl file:///etc/passwd');
    await dialog.getByRole('button', { name: 'Import' }).click();
    await expect(dialog.getByRole('alert')).toContainText('Only http:// and https://');
    await expect(page.getByLabel('Name', { exact: true })).toHaveCount(0);
  });
});
