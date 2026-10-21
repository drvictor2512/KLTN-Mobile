import { apiClient } from '@/lib/api/api-client';
import { documentUuid, type DocumentKind } from '@/lib/document-lifecycle/api';
import { notificationListSchema, reminderOverviewSchema } from './types';

export async function listNotifications(page = 1, limit = 20, signal?: AbortSignal) {
  if (!Number.isInteger(page) || page < 1 || page > 10000 || !Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error('Trang thông báo không hợp lệ.');
  const { data } = await apiClient.get('/notifications', { params: { page, limit }, signal });
  return notificationListSchema.parse(data);
}
export async function markNotificationRead(id: string, signal?: AbortSignal) {
  await apiClient.post(`/notifications/${documentUuid(id)}/read`, undefined, { signal });
}
export async function markAllNotificationsRead(signal?: AbortSignal) {
  await apiClient.post('/notifications/read-all', undefined, { signal });
}
export async function getReminderOverview(kind: DocumentKind, id: string, signal?: AbortSignal) {
  const { data } = await apiClient.get(`/${kind === 'contract' ? 'contracts' : 'appendices'}/${documentUuid(id)}/reminders`, { signal });
  return reminderOverviewSchema.parse(data);
}
export async function remindSigner(id: string, signal?: AbortSignal) {
  const { data } = await apiClient.post<{ status: 'PENDING'; queuedAt: string }>(`/signers/${documentUuid(id)}/remind`, undefined, { signal });
  if (data.status !== 'PENDING' || !Number.isFinite(Date.parse(data.queuedAt))) throw new Error('Chưa thể xác nhận trạng thái hàng đợi nhắc ký. Hãy kiểm tra lại.');
  return data;
}
