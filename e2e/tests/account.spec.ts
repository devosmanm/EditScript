import { expect, PASSWORD, test } from '../fixtures';
import { linkIn, newestMail } from '../mail';

// Confirming an address, resetting a password and deleting an account in a real browser, against
// the real API. The API writes its mail to a folder, and the links are followed from there.

const linkFromMail = async (email: string, subject: RegExp) =>
  linkIn(await newestMail(email, subject));

test.describe('account', () => {
  test('a used confirmation link is refused', async ({ page, account }) => {
    // The fixture already used it.
    await page.goto(linkIn(await newestMail(account.email, /Confirm your email/)));
    await page.getByRole('button', { name: 'Confirm my email address' }).click();
    await expect(page.getByRole('alert')).toContainText('not valid or has expired');
  });

  test('a forgotten password is replaced through the emailed link', async ({ page, account }) => {
    await page.context().clearCookies();
    await page.goto('/login');
    await page.getByRole('link', { name: 'Forgot your password?' }).click();
    await page.getByLabel('Email').fill(account.email);
    await page.getByRole('button', { name: 'Send a reset link' }).click();
    await expect(page.getByRole('status')).toContainText('If there is an account');

    const fresh = 'a-completely-new-password-77';
    await page.goto(await linkFromMail(account.email, /Reset your/));
    await page.getByLabel('New password', { exact: true }).fill(fresh);
    await page.getByLabel('New password again').fill(fresh);
    await page.getByRole('button', { name: 'Change password' }).click();
    await expect(page.getByRole('status')).toContainText('every device was signed out');

    await page.getByRole('link', { name: 'Sign in' }).click();
    await page.getByLabel('Email').fill(account.email);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid email or password');
    await page.getByLabel('Password', { exact: true }).fill(fresh);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { name: 'Personal workspace', level: 1 })).toBeVisible();
  });

  test('deleting the account removes it for good', async ({ page, account }) => {
    await account.api.seed('Doomed', ['One']);
    await page.goto('/settings');
    await page.getByRole('button', { name: 'Delete my account…' }).click();
    const confirmButton = page.getByRole('button', { name: 'Delete account permanently' });
    await page.getByLabel('Your password').fill(PASSWORD);
    await expect(confirmButton).toBeDisabled();
    await page.getByLabel('Type DELETE to confirm').fill('DELETE');
    await confirmButton.click();

    await expect(page.getByRole('heading', { name: 'Account deleted' })).toBeVisible();
    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
    await page.getByLabel('Email').fill(account.email);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).toContainText('Invalid email or password');
  });
});
