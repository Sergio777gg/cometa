import { useEffect, useState } from 'react';
import { api } from './api.js';

export function useApi(path, revision, onSessionExpired) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const request = { path, revision, attempt };
    api(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setResult({ ...request, data });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.status === 401) onSessionExpired();
        else setResult({ ...request, error });
      });
    return () => controller.abort();
  }, [path, revision, attempt, onSessionExpired]);

  const current = result?.path === path && result.revision === revision && result.attempt === attempt;
  return { data: current ? result.data : undefined, error: current ? result.error : undefined,
    retry: () => setAttempt((value) => value + 1) };
}
