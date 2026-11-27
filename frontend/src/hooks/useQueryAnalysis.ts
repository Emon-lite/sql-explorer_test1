import { useEffect, useRef, useState } from 'react';
import { analyzeQuery } from '../services/explorerApi';
import type { AnalyzeQueryResponse, SqlDialect } from '../types/api';

interface UseQueryAnalysisParams {
  query: string;
  dialect: SqlDialect;
  datasetId: string;
  debounceMs?: number;
}

export interface UseQueryAnalysisResult {
  analysis: AnalyzeQueryResponse | null;
  isAnalyzing: boolean;
  networkError: string | null;
}

interface AnalysisState {
  requestKey: string;
  analysis: AnalyzeQueryResponse | null;
  networkError: string | null;
}

export function useQueryAnalysis({
  query,
  dialect,
  datasetId,
  debounceMs = 300,
}: UseQueryAnalysisParams): UseQueryAnalysisResult {
  const [state, setState] = useState<AnalysisState>({
    requestKey: '',
    analysis: null,
    networkError: null,
  });
  const requestSeqRef = useRef(0);
  const requestKey = JSON.stringify([query, dialect, datasetId]);
  const hasQuery = Boolean(query.trim());

  useEffect(() => {
    const sequence = ++requestSeqRef.current;
    if (!query.trim()) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const result = await analyzeQuery(
          { query, dialect, datasetId },
          controller.signal
        );
        if (requestSeqRef.current === sequence) {
          setState({ requestKey, analysis: result, networkError: null });
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (requestSeqRef.current === sequence) {
          setState({
            requestKey,
            analysis: null,
            networkError:
              err instanceof Error
                ? err.message
                : 'Failed to analyze query. Please try again.',
          });
        }
      }
    }, debounceMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, dialect, datasetId, debounceMs, requestKey]);

  if (!hasQuery) {
    return { analysis: null, isAnalyzing: false, networkError: null };
  }
  if (state.requestKey !== requestKey) {
    return { analysis: null, isAnalyzing: true, networkError: null };
  }
  return {
    analysis: state.analysis,
    isAnalyzing: false,
    networkError: state.networkError,
  };
}
