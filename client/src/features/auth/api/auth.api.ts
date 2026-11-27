import { ApiError, apiGet, apiPost } from '../../../lib/api-client';
import type { Credentials, CurrentSession, User } from '../types';

/** Returns null (not an error) when nobody is signed in. */
export async function fetchCurrentSession(): Promise<CurrentSession | null> {
  try {
    return await apiGet<CurrentSession>('/api/v1/auth/me');
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export function registerAccount(credentials: Credentials): Promise<{ user: User }> {
  return apiPost('/api/v1/auth/register', credentials);
}

export function loginAccount(credentials: Credentials): Promise<{ user: User }> {
  return apiPost('/api/v1/auth/login', credentials);
}

export function logoutAccount(): Promise<void> {
  return apiPost('/api/v1/auth/logout');
}
