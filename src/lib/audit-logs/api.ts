import { apiClient } from '@/lib/api/api-client';
import type { AuditLogListParams, PaginatedAuditLogs } from './types';

export async function listContractAuditLogs(contractId: string, params: AuditLogListParams, signal?: AbortSignal) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(contractId)) throw new Error('Đường dẫn hợp đồng không hợp lệ. Vui lòng chọn lại từ danh sách.');
  return (await apiClient.get<PaginatedAuditLogs>(`/contracts/${contractId}/audit-logs`, { params, signal })).data;
}
