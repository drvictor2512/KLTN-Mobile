import { ApiError } from '@/lib/api/api-error';
import type { AuthStatus } from '@/lib/auth/auth-context';
import type { UserRole } from '@/lib/auth/types';

export function adminRouteDecision(status: AuthStatus, role?: UserRole | null) {
  if (status === 'loading' || status === 'error') return status;
  if (status !== 'authenticated') return 'login';
  return role === 'ADMIN' ? 'allow' : 'dashboard';
}
export function nextAccountRole(role: UserRole): UserRole { return role === 'ADMIN' ? 'USER' : 'ADMIN'; }
export function adminUserError(error: unknown) {
  const messages: Record<string, string> = {
    USER_NOT_FOUND: 'Không tìm thấy tài khoản người dùng.',
    SELF_ROLE_CHANGE_FORBIDDEN: 'Bạn không thể tự thay đổi quyền của tài khoản đang đăng nhập.',
    INSUFFICIENT_ROLE: 'Tài khoản hiện tại không có quyền quản trị.',
  };
  if (error instanceof ApiError) {
    if (error.code && messages[error.code]) return messages[error.code];
    if (error.status === 403) return 'Tài khoản hiện tại không có quyền thực hiện chức năng quản trị.';
  }
  return error instanceof Error ? error.message : 'Không thể xử lý yêu cầu quản trị. Vui lòng thử lại.';
}
export function adminUserDate(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleString('vi-VN') : '—';
}
