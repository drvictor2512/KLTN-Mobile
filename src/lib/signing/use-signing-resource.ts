import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { signingError } from './utils';

export function useSigningResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setData(undefined); setError(''); setLoading(true);
    void load(controller.signal).then(value => {
      if (!controller.signal.aborted) setData(value);
    }).catch(cause => {
      if (!controller.signal.aborted) setError(signingError(cause));
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [load, revision]));
  const retry = useCallback(() => setRevision(value => value + 1), []);
  return { data, error, loading, retry };
}

