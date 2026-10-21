import { apiClient } from '@/lib/api/api-client';
import { emitDocumentChange } from './events';
export type DocumentKind = 'contract' | 'appendix';
export type LifecycleAction = 'cancel' | 'archive' | 'unarchive';
export type ArchiveScope = 'working' | 'archived' | 'all';
export function decisionReason(value: string) {
  const reason = value.trim();
  if (reason.length < 5 || reason.length > 1000) throw new Error('Lý do phải có từ 5 đến 1.000 ký tự.');
  return reason;
}
export function documentUuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn tài liệu không hợp lệ.');
  return id;
}
export async function changeDocumentLifecycle(kind: DocumentKind, id: string, action: LifecycleAction, reason?: string, signal?: AbortSignal) {
  const collection = kind === 'contract' ? 'contracts' : 'appendices';
  await apiClient.post(`/${collection}/${documentUuid(id)}/${action === 'cancel' ? 'signing/cancel' : action}`, action === 'cancel' ? { reason: decisionReason(reason ?? '') } : undefined, { signal });
  emitDocumentChange();
}
