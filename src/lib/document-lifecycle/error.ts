import { ApiError } from '@/lib/api/api-error';
const messages: Record<string, string> = {
  DOCUMENT_NOT_FOUND:
    'Không tìm thấy tài liệu hoặc bạn không có quyền thao tác.',
  DOCUMENT_ARCHIVED: 'Hồ sơ đang lưu trữ. Hãy khôi phục trước khi thay đổi.',
  DOCUMENT_EXPIRED: 'Đã qua ngày hết hạn của hợp đồng; không thể tiếp tục ký.',
  DOCUMENT_SIGNING_IN_PROGRESS:
    'Hãy hoàn tất hoặc hủy yêu cầu ký trước khi lưu trữ.',
  APPENDIX_SIGNING_IN_PROGRESS:
    'Còn phụ lục đang chờ ký. Hãy xử lý yêu cầu đó trước khi lưu trữ hợp đồng.',
  APPENDIX_PARENT_NOT_SIGNED:
    'Hợp đồng gốc phải được ký đủ và chưa hết hạn trước khi mời ký phụ lục.',
  SIGNING_STATE_CHANGED:
    'Yêu cầu ký vừa thay đổi hoặc đã kết thúc. Hãy tải lại để xem trạng thái mới nhất.',
  LEGACY_ARCHIVE_NOT_RESTORABLE:
    'Hồ sơ lưu trữ cũ không có trạng thái trước đó để khôi phục an toàn.',
};
export function getLifecycleError(error: unknown): string {
  if (error instanceof ApiError) {
    const mapped = error.code ? messages[error.code] : undefined;
    if (mapped) return mapped;
    if (error.status === 403)
      return 'Bạn không có quyền thực hiện thao tác này.';
    if (error.status === 401)
      return 'Phiên xác thực đã hết hạn. Hãy xác thực lại.';
    if (error.status === 0) return error.message;
  }
  return 'Không thể thực hiện thao tác. Hãy tải lại trạng thái tài liệu và thử lại.';
}

export function lifecycleErrorMessage(error: unknown): string | undefined {
  return error instanceof ApiError && error.code ? messages[error.code] : undefined;
}
