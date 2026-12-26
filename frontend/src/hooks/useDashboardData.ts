import { useCallback, useEffect, useState } from 'react';
import { fetchDashboardOverview } from '../services/workspaceService';
import type { AsyncDataState, DashboardOverview } from '../types/domain';

export type PreviewMode = 'default' | 'empty';

interface UseDashboardDataResult {
  state: AsyncDataState<DashboardOverview>;
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
  reload: (options?: { delayMs?: number }) => void;
}

export function useDashboardData(): UseDashboardDataResult {
  const [previewMode, setPreviewModeState] = useState<PreviewMode>('default');
  const [requestToken, setRequestToken] = useState(0);
  const [customDelay, setCustomDelay] = useState(260);
  const [state, setState] = useState<AsyncDataState<DashboardOverview>>({
    status: 'loading',
    data: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchDashboardOverview({
      delayMs: customDelay,
      simulateEmpty: previewMode === 'empty',
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        if (!result) {
          setState({ status: 'empty', data: null, error: null });
          return;
        }
        setState({ status: 'success', data: result, error: null });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setState({
          status: 'error',
          data: null,
          error:
            err instanceof Error
              ? err.message
              : 'An unexpected error occurred while loading demo data.',
        });
      });

    return () => {
      controller.abort();
    };
  }, [previewMode, requestToken, customDelay]);

  const setPreviewMode = useCallback((mode: PreviewMode) => {
    setState((prev) => ({ ...prev, status: 'loading', error: null }));
    setCustomDelay(220);
    setPreviewModeState(mode);
  }, []);

  const reload = useCallback((options?: { delayMs?: number }) => {
    setState((prev) => ({ ...prev, status: 'loading', error: null }));
    setCustomDelay(options?.delayMs ?? 380);
    setRequestToken((n) => n + 1);
  }, []);

  return { state, previewMode, setPreviewMode, reload };
}
