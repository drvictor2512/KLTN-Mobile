import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ApiError } from '@/lib/api/api-error';
import { blockchainError } from '@/lib/blockchain/utils';
import { checkArtifact, getFinalArtifact } from './api';
import type { FinalArtifact, FinalArtifactTarget } from './types';

export function useFinalArtifact(type: FinalArtifactTarget, documentId: string) {
  const [artifact, setArtifact] = useState<FinalArtifact>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    const current = ++generation.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setError(''); setLoading(true);
    const poll = async () => {
      if (controller.signal.aborted || current !== generation.current) return;
      let found = false;
      try {
        const value = checkArtifact(await getFinalArtifact(type, documentId, controller.signal), type, documentId);
        if (controller.signal.aborted || current !== generation.current) return;
        setArtifact(value); setError(''); found = true;
      } catch (cause) {
        if (controller.signal.aborted || current !== generation.current) return;
        if (!(cause instanceof ApiError && cause.status === 404)) setError(blockchainError(cause));
      } finally { if (!controller.signal.aborted && current === generation.current) setLoading(false); }
      if (!found && !controller.signal.aborted && current === generation.current) timer = setTimeout(() => void poll(), 5000);
    };
    void poll();
    return () => { controller.abort(); generation.current++; if (timer) clearTimeout(timer); };
  }, [type, documentId, revision]));
  const accept = useCallback((value: FinalArtifact) => {
    generation.current++; setArtifact(checkArtifact(value, type, documentId)); setLoading(false); setError('');
  }, [type, documentId]);
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  return { artifact, error, loading, accept, refresh };
}
