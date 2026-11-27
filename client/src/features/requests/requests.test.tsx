import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiError, mockApi, renderApp, SESSION } from '../../test/render-app';
import type { SavedRequest } from './types';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const ME = { 'GET /api/v1/auth/me': { body: { data: SESSION } } };
const WS = '/api/v1/workspaces/w1';

const saved: SavedRequest = {
  id: 'r1',
  collectionId: 'c1',
  folderId: null,
  name: 'List users',
  method: 'GET',
  urlTemplate: '{{baseUrl}}/users',
  description: 'Returns all users',
  config: { queryParams: [], headers: [], body: { type: 'none' } },
  sortOrder: 0,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('request editor', () => {
  it('creates a request in the chosen collection and then shows it', async () => {
    const { calls } = mockApi({
      ...ME,
      [`POST ${WS}/requests`]: { status: 201, body: { data: saved } },
      [`GET ${WS}/requests/r1`]: { body: { data: saved } },
    });
    renderApp('/requests/new?collectionId=c1&folderId=f1');

    fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'List users' } });
    fireEvent.change(screen.getByLabelText('Method'), { target: { value: 'POST' } });
    fireEvent.change(screen.getByLabelText('URL'), { target: { value: '{{baseUrl}}/users' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create request' }));

    // After saving, the page navigates from "New request" to the saved request.
    expect(await screen.findByRole('heading', { name: 'Request' })).toBeTruthy();
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('List users');
    expect(calls.find((c) => c.method === 'POST')?.body).toMatchObject({
      collectionId: 'c1',
      folderId: 'f1',
      name: 'List users',
      method: 'POST',
      urlTemplate: '{{baseUrl}}/users',
    });
  });

  it('asks for a collection when none was chosen', async () => {
    mockApi({ ...ME });
    renderApp('/requests/new');
    expect(await screen.findByText(/Choose a collection first/)).toBeTruthy();
  });

  it('reopens a saved request with its saved values', async () => {
    mockApi({ ...ME, [`GET ${WS}/requests/r1`]: { body: { data: saved } } });
    renderApp('/requests/r1');

    expect(((await screen.findByLabelText('Name')) as HTMLInputElement).value).toBe('List users');
    expect((screen.getByLabelText('URL') as HTMLInputElement).value).toBe('{{baseUrl}}/users');
    expect((screen.getByLabelText('Method') as HTMLSelectElement).value).toBe('GET');
    expect((screen.getByLabelText('Description') as HTMLTextAreaElement).value).toBe(
      'Returns all users',
    );
  });

  it('flags unsaved changes, saves only what changed, then clears the flag', async () => {
    let current = saved;
    const { calls } = mockApi({
      ...ME,
      [`GET ${WS}/requests/r1`]: () => ({ body: { data: current } }),
      [`PATCH ${WS}/requests/r1`]: ({ body }) => {
        current = { ...current, ...(body as object), updatedAt: '2026-02-02T00:00:00.000Z' };
        return { body: { data: current } };
      },
    });
    renderApp('/requests/r1');

    const save = (await screen.findByRole('button', { name: 'Save' })) as HTMLButtonElement;
    expect(save.disabled).toBe(true); // nothing to save yet
    expect(screen.queryByText(/Unsaved changes/)).toBeNull();

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'List all users' } });
    expect(screen.getByText(/Unsaved changes/)).toBeTruthy();
    expect(save.disabled).toBe(false);

    fireEvent.click(save);
    await waitFor(() => expect(screen.queryByText(/Unsaved changes/)).toBeNull());
    expect(calls.find((c) => c.method === 'PATCH')?.body).toEqual({ name: 'List all users' });
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('List all users');
  });

  it('puts a rejected URL message next to the URL field and keeps what was typed', async () => {
    mockApi({
      ...ME,
      [`GET ${WS}/requests/r1`]: { body: { data: saved } },
      [`PATCH ${WS}/requests/r1`]: apiError(400, 'VALIDATION_ERROR', 'The request is invalid.', [
        { field: 'urlTemplate', message: 'Credentials in the URL are not allowed.' },
      ]),
    });
    renderApp('/requests/r1');

    fireEvent.change(await screen.findByLabelText('URL'), {
      target: { value: 'https://u:p@x.test' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Credentials in the URL are not allowed.')).toBeTruthy();
    expect((screen.getByLabelText('URL') as HTMLInputElement).value).toBe('https://u:p@x.test');
    expect(screen.getByLabelText('URL').getAttribute('aria-invalid')).toBe('true');
  });

  it('deletes only after confirmation and returns to the dashboard', async () => {
    const { calls } = mockApi({
      ...ME,
      [`GET ${WS}/requests/r1`]: { body: { data: saved } },
      [`DELETE ${WS}/requests/r1`]: { status: 204 },
    });
    renderApp('/requests/r1');

    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(calls.some((c) => c.method === 'DELETE')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Confirm delete' }));

    expect(await screen.findByRole('heading', { name: 'Personal workspace' })).toBeTruthy();
    expect(calls.some((c) => c.method === 'DELETE')).toBe(true);
  });

  it('duplicates a request and opens the copy', async () => {
    const copy = { ...saved, id: 'r2', name: 'List users (copy)' };
    mockApi({
      ...ME,
      [`GET ${WS}/requests/r1`]: { body: { data: saved } },
      [`POST ${WS}/requests/r1/duplicate`]: { status: 201, body: { data: copy } },
      [`GET ${WS}/requests/r2`]: { body: { data: copy } },
    });
    renderApp('/requests/r1');

    fireEvent.click(await screen.findByRole('button', { name: 'Duplicate' }));
    await waitFor(() =>
      expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('List users (copy)'),
    );
  });

  it('explains when the request no longer exists', async () => {
    mockApi({
      ...ME,
      [`GET ${WS}/requests/gone`]: apiError(404, 'NOT_FOUND', 'Request not found.'),
    });
    renderApp('/requests/gone');
    expect(await screen.findByText('This request no longer exists.')).toBeTruthy();
  });
});
