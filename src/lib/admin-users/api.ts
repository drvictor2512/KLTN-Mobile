import { apiClient } from '@/lib/api/api-client';
import type { AdminUser, AdminUserListParams, AdminUserPage, UpdateAccountRolePayload } from './types';

function uuid(id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Đường dẫn người dùng không hợp lệ. Vui lòng chọn lại từ danh sách.');
  return id;
}
export async function listAdminUsers(params: AdminUserListParams, signal?: AbortSignal) {
  return (await apiClient.get<AdminUserPage>('/users', { params, signal })).data;
}
export async function getAdminUser(id: string, signal?: AbortSignal) {
  return (await apiClient.get<AdminUser>(`/users/${uuid(id)}`, { signal })).data;
}
export async function updateAdminUserRole(id: string, payload: UpdateAccountRolePayload) {
  uuid(id);
  if (!['USER', 'ADMIN'].includes(payload.role)) throw new Error('Vai trò tài khoản không hợp lệ.');
  return (await apiClient.patch<AdminUser>(`/users/${id}/role`, payload)).data;
}
