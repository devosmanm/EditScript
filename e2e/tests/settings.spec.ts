import { expect, PASSWORD, test } from '../fixtures';
import { WEB_URL } from '../constants';

// The Settings page in a real browser: renaming the workspace and changing the password.

const NEW_PASSWORD = 'a-completely-different-passphrase';

test.describe('settings', () => {
  test('renames the workspace and the new name shows in the sidebar and after a reload', async ({
    page,
    account,
  }) => {
    await account.api.seed('Shop', ['One']);
    await page.goto('/settings');
    const workspace = page.getByRole('region', { name: 'Workspace' });
    await expect(workspace.getByLabel('Workspace name')).toHaveValue('Personal workspace');
    await expect(workspace.getByRole('button', { name: 'Save' })).toBeDisabled();

    await workspace.getByLabel('Workspace name').fill('Acme API Team');
    await workspace.getByRole('button', { name: 'Save' }).click();
    await expect(workspace.getByText('Saved')).toBeVisible();
    await expect(
      page.getByRole('complementary', { name: 'Sidebar' }).getByText('Acme API Team'),
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole('region', { name: 'Workspace' }).getByLabel('Workspace name'),
    ).toHaveValue('Acme API Team');
  });

  test('changes the password: a wrong current one is refused, the new one works and the old one does not', async ({
    page,
    account,
    playwright,
  }) => {
    await page.goto('/settings');
    const account_ = page.getByRole('region', { name: 'Account' });

    // A wrong current password is refused on that field and the session stays signed in.
    await account_.getByLabel('Current password').fill('not-my-password-at-all');
    await account_.getByLabel('New password', { exact: true }).fill(NEW_PASSWORD);
    await account_.getByLabel('New password again').fill(NEW_PASSWORD);
    await account_.getByRole('button', { name: 'Change password' }).click();
    await expect(account_.getByText('The current password is not correct.')).toBeVisible();
    await expect(account_.getByText(/Password changed/)).toHaveCount(0);

    // The right one works, and nothing typed stays on the page.
    await account_.getByLabel('Current password').fill(PASSWORD);
    await account_.getByRole('button', { name: 'Change password' }).click();
    await expect(account_.getByText(/Password changed/)).toBeVisible();
    await expect(account_.getByLabel('Current password')).toHaveValue('');
    await expect(account_.getByLabel('New password', { exact: true })).toHaveValue('');
    // Still signed in here.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();

    // From outside the browser: the old password no longer signs in and the new one does.
    const api = await playwright.request.newContext({ baseURL: WEB_URL });
    const headers = { Origin: WEB_URL };
    const old = await api.post('/api/v1/auth/login', {
      headers,
      data: { email: account.email, password: PASSWORD },
    });
    expect(old.status()).toBe(401);
    const fresh = await api.post('/api/v1/auth/login', {
      headers,
      data: { email: account.email, password: NEW_PASSWORD },
    });
    expect(fresh.status()).toBe(200);
    await api.dispose();
  });

  test('checks the new password before sending it', async ({ page, account }) => {
    // `account` signs a fresh test user in; the test needs one even though it does not read it.
    expect(account.email).toContain('@');
    await page.goto('/settings');
    const account_ = page.getByRole('region', { name: 'Account' });
    await account_.getByLabel('Current password').fill(PASSWORD);
    await account_.getByLabel('New password', { exact: true }).fill('short');
    await account_.getByLabel('New password again').fill('different');
    await account_.getByRole('button', { name: 'Change password' }).click();
    await expect(account_.getByText('Use at least 12 characters.').first()).toBeVisible();
    await expect(account_.getByText('The two new passwords are not the same.')).toBeVisible();
  });
});
