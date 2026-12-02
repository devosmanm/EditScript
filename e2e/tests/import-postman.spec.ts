import { expect, test } from '../fixtures';

// Import from Postman in a real browser: choose an exported file, get a new collection with its
// folders and requests, and find it still there (with its credential protected) after a reload.

const COLLECTION = {
  info: {
    name: 'Shop API',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: { type: 'bearer', bearer: [{ key: 'token', value: 'postman-secret-token-456' }] },
  item: [
    {
      name: 'Users',
      item: [
        {
          name: 'Create user',
          request: {
            method: 'POST',
            url: { raw: '{{baseUrl}}/users' },
            body: { mode: 'raw', raw: '{"name":"Ada"}' },
          },
          event: [{ listen: 'test', script: { exec: ['pm.test("ok")'] } }],
        },
      ],
    },
    { name: 'Health', request: 'https://api.example.test/health' },
  ],
};

async function openImport(page: import('@playwright/test').Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Import from Postman…' }).click();
  return page.getByRole('dialog', { name: 'Import from Postman' });
}

const upload = (name: string, content: unknown) => ({
  name,
  mimeType: 'application/json',
  buffer: Buffer.from(JSON.stringify(content)),
});

test.describe('import from Postman', () => {
  test('an exported collection arrives with its folders, requests and protected login', async ({
    page,
    account,
  }) => {
    expect(account.email).toContain('@');
    const dialog = await openImport(page);
    await dialog
      .getByLabel('Collection file')
      .setInputFiles(upload('shop.postman_collection.json', COLLECTION));

    const imported = page.waitForResponse((response) =>
      response.url().endsWith('/imports/postman'),
    );
    await dialog.getByRole('button', { name: 'Import', exact: true }).click();
    const response = await imported;
    expect(response.status()).toBe(201);
    // The login in the file is never sent back in plain text.
    expect(await response.text()).not.toContain('postman-secret-token-456');

    await expect(dialog.getByRole('status')).toContainText(
      'Imported Shop API: 2 requests in 1 folder',
    );
    await expect(dialog.getByRole('list', { name: 'Variables used' })).toContainText('baseUrl');
    await expect(dialog.getByRole('list', { name: 'Notes about the import' })).toContainText(
      'not imported or run',
    );

    await dialog.getByRole('button', { name: 'Open collection' }).click();
    await expect(page).toHaveURL(/\/collections\/[0-9a-f-]{36}$/);
    await expect(page.getByRole('heading', { name: 'Shop API' })).toBeVisible();

    // The new requests are real saved requests: open one after a full reload.
    await page.reload();
    await page
      .getByRole('link', { name: /Health/ })
      .first()
      .click();
    await expect(page.getByLabel('URL', { exact: true })).toHaveValue(
      'https://api.example.test/health',
    );
    await page.getByRole('tab', { name: /^Auth/ }).click();
    await expect(page.getByLabel('Bearer token')).toBeChecked();
    await expect(page.getByText(/Stored securely/)).toBeVisible();
  });

  test('a file that is not a collection is explained and nothing is created', async ({
    page,
    account,
  }) => {
    expect(account.email).toContain('@');
    const dialog = await openImport(page);
    await dialog
      .getByLabel('Collection file')
      .setInputFiles(upload('openapi.json', { openapi: '3.1.0' }));
    await dialog.getByRole('button', { name: 'Import', exact: true }).click();
    await expect(dialog.getByRole('alert')).toContainText('not a Postman collection');
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('link', { name: 'openapi' })).toHaveCount(0);
  });
});
