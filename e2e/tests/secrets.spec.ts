import { browserLeftovers, expect, test } from '../fixtures';
import type { Page } from '@playwright/test';

// Credentials typed in the browser must never come back from the server, appear on the page after
// saving, or be kept in browser storage. The checks look at what the browser actually received.

const panel = (page: Page) => page.locator('[id^="tab-panel-"]:not([hidden])');

async function openAuthTab(page: Page, requestName: string) {
  await page
    .getByRole('navigation', { name: 'Collections' })
    .getByRole('link', { name: new RegExp(requestName) })
    .click();
  await panel(page).getByRole('tab', { name: /^Auth/ }).click();
}

test.describe('credentials', () => {
  test.beforeEach(async ({ page, account }) => {
    await account.api.seed('Secure', ['Secured call']);
    await page.goto('/');
  });

  test('a typed bearer token is stored, shown as "Stored securely", and never comes back', async ({
    page,
    account,
    apiBodies,
  }) => {
    const SECRET = 'TOPSECRET-BEARER-TOKEN-8f3a91';
    await openAuthTab(page, 'Secured call');

    await panel(page).getByLabel('Bearer token').check();
    const token = panel(page).getByLabel('Token', { exact: true });
    // Hidden while typed.
    await expect(token).toHaveAttribute('type', 'password');
    await token.fill(SECRET);

    await panel(page).getByRole('button', { name: 'Save', exact: true }).click();
    await expect(
      panel(page)
        .getByRole('status')
        .filter({ hasText: /^\s*✓?\s*Saved\s*$/ }),
    ).toBeVisible();

    // After saving: masked, with a way to replace it, and no trace of the value on the page.
    await expect(panel(page).getByText('Stored securely').first()).toBeVisible();
    await expect(panel(page).getByRole('button', { name: /Replace token/i })).toBeVisible();
    expect(await page.content()).not.toContain(SECRET);

    // A fresh load of everything: nothing the server sends contains the value.
    apiBodies.clear();
    await page.reload();
    await openAuthTab(page, 'Secured call');
    await expect(panel(page).getByText('Stored securely').first()).toBeVisible();
    expect(await page.content()).not.toContain(SECRET);
    for (const body of apiBodies.all()) expect(body).not.toContain(SECRET);

    // Asked directly, the API does not return it either.
    const workspace = `/api/v1/workspaces/${account.api.workspaceId}`;
    const list = await page.request.get(`${workspace}/collections`);
    const tree = ((await list.json()) as { data: { requests: { id: string }[] }[] }).data;
    const id = tree[0]?.requests[0]?.id;
    const single = await page.request.get(`${workspace}/requests/${id}`);
    expect(await single.text()).not.toContain(SECRET);

    // And nothing is kept in the browser.
    expect(await browserLeftovers(page)).not.toContain(SECRET);
  });

  test('an unsaved credential is only in memory: not in storage, and not kept after a reload', async ({
    page,
  }) => {
    const SECRET = 'TOPSECRET-UNSAVED-77c2d0';
    await openAuthTab(page, 'Secured call');
    await panel(page).getByLabel('Bearer token').check();
    await panel(page).getByLabel('Token', { exact: true }).fill(SECRET);
    await expect(
      panel(page).getByRole('status').filter({ hasText: 'Unsaved changes' }),
    ).toBeVisible();

    // The credential is typed and the tab is open, yet nothing in the browser holds it.
    expect(await browserLeftovers(page)).not.toContain(SECRET);

    // The browser asks before the page is closed, because the edit would be lost.
    const dialogs: string[] = [];
    page.on('dialog', async (dialog) => {
      dialogs.push(dialog.type());
      await dialog.accept();
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    expect(dialogs).toContain('beforeunload');

    await openAuthTab(page, 'Secured call');
    await expect(
      panel(page).getByRole('status').filter({ hasText: 'Unsaved changes' }),
    ).toHaveCount(0);
    expect(await page.content()).not.toContain(SECRET);
  });

  test('a basic-auth password is never shown again after saving', async ({ page, apiBodies }) => {
    const PASSWORD = 'TOPSECRET-BASIC-PASSWORD-31b8';
    await openAuthTab(page, 'Secured call');
    await panel(page).getByLabel('Basic', { exact: true }).check();
    await panel(page).getByLabel('Username').fill('ada');
    await panel(page).getByLabel('Password', { exact: true }).fill(PASSWORD);
    await panel(page).getByRole('button', { name: 'Save', exact: true }).click();
    await expect(
      panel(page)
        .getByRole('status')
        .filter({ hasText: /^\s*✓?\s*Saved\s*$/ }),
    ).toBeVisible();

    apiBodies.clear();
    await page.reload();
    await openAuthTab(page, 'Secured call');
    expect(await page.content()).not.toContain(PASSWORD);
    for (const body of apiBodies.all()) expect(body).not.toContain(PASSWORD);
    expect(await browserLeftovers(page)).not.toContain(PASSWORD);
  });
});
