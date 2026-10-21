import { useEffect } from 'react';
import { onDocumentChange } from '@/lib/document-lifecycle/events';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ApiError } from '@/lib/api/api-error';
import { listContractAuditLogs } from './api';
import type { PaginatedAuditLogs } from './types';

function auditError(cause: unknown) {
  if (cause instanceof ApiError) {
    if (cause.code === 'CONTRACT_NOT_FOUND') return 'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.';
    if (cause.status === 403) return 'Bạn không có quyền xem lịch sử của hợp đồng này.';
  }
  return cause instanceof Error ? cause.message : 'Không thể tải lịch sử hoạt động của hợp đồng. Vui lòng thử lại.';
}
export function useContractAuditLogs(contractId: string, page: number) {
  const [data, setData] = useState<PaginatedAuditLogs>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setData(undefined); setLoading(true); setError('');
    void listContractAuditLogs(contractId, { page, limit: 20 }, controller.signal)
      .then(value => { if (!controller.signal.aborted) setData(value); })
      .catch(cause => { if (!controller.signal.aborted) setError(auditError(cause)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [contractId, page, revision]));
  const retry = useCallback(() => setRevision(value => value + 1), []);
  useEffect(() => onDocumentChange(retry), [retry]);
  return { data, loading, error, retry };
}
