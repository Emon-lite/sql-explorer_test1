import type {
  AnalyzeQueryRequest,
  AnalyzeQueryResponse,
  DatasetSchema,
  DatasetSummary,
  EvaluateQueryRequest,
  EvaluateQueryResponse,
  TopicDetail,
  TopicSummary,
} from '../types/api';
import { fetchJson } from './apiClient';

// Keep the mock import behind a build-time development guard so it is not part of
// the production bundle; VITE_USE_MOCK_API is only honored by Vite's dev server.
const USE_DEV_MOCKS =
  import.meta.env.DEV &&
  String(import.meta.env.VITE_USE_MOCK_API ?? 'false').toLowerCase() === 'true';

export async function getTopics(): Promise<TopicSummary[]> {
  if (USE_DEV_MOCKS) return (await import('./mockApi')).mockGetTopics();
  return fetchJson<TopicSummary[]>('/api/topics');
}

export async function getTopicBySlug(slug: string): Promise<TopicDetail> {
  if (USE_DEV_MOCKS) return (await import('./mockApi')).mockGetTopicBySlug(slug);
  return fetchJson<TopicDetail>(`/api/topics/${encodeURIComponent(slug)}`);
}

export async function getDatasets(): Promise<DatasetSummary[]> {
  if (USE_DEV_MOCKS) return (await import('./mockApi')).mockGetDatasets();
  return fetchJson<DatasetSummary[]>('/api/datasets');
}

export async function getDatasetSchema(datasetId: string): Promise<DatasetSchema> {
  if (USE_DEV_MOCKS) return (await import('./mockApi')).mockGetDatasetSchema(datasetId);
  return fetchJson<DatasetSchema>(
    `/api/datasets/${encodeURIComponent(datasetId)}/schema`
  );
}

export async function analyzeQuery(
  payload: AnalyzeQueryRequest,
  signal?: AbortSignal
): Promise<AnalyzeQueryResponse> {
  if (USE_DEV_MOCKS) {
    return (await import('./mockApi')).mockAnalyzeQuery(payload, signal);
  }
  return fetchJson<AnalyzeQueryResponse>('/api/query/analyze', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}

export async function evaluateQuery(
  payload: EvaluateQueryRequest,
  signal?: AbortSignal
): Promise<EvaluateQueryResponse> {
  if (USE_DEV_MOCKS) {
    return (await import('./mockApi')).mockEvaluateQuery(payload, signal);
  }
  return fetchJson<EvaluateQueryResponse>('/api/query/evaluate', {
    method: 'POST',
    body: JSON.stringify(payload),
    signal,
  });
}
