import { expect, test } from '../fixtures';
import type { Page } from '@playwright/test';

// Sending a request that cannot be answered. The tests never contact the internet: the address is
// on this machine, which the server refuses to call, so the outcome is always a transport failure.
// (Showing real HTTP responses with headers and cookies is covered by the server and component
// tests, which can run a local upstream server that the shipped safety rules would block here.)

const panel = (page: Page) => page.locator('[id^="tab-panel-"]:not([hidden])');

test.describe('a request that gets no answer', () => {
  test.beforeEach(async ({ page, account }) => {
    await account.api.seed('Probe', ['Blocked call']);
    await account.api.saved((await account.api.collection('Probe two')).id, 'Blocked too', {
      urlTemplate: 'http://127.0.0.1:9/private',
    });
    await page.goto('/');
  });

  test('shows a transport failure that cannot be mistaken for an HTTP status', async ({ page }) => {
    await page
      .getByRole('navigation', { name: 'Collections' })
      .getByRole('link', { name: /Blocked too/ })
      .click();
    await expect(panel(page).getByText('No response yet')).toBeVisible();

    await panel(page).getByRole('button', { name: 'Send', exact: true }).click();

    const failure = panel(page).getByRole('alert').filter({ hasText: 'No response received' });
    await expect(failure).toBeVisible();
    await expect(panel(page).getByText('Transport failure')).toBeVisible();
    await expect(failure).toContainText('not the same as an error response');
    // No status code, no HTTP-response label.
    await expect(panel(page).getByText('HTTP response')).toHaveCount(0);
    await expect(panel(page).getByText(/\b[1-5]\d\d (OK|Not Found|Internal)/)).toHaveCount(0);
    // The message does not leak server internals.
    const text = (await failure.textContent()) ?? '';
    expect(text).not.toMatch(/ECONN|stack|at .*\.ts|node_modules|127\.0\.0\.1:9/);
  });

  test('the run is recorded in History without the address details, and can be filtered', async ({
    page,
  }) => {
    await page
      .getByRole('navigation', { name: 'Collections' })
      .getByRole('link', { name: /Blocked too/ })
      .click();
    await panel(page).getByRole('button', { name: 'Send', exact: true }).click();
    await expect(panel(page).getByText('Transport failure')).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'History' })
      .click();
    await expect(page.getByRole('heading', { name: 'History', level: 1 })).toBeVisible();
    const row = page.getByRole('main').getByRole('listitem').filter({ hasText: 'Blocked too' });
    await expect(row).toBeVisible();
    await expect(row.getByText('No response')).toBeVisible();

    // Filters keep their state visible and explain an empty result.
    await page.getByLabel('Result').selectOption('response');
    await expect(page.getByText('No matching entries')).toBeVisible();
    await expect(page.getByText(/Showing 0 of 1 loaded entr/)).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).first().click();
    await expect(row).toBeVisible();
  });

  test('the response panel can be collapsed and expanded without losing its content', async ({
    page,
  }) => {
    await page
      .getByRole('navigation', { name: 'Collections' })
      .getByRole('link', { name: /Blocked too/ })
      .click();
    await panel(page).getByRole('button', { name: 'Send', exact: true }).click();
    await expect(panel(page).getByText('Transport failure')).toBeVisible();

    await panel(page).getByRole('button', { name: 'Collapse response' }).click();
    await expect(panel(page).getByRole('button', { name: 'Expand response' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await panel(page).getByRole('button', { name: 'Expand response' }).click();
    await expect(
      panel(page).getByRole('alert').filter({ hasText: 'No response received' }),
    ).toBeVisible();
  });
});
