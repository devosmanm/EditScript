import { expect, PASSWORD, test } from '../fixtures';
import { codeIn, newestMail } from '../mail';

// Two-step sign-in in a real browser against the real API: switch it on in Settings, sign in with
// an emailed code, then with a backup code. Mail is written to a folder and read from there.

async function signOut(page: import('@playwright/test').Page) {
  await page.getByRole('button', { name: 'Account menu' }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login$/);
}

async function passwordStep(page: import('@playwright/test').Page, email: string) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Enter your code' })).toBeVisible();
}

test('two-step sign-in: switch on, sign in with the email code, then a backup code', async ({
  page,
  account,
}) => {
  test.setTimeout(120_000);
  await page.goto('/settings');
  await page.getByRole('button', { name: 'Turn on' }).click();
  await page.getByLabel('Your password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Send me a code' }).click();
  await page
    .getByLabel('Code from the email')
    .fill(codeIn(await newestMail(account.email, /switch on two-step/)));
  await page.getByRole('button', { name: 'Switch it on' }).click();

  const list = page.getByRole('list', { name: 'Backup codes' });
  await expect(list.getByRole('listitem')).toHaveCount(8);
  const backup = (await list.getByRole('listitem').first().textContent()) as string;
  await page.getByRole('button', { name: 'I have saved them' }).click();
  await expect(page.getByText(/Two-step sign-in is on/)).toBeVisible();

  // The password alone no longer signs in.
  await signOut(page);
  await passwordStep(page, account.email);
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);

  await passwordStep(page, account.email);
  const right = codeIn(await newestMail(account.email, /sign-in code/, 2));
  await page.getByLabel('Code', { exact: true }).fill(right === '000000' ? '111111' : '000000');
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.getByRole('alert')).toContainText('not right');
  await page.getByLabel('Code', { exact: true }).fill(right);
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.getByRole('heading', { name: 'Personal workspace', level: 1 })).toBeVisible();

  // And a backup code works instead of the email.
  await signOut(page);
  await passwordStep(page, account.email);
  await page.getByLabel('Code', { exact: true }).fill(backup);
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page.getByRole('heading', { name: 'Personal workspace', level: 1 })).toBeVisible();
  await page.goto('/settings');
  await expect(page.getByText(/Backup codes left: 7/)).toBeVisible();
});
