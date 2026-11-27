import type { ApiErrorResponse } from '../types/api';

// Mocks are an explicit development-only option. A production build always uses
// the configured backend, even if a deployment accidentally sets this variable.
export const USE_MOCK_API =
  import.meta.env.DEV &&
  String(import.meta.env.VITE_USE_MOCK_API ?? 'false').toLowerCase() === 'true';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '')
  .trim()
  .replace(/\/+$/, '');

export class ApiClientError extends Error {
  readonly code: string;
  readonly httpStatus?: number;

  constructor(message: string, code = 'API_ERROR', httpStatus?: number) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export async function fetchJson<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('Accept', 'application/json');

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiClientError(
      'Unable to reach the SQL Explorer API. Check that the backend server is running.',
      'NETWORK_ERROR'
    );
  }

  if (response.status === 204) return undefined as T;

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiClientError(
      'The server returned an unexpected non-JSON response. Check the API base URL and Vite proxy configuration.',
      'INVALID_JSON',
      response.status
    );
  }

  if (!response.ok) {
    const apiErr = data as Partial<ApiErrorResponse> | null;
    const message =
      apiErr?.error?.message || `Request failed with status ${response.status}.`;
    const code = apiErr?.error?.code || 'HTTP_ERROR';
    throw new ApiClientError(message, code, response.status);
  }

  return data as T;
}
