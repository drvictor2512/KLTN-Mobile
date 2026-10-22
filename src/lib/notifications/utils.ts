import { ApiError } from '@/lib/api/api-error';
import type { AppNotification, NotificationList, ReminderItem } from './types';
import type { NotificationReadEvent } from './events';
export function notificationActionPath(path: string | null): string | null {
  if (path === '/app/signing') return '/to-sign';
  const uuid = '[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}';
  const receipt = new RegExp('^/guest-documents#delivery=(' + uuid + ')$', 'i').exec(path ?? '');
  if (receipt) return '/guest-documents?delivery=' + receipt[1];
  const match = new RegExp('^/app/contracts/(' + uuid + ')(?:/appendices/(' + uuid + '))?$', 'i').exec(path ?? '');
  return match ? '/contracts/' + match[1] + (match[2] ? '/appendices/' + match[2] : '') : null;
}

export function emailStatusLabel(status: AppNotification['status']): string {
  return { PENDING: 'Email đang chờ gửi / thử lại', SENT: 'Nhà cung cấp đã tiếp nhận email', FAILED: 'Email gửi thất bại', CANCELLED: 'Đã bỏ lời nhắc không còn phù hợp' }[status];
}
export function reminderDisabledReason(item: ReminderItem, now = Date.now()): string | null {
  if (item.blockedReason === 'INVITATION_RENEWAL_REQUIRED') return 'Cần cấp lại / gửi lại lời mời ký trước.';
  if (item.blockedReason === 'SIGNER_NOT_PENDING') return 'Người này không còn lượt ký đang chờ.';
  if (item.blockedReason) return 'Yêu cầu ký không còn mở hoặc đã hết hạn.';
  if (item.nextAllowedAt && Date.parse(item.nextAllowedAt) > now) return 'Đã nhắc trong 24 giờ qua. Vui lòng chờ đến lượt tiếp theo.';
  return null;
}
export function notificationErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'REMINDER_COOLDOWN') return 'Người ký vừa được nhắc. Mỗi người chỉ nhận một lời nhắc trong 24 giờ.';
    if (error.code === 'INVITATION_RENEWAL_REQUIRED') return 'Lời mời chưa gửi thành công hoặc đã hết hạn. Hãy cấp lại lời mời trước.';
    if (['SIGNING_NOT_OPEN', 'SIGNER_NOT_PENDING', 'SIGNING_STATE_CHANGED'].includes(error.code ?? '')) return 'Trạng thái ký vừa thay đổi. Hãy tải lại danh sách.';
    if (error.status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
    if (error.status === 403 || error.status === 404) return 'Không tìm thấy thông báo/tài liệu hoặc bạn không có quyền truy cập.';
    if (error.status === 0) return error.message;
  }
  return 'Không thể xử lý thông báo lúc này. Vui lòng thử lại.';
}
export function applyNotificationRead(data: NotificationList, event: NotificationReadEvent): NotificationList {
  const alreadyRead = event.id && data.items.some(item => item.id === event.id && item.readAt);
  return { ...data, unreadCount: event.id ? Math.max(0, data.unreadCount - (alreadyRead ? 0 : 1)) : 0,
    items: data.items.map(item => !item.readAt && (!event.id || item.id === event.id) ? { ...item, readAt: event.readAt } : item) };
}
