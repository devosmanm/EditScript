import { randomUUID } from 'node:crypto';
import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
  type Response,
} from '@playwright/test';
import { PASSWORD, WEB_URL } from './constants';
import { confirmationToken } from './mail';

export { expect, PASSWORD };

const runId = process.env['E2E_RUN_ID'] ?? '';

/** An email that carries this run's id, so cleanup removes exactly the accounts this run made. */
export function uniqueEmail(label = 'user'): string {
  if (!/^[a-f0-9]{8}$/.test(runId))
    throw new Error('E2E_RUN_ID is missing: run through Playwright.');
  return `${label}-${randomUUID()}@run-${runId}.example.test`;
}

type Json = Record<string, unknown>;

/**
 * Shortcuts that create data through the real API, for test setup only. The screens under test
 * are always driven through the browser; this just avoids clicking through setup.
 */
export class Api {
  constructor(
    private readonly request: APIRequestContext,
    readonly workspaceId: string,
  ) {}

  private url(path: string) {
    return `/api/v1/workspaces/${this.workspaceId}${path}`;
  }

  // The API only accepts calls that name the web app as their origin.
  private headers = { Origin: WEB_URL };

  private async send<T>(
    method: 'post' | 'patch' | 'delete',
    path: string,
    data?: Json,
  ): Promise<T> {
    const response = await this.request[method](this.url(path), {
      headers: this.headers,
      ...(data ? { data } : {}),
    });
    if (!response.ok()) {
      throw new Error(`Setup call ${method.toUpperCase()} ${path} failed: ${response.status()}`);
    }
    return ((await response.json().catch(() => ({}))) as { data: T }).data;
  }

  collection(name: string) {
    return this.send<{ id: string; name: string }>('post', '/collections', { name });
  }

  folder(collectionId: string, name: string, parentFolderId: string | null = null) {
    return this.send<{ id: string; name: string }>('post', `/collections/${collectionId}/folders`, {
      name,
      parentFolderId,
    });
  }

  /** A collection with several saved requests, created in parallel (the database is remote, so one call at a time is slow). */
  async seed(collectionName: string, requestNames: string[], options: { ordered?: boolean } = {}) {
    const collection = await this.collection(collectionName);
    if (options.ordered) {
      // One at a time, so the saved order is exactly the order given.
      const requests: { id: string; name: string }[] = [];
      for (const name of requestNames) requests.push(await this.saved(collection.id, name));
      return { collection, requests };
    }
    const requests = await Promise.all(requestNames.map((name) => this.saved(collection.id, name)));
    return { collection, requests };
  }

  saved(collectionId: string, name: string, extra: Json = {}) {
    return this.send<{ id: string; name: string }>('post', '/requests', {
      collectionId,
      name,
      urlTemplate: `https://example.test/${name.toLowerCase().replaceAll(' ', '-')}`,
      ...extra,
    });
  }
}

type Fixtures = {
  /** A freshly registered account with a confirmed address, signed in in this browser. */
  account: { api: Api; email: string };
  /** Collects the text of every API response, to check that a secret never comes back. */
  apiBodies: { all: () => string[]; clear: () => void };
};

export const test = base.extend<Fixtures>({
  account: async ({ page }, use) => {
    const email = uniqueEmail('e2e');
    const registered = await page.request.post('/api/v1/auth/register', {
      headers: { Origin: WEB_URL },
      data: { email, password: PASSWORD },
    });
    if (registered.status() !== 201) {
      throw new Error(`Setup: register failed with ${registered.status()}`);
    }
    // Confirm the address with the emailed link, as a person would.
    const confirmed = await page.request.post('/api/v1/auth/email-confirmation/confirm', {
      headers: { Origin: WEB_URL },
      data: { token: await confirmationToken(email) },
    });
    if (confirmed.status() !== 204) {
      throw new Error(`Setup: confirming the address failed with ${confirmed.status()}`);
    }
    const workspaces = await page.request.get('/api/v1/workspaces');
    const workspaceId = ((await workspaces.json()) as { data: { id: string }[] }).data[0]?.id;
    if (!workspaceId) throw new Error('Setup: no workspace');
    await use({ api: new Api(page.request, workspaceId), email });
  },

  apiBodies: async ({ page }, use) => {
    const bodies: string[] = [];
    const onResponse = async (response: Response) => {
      if (!response.url().includes('/api/')) return;
      try {
        bodies.push(await response.text());
      } catch {
        /* a response that was cancelled has no body */
      }
    };
    page.on('response', onResponse);
    await use({ all: () => [...bodies], clear: () => void bodies.splice(0) });
    page.off('response', onResponse);
  },
});

/** The text of everything the page keeps in this browser: storage, cookies and the visible page. */
export async function browserLeftovers(page: Page): Promise<string> {
  const stored = await page.evaluate(() => {
    const dump = (s: Storage) =>
      Object.fromEntries(Object.keys(s).map((key) => [key, s.getItem(key)]));
    return JSON.stringify({
      local: dump(window.localStorage),
      session: dump(window.sessionStorage),
      cookie: document.cookie,
    });
  });
  const cookies = JSON.stringify(await page.context().cookies());
  return `${stored}\n${cookies}`;
}
