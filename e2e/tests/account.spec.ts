import { readdir, readFile } from 'node:fs/promises';
import { OUTBOX_URL } from '../constants';
import { expect, PASSWORD, test } from '../fixtures';

// Confirming an address, resetting a password and deleting an account in a real browser, against
// the real API. The API writes its mail to a folder, and the links are followed from there.

type Mail = { to: string; subject: string; text: string };

/** The newest message to this address with this subject, once it has been written. */
async function linkFromMail(email: string, subject: RegExp): Promise<string> {
  let link = '';
  await expect
    .poll(
      async () => {
        const names = await readdir(OUTBOX_URL).catch(() => [] as string[]);
        for (const name of names.sort().reverse()) {
          const text = await readFile(new URL(name, OUTBOX_URL), 'utf8').catch(() => '');
          if (!text.includes(email)) continue;
          const mail = JSON.parse(text) as Mail;
          if (mail.to !== email || !subject.test(mail.subject)) continue;
          link = /https?:\/\/\S+#token=\S+/.exec(mail.text)?.[0] ?? '';
          return link !== '';
        }
        return false;
      },
      { timeout: 20_000 },
    )
    .toBe(true);
  return link;
}

test.describe('account', () => {
  test('the emailed link confirms the address and the reminder goes away', async ({
    page,
    account,
  }) => {
    await page.goto('/');
    const banner = page.getByRole('region', { name: 'Email confirmation' });
    await expect(banner).toContainText(account.email);

    await page.goto(await linkFromMail(account.email, /Confirm your email/));
    // The token leaves the address bar as soon as it has been read.
    await expect(page).toHaveURL(/\/verify-email$/);
    await page.getByRole('button', { name: 'Confirm my email address' }).click();
    await expect(page.getByRole('status')).toContainText('is confirmed');

    await page.getByRole('link', { name: 'Go to DevAPI Studio' }).click();
    await expect(page.getByRole('heading', { name: 'Personal workspace', level: 1 })).toBeVisible();
    await expect(banner).toHaveCount(0);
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
