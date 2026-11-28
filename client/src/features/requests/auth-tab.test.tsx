import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mockApi, renderApp, SESSION } from '../../test/render-app';
import { SECRET_MASK, type KeyValueRow, type SavedRequest } from './types';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const WS = '/api/v1/workspaces/w1';

const saved = (over: Partial<SavedRequest> = {}): SavedRequest => ({
  id: 'r1',
  collectionId: 'c1',
  folderId: null,
  name: 'Secured call',
  method: 'GET',
  urlTemplate: 'https://api.example.test/me',
  description: null,
  config: { queryParams: [], headers: [], body: { type: 'none' } },
  sortOrder: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...over,
});

function open(request: SavedRequest = saved()) {
  let current = request;
  const mocks = mockApi({
    'GET /api/v1/auth/me': { body: { data: SESSION } },
    [`GET ${WS}/requests/r1`]: () => ({ body: { data: current } }),
    [`PATCH ${WS}/requests/r1`]: ({ body }: { body: unknown }) => {
      current = { ...current, ...(body as object), updatedAt: '2026-02-02T00:00:00.000Z' };
      return { body: { data: current } };
    },
  });
  renderApp('/requests/r1');
  return mocks;
}

const openAuth = async () => {
  await screen.findByLabelText('Name');
  fireEvent.click(screen.getByRole('tab', { name: /^Auth/ }));
};
const chooseType = (label: string) => fireEvent.click(screen.getByLabelText(label));
const headerRows = () => {
  fireEvent.click(screen.getByRole('tab', { name: /Headers/ }));
  const rows: { name: string; value: string }[] = [];
  for (let i = 1; screen.queryByLabelText(`Header name ${i}`); i += 1) {
    rows.push({
      name: (screen.getByLabelText(`Header name ${i}`) as HTMLInputElement).value,
      value:
        (screen.queryByLabelText(`Header value ${i}`) as HTMLInputElement | null)?.value ??
        '(masked)',
    });
  }
  return rows;
};
const patchConfig = (calls: { method: string; body: unknown }[]) =>
  (calls.find((c) => c.method === 'PATCH')?.body as { config: Record<string, unknown> }).config;

describe('Auth tab', () => {
  it('sits between Headers and Body', async () => {
    open();
    await screen.findByLabelText('Name');
    const names = within(screen.getByRole('tablist', { name: 'Request configuration' }))
      .getAllByRole('tab')
      .map((tab) => tab.textContent?.replace(/\(.*\)/, '').trim());
    expect(names).toEqual(['Params', 'Headers', 'Auth', 'Body', 'Settings', 'Tests']);
  });

  it('adds nothing until a value is entered', async () => {
    const { calls } = open();
    await openAuth();
    expect(screen.getByText('This request has no Authorization header.')).toBeTruthy();
    chooseType('Bearer token');
    expect(screen.queryByText(/Unsaved changes/)).toBeNull();
    expect(calls.some((c) => c.method === 'PATCH')).toBe(false);
  });
});

describe('Bearer token', () => {
  it('writes the Authorization header, saves it, and sends no "auth" field', async () => {
    const { calls } = open();
    await openAuth();
    chooseType('Bearer token');
    fireEvent.change(screen.getByLabelText('Token'), { target: { value: 'abc.def.ghi' } });

    expect(screen.getByText('The Authorization header holds a Bearer token.')).toBeTruthy();
    expect(screen.getByRole('tab', { name: /^Auth\s*\(1\)/ })).toBeTruthy();
    expect(headerRows()).toEqual([{ name: 'Authorization', value: 'Bearer abc.def.ghi' }]);

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(calls.some((c) => c.method === 'PATCH')).toBe(true));
    const config = patchConfig(calls);
    expect(config['headers']).toEqual([
      { key: 'Authorization', value: 'Bearer abc.def.ghi', enabled: true },
    ]);
    // The request has no separate auth setting: only the existing parts are sent.
    expect(Object.keys(config).sort()).toEqual(['body', 'headers', 'queryParams']);
    expect(JSON.stringify(calls.map((c) => c.body))).not.toMatch(/"auth"/);
  });

  it('hides the token until asked, and accepts a variable', async () => {
    open();
    await openAuth();
    chooseType('Bearer token');
    const token = screen.getByLabelText('Token') as HTMLInputElement;
    expect(token.type).toBe('password');
    fireEvent.change(token, { target: { value: '{{apiToken}}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Show' }));
    expect(token.type).toBe('text');
    expect(headerRows()).toEqual([{ name: 'Authorization', value: 'Bearer {{apiToken}}' }]);
  });

  it('removes the header again when the token is cleared', async () => {
    open();
    await openAuth();
    chooseType('Bearer token');
    fireEvent.change(screen.getByLabelText('Token'), { target: { value: 'x' } });
    fireEvent.change(screen.getByLabelText('Token'), { target: { value: '' } });
    expect(headerRows()).toEqual([]);
  });

  it('leaves the other headers alone', async () => {
    open(
      saved({
        config: {
          queryParams: [],
          headers: [
            { key: 'Accept', value: 'application/json', enabled: true },
            { key: 'X-Trace', value: '1', enabled: false },
          ],
          body: { type: 'none' },
        },
      }),
    );
    await openAuth();
    chooseType('Bearer token');
    fireEvent.change(screen.getByLabelText('Token'), { target: { value: 'tok' } });
    expect(headerRows().map((row) => row.name)).toEqual(['Accept', 'X-Trace', 'Authorization']);
    expect((screen.getByLabelText('Enable header 2') as HTMLInputElement).checked).toBe(false);
  });
});

describe('Basic authentication', () => {
  it('encodes the username and password, and shows them again when the tab is reopened', async () => {
    open();
    await openAuth();
    chooseType('Basic');
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'Aladdin' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'open sesame' } });

    expect(headerRows()).toEqual([
      { name: 'Authorization', value: 'Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==' },
    ]);

    fireEvent.click(screen.getByRole('tab', { name: /^Auth/ }));
    expect(screen.getByText('The Authorization header holds Basic credentials.')).toBeTruthy();
    // Nothing was lost by switching tabs: the fields come from the header itself.
    expect((screen.getByLabelText('Username') as HTMLInputElement).value).toBe('Aladdin');
    expect((screen.getByLabelText('Password') as HTMLInputElement).value).toBe('open sesame');
  });

  it('refuses a username with a colon and writes nothing', async () => {
    open();
    await openAuth();
    chooseType('Basic');
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'a:b' } });
    expect(screen.getByText('A username cannot contain a colon (:).')).toBeTruthy();
    expect(headerRows()).toEqual([]);
  });

  it('can use a variable instead, and rejects text that is not a variable', async () => {
    open();
    await openAuth();
    chooseType('Basic');
    fireEvent.click(screen.getByLabelText('A variable'));
    const field = screen.getByLabelText('Variable holding the encoded credentials');

    fireEvent.change(field, { target: { value: 'plain-text' } });
    expect(screen.getByText('Enter a variable such as {{basicCredentials}}.')).toBeTruthy();
    expect(headerRows()).toEqual([]);

    fireEvent.click(screen.getByRole('tab', { name: /^Auth/ }));
    chooseType('Basic');
    fireEvent.click(screen.getByLabelText('A variable'));
    fireEvent.change(screen.getByLabelText('Variable holding the encoded credentials'), {
      target: { value: '{{basicCredentials}}' },
    });
    expect(headerRows()).toEqual([{ name: 'Authorization', value: 'Basic {{basicCredentials}}' }]);
  });
});

describe('a credential the server holds', () => {
  const storedRow: KeyValueRow = {
    key: 'Authorization',
    value: SECRET_MASK,
    enabled: true,
    secretId: 'sec-1',
  };
  const withStored = () =>
    saved({ config: { queryParams: [], headers: [storedRow], body: { type: 'none' } } });

  it('says it is stored, never shows its text, and keeps it unless replaced', async () => {
    const { calls } = open(withStored());
    await openAuth();
    expect(
      screen.getByText(
        'An Authorization credential is stored securely. Its value is never shown again.',
      ),
    ).toBeTruthy();
    chooseType('Bearer token');
    expect(screen.getByText('A credential is stored securely.')).toBeTruthy();
    expect(screen.queryByLabelText('Token')).toBeNull();
    // No field in the tab holds the mask or the stored credential's id.
    expect(screen.queryByDisplayValue(SECRET_MASK)).toBeNull();
    expect(document.body.innerHTML).not.toContain('sec-1');
    expect(calls.some((c) => c.method === 'PATCH')).toBe(false);
    expect(screen.queryByText(/Unsaved changes/)).toBeNull();
  });

  it('replaces it with a new value that carries no stored id', async () => {
    const { calls } = open(withStored());
    await openAuth();
    chooseType('Bearer token');
    fireEvent.click(screen.getByRole('button', { name: 'Replace' }));
    fireEvent.change(screen.getByLabelText('Token'), { target: { value: 'fresh-token' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(calls.some((c) => c.method === 'PATCH')).toBe(true));
    const headers = patchConfig(calls)['headers'] as KeyValueRow[];
    expect(headers).toEqual([{ key: 'Authorization', value: 'Bearer fresh-token', enabled: true }]);
    expect(headers[0]).not.toHaveProperty('secretId');
  });

  it('can be removed explicitly', async () => {
    const { calls } = open(withStored());
    await openAuth();
    fireEvent.click(screen.getByRole('button', { name: 'Remove the Authorization header' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(calls.some((c) => c.method === 'PATCH')).toBe(true));
    expect(patchConfig(calls)['headers']).toEqual([]);
  });
});

describe('API key', () => {
  it('adds a header row for a header the server stores encrypted', async () => {
    open();
    await openAuth();
    chooseType('API key');
    expect((screen.getByLabelText('Header name') as HTMLInputElement).value).toBe('X-API-Key');
    fireEvent.change(screen.getByLabelText('Key'), { target: { value: 'abc123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add header' }));

    // The tab moves to Headers, where the row can be edited like any other.
    expect(screen.getByRole('tab', { name: /Headers/ }).getAttribute('aria-selected')).toBe('true');
    expect((screen.getByLabelText('Header name 1') as HTMLInputElement).value).toBe('X-API-Key');
    expect((screen.getByLabelText('Header value 1') as HTMLInputElement).value).toBe('abc123');
  });

  it('requires a variable in a header the server would not encrypt', async () => {
    open();
    await openAuth();
    chooseType('API key');
    fireEvent.change(screen.getByLabelText('Header name'), { target: { value: 'X-Custom-Key' } });
    fireEvent.change(screen.getByLabelText('Key'), { target: { value: 'abc123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add header' }));
    expect(screen.getByText(/only stores a typed key encrypted in the Authorization/)).toBeTruthy();
    expect(headerRows()).toEqual([]);

    fireEvent.click(screen.getByRole('tab', { name: /^Auth/ }));
    chooseType('API key');
    fireEvent.change(screen.getByLabelText('Header name'), { target: { value: 'X-Custom-Key' } });
    fireEvent.change(screen.getByLabelText('Key'), { target: { value: '{{customKey}}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add header' }));
    expect((screen.getByLabelText('Header value 1') as HTMLInputElement).value).toBe(
      '{{customKey}}',
    );
  });

  it('never accepts a typed key in the query string', async () => {
    open();
    await openAuth();
    chooseType('API key');
    fireEvent.click(screen.getByLabelText('Send in the query string'));
    expect((screen.getByLabelText('Parameter name') as HTMLInputElement).value).toBe('api_key');
    fireEvent.change(screen.getByLabelText('Key'), { target: { value: 'abc123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add parameter' }));
    expect(screen.getByText(/refused by the server/)).toBeTruthy();
    expect(screen.queryByLabelText('Parameter name 1')).toBeNull();

    fireEvent.change(screen.getByLabelText('Key'), { target: { value: '{{apiKey}}' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add parameter' }));
    expect(screen.getByRole('tab', { name: /Params/ }).getAttribute('aria-selected')).toBe('true');
    expect((screen.getByLabelText('Parameter value 1') as HTMLInputElement).value).toBe(
      '{{apiKey}}',
    );
  });

  it('checks the name and an empty value', async () => {
    open();
    await openAuth();
    chooseType('API key');
    fireEvent.change(screen.getByLabelText('Header name'), { target: { value: 'Bad Name' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add header' }));
    expect(screen.getByText(/A header name can only use/)).toBeTruthy();
    expect(screen.getByText('Enter a value.')).toBeTruthy();
  });
});

describe('plain HTTP warning', () => {
  it('warns when credentials would be sent without encryption', async () => {
    open(saved({ urlTemplate: 'http://api.example.test/me' }));
    await openAuth();
    expect(screen.queryByText(/without encryption/)).toBeNull();
    chooseType('Bearer token');
    fireEvent.change(screen.getByLabelText('Token'), { target: { value: 'x' } });
    expect((await screen.findByRole('alert')).textContent).toMatch(/http:\/\/.*without encryption/);
  });

  it('does not warn for https', async () => {
    open();
    await openAuth();
    chooseType('Bearer token');
    fireEvent.change(screen.getByLabelText('Token'), { target: { value: 'x' } });
    expect(screen.queryByText(/without encryption/)).toBeNull();
  });
});
