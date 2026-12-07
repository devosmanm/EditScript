import { expect, PASSWORD, test, uniqueEmail } from '../fixtures';

// Sign-up and sign-in through the real form, against the real API and database.

test.describe('accounts', () => {
  test('a visitor is sent to the sign-in page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  });

  test('registers, lands on an empty dashboard, signs out and signs back in', async ({ page }) => {
    const email = uniqueEmail('signup');

    await page.goto('/register');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Create account' }).click();

    // First visit: the workspace is empty and says what to do next.
    await expect(page.getByRole('heading', { name: 'Personal workspace', level: 1 })).toBeVisible();
    await expect(page.getByText('Create your first collection')).toBeVisible();
    await expect(page.getByText('Connected to API')).toBeVisible();

    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { name: 'Personal workspace', level: 1 })).toBeVisible();
  });

  test('a wrong password is refused with a clear message and keeps what was typed', async ({
    page,
    account,
  }) => {
    await page.context().clearCookies();
    await page.goto('/login');
    await page.getByLabel('Email').fill(account.email);
    await page.getByLabel('Password', { exact: true }).fill('not-the-password-123');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByLabel('Email')).toHaveValue(account.email);
  });

  test('a short password shows its problem next to the field', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel('Email').fill(uniqueEmail('short'));
    await page.getByLabel('Password', { exact: true }).fill('short');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    await expect(page).toHaveURL(/\/register$/);
  });
});
