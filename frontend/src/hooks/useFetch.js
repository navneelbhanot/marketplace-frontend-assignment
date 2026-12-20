import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../utils/errors';

/**
 * Run an async loader and track { data, loading, error }.
 * `loader` receives an AbortSignal and must be memoised by the caller
 * (useCallback); the request is aborted when it changes or on unmount, so a
 * slow response can never overwrite a newer one.
 */
export function useFetch(loader) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- entering the loading state for a new request
    setState((previous) => ({ ...previous, loading: true, error: '' }));
    loader(controller.signal)
      .then((data) => setState({ data, loading: false, error: '' }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        setState({ data: null, loading: false, error: getErrorMessage(err) });
      });
    return () => controller.abort();
  }, [loader, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}
