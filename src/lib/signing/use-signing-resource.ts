import { useEffect } from 'react';
import { onDocumentChange } from '@/lib/document-lifecycle/events';
﻿import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useRef } from 'react';
import { signingError } from './utils';

export function useSigningResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const focused = useRef(false);
  const request = useRef<AbortController | null>(null);
  const refresh = useCallback(async () => {
    if (!focused.current) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError(''); setLoading(true);
    try {
      const value = await load(controller.signal);
      if (controller.signal.aborted) return;
      setData(value);
      return value;
    } catch (cause) {
      if (!controller.signal.aborted) setError(signingError(cause));
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [load]);
  useFocusEffect(useCallback(() => {
    focused.current = true;
    setData(undefined);
    void refresh();
    return () => {
      focused.current = false;
      request.current?.abort();
    };
  }, [refresh]));
  // Apply the actual mutation response immediately, cancelling any older GET
  // that could overwrite it. Keep the screen mounted during the refresh.
  const updateData = useCallback((update: (previous: T | undefined) => T | undefined) => {
    if (!focused.current) return;
    request.current?.abort();
    setData(update);
    setLoading(false);
  }, []);
  const retry = useCallback(() => { void refresh(); }, [refresh]);
  useEffect(() => onDocumentChange(retry), [retry]);
  return { data, error, loading, retry, refresh, updateData };
}

