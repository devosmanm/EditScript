import { expect, test } from '../fixtures';

// The History list at different widths, in a real browser. The list itself is stubbed, so the rows
// are the same every time and nothing has to be sent.

const entry = (over: Record<string, unknown>) => ({
  id: 'h1',
  savedRequestId: null,
  requestName: 'Test',
  method: 'GET',
  url: 'https://petstore3.swagger.io/api/v3/openapi.json',
  outcome: 'response',
  statusCode: 200,
  durationMs: 1450,
  responseBytes: 17100,
  bodyTruncated: false,
  errorCode: null,
  redirectCount: 0,
  createdAt: '2026-12-02T14:38:30.000Z',
  ...over,
});

const ENTRIES = [
  entry({}),
  entry({
    id: 'h2',
    method: 'DELETE',
    requestName: 'Remove a very old order with a long descriptive name',
    url: 'https://api.example.com/v3/organisations/123456789/projects/abcdefghijklmnop/orders/987654321',
    statusCode: 404,
  }),
  entry({
    id: 'h3',
    method: 'POST',
    requestName: '',
    url: 'https://does-not-exist.example.test/login',
    outcome: 'transport_error',
    statusCode: null,
    responseBytes: null,
    errorCode: 'DNS_FAILED',
  }),
];

test.beforeEach(async ({ page, account }) => {
  expect(account.email).toContain('@');
  await page.route('**/api/v1/workspaces/*/history?*', (route) =>
    route.fulfill({ json: { data: { items: ENTRIES, nextCursor: null } } }),
  );
});

for (const width of [360, 739]) {
  test(`at ${width}px a row shows method, address and status, with details and delete`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/history');
    const row = page.getByRole('main').getByRole('listitem').first();
    await expect(row.getByText('GET', { exact: true })).toBeVisible();
    await expect(row.getByText(ENTRIES[0]!.url as string)).toBeVisible();
    await expect(row.getByText('200', { exact: true })).toBeVisible();
    await expect(row.getByRole('button', { name: /^Delete history entry/ })).toBeVisible();
    await expect(row.getByText('1.45 s')).toBeHidden();
    // Nothing pushes the page sideways.
    const overflow = await page
      .getByRole('main')
      .evaluate((main) => main.scrollWidth - main.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    await row.getByRole('button', { name: /^Details of history entry/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Request details' });
    await expect(dialog.getByText('1.45 s')).toBeVisible();
    await expect(dialog.getByText('16.7 KB')).toBeVisible();
    await expect(dialog.getByText('Success')).toBeVisible();
    const box = (await dialog.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
}

test('on a wide screen the row shows everything and needs no details button', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/history');
  const row = page.getByRole('main').getByRole('listitem').first();
  await expect(row.getByText('1.45 s')).toBeVisible();
  await expect(row.getByText('16.7 KB')).toBeVisible();
  await expect(row.getByText('Success')).toBeVisible();
  await expect(row.getByText('Test', { exact: true })).toBeVisible();
  await expect(row.getByRole('button', { name: /^Details of history entry/ })).toBeHidden();
});
