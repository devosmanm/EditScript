import { expect, test } from '../fixtures';

// "Save values" in a real browser: the rows that copy a response value into an environment variable
// are saved with the request and are still there after a reload. (Sending to a real upstream is
// covered by the server tests: the shipped safety rules refuse addresses on this machine.)

test.describe('save values from a response', () => {
  test('a row is saved with the request and comes back after a reload', async ({
    page,
    account,
  }) => {
    const { requests } = await account.api.seed('Auth API', ['Login']);
    await page.goto(`/requests/${requests[0]!.id}`);
    await page.getByRole('tab', { name: /^Save values/ }).click();

    await page.getByRole('button', { name: 'Add a value to save' }).click();
    await expect(page.getByText('Enter a variable name.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeDisabled();

    await page.getByLabel('JSON path, row 1').fill('$.data.token');
    await page.getByLabel('Variable name, row 1').fill('token');
    await expect(page.getByText(/Choose an environment above/)).toBeVisible();
    const saved = page.waitForResponse(
      (response) => response.request().method() === 'PATCH' && response.ok(),
    );
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await saved;

    await page.reload();
    await page.getByRole('tab', { name: /^Save values\s*\(1\)/ }).click();
    await expect(page.getByLabel('JSON path, row 1')).toHaveValue('$.data.token');
    await expect(page.getByLabel('Variable name, row 1')).toHaveValue('token');
    await expect(page.getByLabel('Secret')).toBeChecked();
  });
});
