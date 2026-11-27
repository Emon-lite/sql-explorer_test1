import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('explorerApi live contract', () => {
  const mockedFetch = vi.fn();

  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_USE_MOCK_API', 'false');
    vi.stubEnv('VITE_API_BASE_URL', '');
    mockedFetch.mockReset();
    vi.stubGlobal('fetch', mockedFetch);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('maps each frontend feature to the existing backend endpoint', async () => {
    mockedFetch
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse({ slug: 'select' }))
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse({ datasetId: 'university-demo-v1' }))
      .mockResolvedValueOnce(jsonResponse({ status: 'valid' }))
      .mockResolvedValueOnce(jsonResponse({ status: 'success', rows: [], columns: [], rowCount: 0 }));

    const api = await import('./explorerApi');
    const payload = {
      query: 'SELECT Name FROM Student',
      dialect: 'mysql' as const,
      datasetId: 'university-demo-v1',
    };

    await api.getTopics();
    await api.getTopicBySlug('select');
    await api.getDatasets();
    await api.getDatasetSchema(payload.datasetId);
    await api.analyzeQuery(payload);
    await api.evaluateQuery(payload);

    expect(mockedFetch.mock.calls.map(([url]) => url)).toEqual([
      '/api/topics',
      '/api/topics/select',
      '/api/datasets',
      '/api/datasets/university-demo-v1/schema',
      '/api/query/analyze',
      '/api/query/evaluate',
    ]);
    expect(mockedFetch).toHaveBeenNthCalledWith(
      5,
      '/api/query/analyze',
      expect.objectContaining({ method: 'POST', body: JSON.stringify(payload) })
    );
    expect(mockedFetch).toHaveBeenNthCalledWith(
      6,
      '/api/query/evaluate',
      expect.objectContaining({ method: 'POST', body: JSON.stringify(payload) })
    );
  });

  it('encodes topic and dataset path parameters', async () => {
    mockedFetch
      .mockResolvedValueOnce(jsonResponse({ slug: 'a/b' }))
      .mockResolvedValueOnce(jsonResponse({ datasetId: 'a/b' }));
    const api = await import('./explorerApi');

    await api.getTopicBySlug('a/b');
    await api.getDatasetSchema('a/b');

    expect(mockedFetch.mock.calls[0]?.[0]).toBe('/api/topics/a%2Fb');
    expect(mockedFetch.mock.calls[1]?.[0]).toBe('/api/datasets/a%2Fb/schema');
  });

  it('uses the live backend when mock mode is not explicitly enabled', async () => {
    mockedFetch.mockResolvedValueOnce(jsonResponse([]));
    const api = await import('./explorerApi');
    await api.getTopics();
    expect(mockedFetch).toHaveBeenCalledOnce();
  });

  it('cannot enable mock responses in a production build', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_USE_MOCK_API', 'true');
    const { USE_MOCK_API } = await import('./apiClient');
    expect(USE_MOCK_API).toBe(false);
  });

  it('preserves structured backend errors for the UI', async () => {
    mockedFetch.mockResolvedValueOnce(
      jsonResponse(
        {
          status: 'error',
          error: { code: 'UNKNOWN_DATASET', message: 'Unknown dataset.' },
        },
        404
      )
    );
    const api = await import('./explorerApi');

    await expect(api.getDatasetSchema('missing')).rejects.toMatchObject({
      name: 'ApiClientError',
      code: 'UNKNOWN_DATASET',
      httpStatus: 404,
      message: 'Unknown dataset.',
    });
  });
});
