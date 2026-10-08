import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
}
export function useContractResource<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  useFocusEffect(useCallback(() => {
    const current = ++generation.current;
    setLoading(true);
    setError('');
    setData(undefined);
    void load().then(value => {
      if (current === generation.current) setData(value);
    }).catch(cause => {
      if (current === generation.current) setError(errorMessage(cause));
    }).finally(() => {
      if (current === generation.current) setLoading(false);
    });
    return () => { generation.current++; };
  }, [load, revision]));
  return { data, error, loading, retry: () => setRevision(value => value + 1) };
}

