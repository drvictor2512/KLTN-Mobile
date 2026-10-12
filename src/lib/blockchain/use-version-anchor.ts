import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ApiError } from '@/lib/api/api-error';
import { getAnchorBatch, getLatestAppendixAnchor, getLatestContractVersionAnchor } from './api';
import { blockchainError, checkDocumentAnchor, pendingAnchor } from './utils';
import type { DocumentAnchor } from './types';

export function useDocumentAnchor(type: 'CONTRACT_VERSION' | 'APPENDIX', versionId: string) {
  const [anchor, setAnchor] = useState<DocumentAnchor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    const request = type === 'CONTRACT_VERSION' ? getLatestContractVersionAnchor(versionId, controller.signal) : getLatestAppendixAnchor(versionId, controller.signal);
    void request.then(value => {
      if (!controller.signal.aborted) setAnchor(checkDocumentAnchor(value, type, versionId));
    }).catch(cause => {
      if (controller.signal.aborted) return;
      if (cause instanceof ApiError && cause.status === 404) setAnchor(null);
      else setError(blockchainError(cause));
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [type, versionId, revision]));
  const batchId = anchor?.id;
  const pending = pendingAnchor(anchor);
  useFocusEffect(useCallback(() => {
    if (!batchId || !pending) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const poll = async () => {
      let again = true;
      try {
        const result = checkDocumentAnchor(await getAnchorBatch(batchId, controller.signal), type, versionId);
        if (controller.signal.aborted) return;
        setAnchor(result); setError(''); again = pendingAnchor(result);
      } catch (cause) { if (!controller.signal.aborted) setError(blockchainError(cause)); }
      if (again && !controller.signal.aborted) timer = setTimeout(() => void poll(), 3000);
    };
    void poll();
    return () => { controller.abort(); if (timer) clearTimeout(timer); };
  }, [batchId, pending, type, versionId]));
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  const accept = useCallback((value: DocumentAnchor) => { setAnchor(checkDocumentAnchor(value, type, versionId)); setError(''); }, [type, versionId]);
  return { anchor, loading, error, refresh, accept };
}

export function useVersionAnchor(versionId: string) { return useDocumentAnchor('CONTRACT_VERSION', versionId); }
