import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ApiError } from '@/lib/api/api-error';
import { getAnchorBatch, getLatestContractVersionAnchor } from './api';
import { blockchainError, checkVersionAnchor, pendingAnchor } from './utils';
import type { VersionAnchor } from './types';

export function useVersionAnchor(versionId: string) {
  const [anchor, setAnchor] = useState<VersionAnchor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    void getLatestContractVersionAnchor(versionId, controller.signal).then(value => {
      if (!controller.signal.aborted) setAnchor(checkVersionAnchor(value, versionId));
    }).catch(cause => {
      if (controller.signal.aborted) return;
      if (cause instanceof ApiError && cause.status === 404) setAnchor(null);
      else setError(blockchainError(cause));
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [versionId, revision]));
  const batchId = anchor?.id;
  const pending = pendingAnchor(anchor);
  useFocusEffect(useCallback(() => {
    if (!batchId || !pending) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      let again = true;
      try {
        const result = checkVersionAnchor(await getAnchorBatch(batchId, controller.signal), versionId);
        if (controller.signal.aborted) return;
        setAnchor(result); setError(''); again = pendingAnchor(result);
      } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause)); }
      if (again && !controller.signal.aborted) timer = setTimeout(() => void poll(), 3000);
    };
    void poll();
    return () => { controller.abort(); if (timer) clearTimeout(timer); };
  }, [batchId, pending, versionId]));
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  const accept = useCallback((value: VersionAnchor) => { setAnchor(checkVersionAnchor(value, versionId)); setError(''); }, [versionId]);
  return { anchor, loading, error, refresh, accept };
}
