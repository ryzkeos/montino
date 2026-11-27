import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, is_abort } from '../../services/api_client';

export type AsyncStatus = 'loading' | 'error' | 'success';

export interface AsyncState<T> {
  status: AsyncStatus;
  data: T | null;
  error: ApiError | null;
  reload: () => void;
  refreshing: boolean;
}

export function use_async_data<T>(loader: (signal: AbortSignal) => Promise<T>, deps: ReadonlyArray<unknown>): AsyncState<T> {
  const [status, set_status] = useState<AsyncStatus>('loading');
  const [data, set_data] = useState<T | null>(null);
  const [error, set_error] = useState<ApiError | null>(null);
  const [refreshing, set_refreshing] = useState(false);
  const [tick, set_tick] = useState(0);
  const loader_ref = useRef(loader);
  loader_ref.current = loader;
  const has_data = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    if (has_data.current) set_refreshing(true);
    else set_status('loading');
    loader_ref
      .current(controller.signal)
      .then((result) => {
        has_data.current = true;
        set_data(result);
        set_error(null);
        set_status('success');
        set_refreshing(false);
      })
      .catch((caught: unknown) => {
        if (is_abort(caught)) return;
        set_error(caught instanceof ApiError ? caught : new ApiError(0, 'unknown', 'Something Went Wrong. Try Again'));
        set_status('error');
        set_refreshing(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => set_tick((value) => value + 1), []);
  return { status, data, error, reload, refreshing };
}
