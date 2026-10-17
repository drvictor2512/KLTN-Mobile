import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';

export function useFocusResource<T>(load: (signal: AbortSignal) => Promise<T>, formatError: (error: unknown) => string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const mounted = useRef(false);
  const focused = useRef(false);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; request.current?.abort(); };
  }, []);

  const refresh = useCallback(async () => {
    if (!focused.current) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true); setError('');
    try {
      const value = await load(controller.signal);
      if (controller.signal.aborted || !mounted.current) return;
      setData(value);
      return value;
    } catch (cause) {
      if (!controller.signal.aborted && mounted.current) setError(formatError(cause));
    } finally {
      if (!controller.signal.aborted && mounted.current) setLoading(false);
    }
  }, [load, formatError]);

  useFocusEffect(useCallback(() => {
    focused.current = true;
    setData(undefined);
    void refresh();
    return () => { focused.current = false; request.current?.abort(); };
  }, [refresh]));

  const updateData = useCallback((update: (previous: T | undefined) => T | undefined) => {
    if (!mounted.current) return;
    // A GET started before the DELETE must not restore the removed row.
    request.current?.abort();
    setData(update); setError(''); setLoading(false);
  }, []);
  const retry = useCallback(() => { void refresh(); }, [refresh]);
  return { data, error, loading, refresh, retry, updateData };
}
