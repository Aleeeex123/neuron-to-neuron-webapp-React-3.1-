import { useEffect, useState } from 'react';
import { apiClient, errorText } from '../api/client';
import type { AsyncState } from '../types';

// GET-запрос с состоянием loading / error / success
export function useFetch<T>(url: string): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get<T>(url)
      .then((response) => {
        if (!cancelled) setState({ status: 'success', data: response.data });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', message: errorText(error) });
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return state;
}