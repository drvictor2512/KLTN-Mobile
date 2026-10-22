import { ApiError } from '@/lib/api/api-error';
import { blockchainError } from '@/lib/blockchain/utils';
export function readGuestDeliveryId(value: string) {
  const input = value.trim();
  const id = input.includes('#') ? new URLSearchParams(input.slice(input.indexOf('#') + 1)).get('delivery') : input;
  if (!id || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error('Liên kết nhận PDF không hợp lệ. Hãy dùng liên kết trong email nhận PDF cuối.');
  return id;
}
export function guestDocumentError(error: unknown) {
  const messages: Record<string, string> = {
    GUEST_DOCUMENT_AUTH_INVALID: 'OTP hoặc phiên nhận PDF không hợp lệ, đã hết hạn hoặc đã được dùng. Hãy yêu cầu OTP mới.',
    GUEST_DOCUMENT_RATE_LIMITED: 'Bạn vừa yêu cầu nhận PDF hoặc OTP quá nhiều lần. Vui lòng đợi trước khi thử lại.',
    GUEST_DOCUMENT_EMAIL_UNAVAILABLE: 'Chưa gửi được OTP tới email người ký. Vui lòng thử lại sau.',
    GUEST_DOCUMENT_DOWNLOAD_UNAVAILABLE: 'PDF cuối tạm thời chưa tải được. Vui lòng thử lại sau.',
    GUEST_DOCUMENT_NOT_FOUND: 'Không tìm thấy PDF cuối hoặc bạn không có quyền gửi tài liệu này.',
    GUEST_DOCUMENT_STATE_CHANGED: 'Trạng thái gửi tài liệu vừa thay đổi. Hãy kiểm tra lại trước khi thử.',
    FINAL_DOCUMENT_NOT_READY: 'PDF ký cuối chưa sẵn sàng để gửi cho khách.',
    FINAL_DOCUMENT_HASH_MISMATCH: 'Nội dung PDF lưu trữ không khớp hash chuẩn. Máy chủ đã dừng tải file; hãy liên hệ chủ tài liệu.',
    FINAL_ARTIFACT_ANCHOR_NOT_FOUND: 'PDF cuối chưa được ghi nhận blockchain. Bạn vẫn có thể tải PDF; hãy xác minh lại sau khi chủ tài liệu ghi nhận.',
  };
  if (error instanceof ApiError && error.code && messages[error.code]) return messages[error.code];
  return blockchainError(error, false, 50);
}
