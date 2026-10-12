import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '@/lib/auth/auth-context';
import { adminUserError } from './utils';

export function useAdminResource<T>(load: (signal: AbortSignal) => Promise<T>) {
  const { status, user } = useAuth();
  const allowed = status === 'authenticated' && user?.role === 'ADMIN';
  const [data, setData] = useState<T>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setData(undefined); setError(''); setLoading(allowed);
    if (allowed) void load(controller.signal).then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(cause => { if (!controller.signal.aborted) setError(adminUserError(cause)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [load, allowed, revision, user?.id]));
  const retry = useCallback(() => setRevision(value => value + 1), []);
  return { data: allowed ? data : undefined, error: allowed ? error : '', loading, retry };
}
