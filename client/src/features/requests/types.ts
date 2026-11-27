import type { HttpMethod } from '../collections/types';

export type KeyValueRow = { key: string; value: string; enabled: boolean };

export type RequestBody =
  | { type: 'none' }
  | { type: 'json'; content: string }
  | { type: 'text'; content: string }
  | { type: 'form'; fields: KeyValueRow[] };

export type RequestConfig = {
  queryParams: KeyValueRow[];
  headers: KeyValueRow[];
  body: RequestBody;
  timeoutMs?: number;
};

export type SavedRequest = {
  id: string;
  collectionId: string;
  folderId: string | null;
  name: string;
  method: HttpMethod;
  urlTemplate: string;
  description: string | null;
  config: RequestConfig;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

/** The fields the Phase 2 editor can change. Headers, params and body come in Phase 3. */
export type RequestFormValues = {
  name: string;
  method: HttpMethod;
  urlTemplate: string;
  description: string;
};
