import { z } from 'zod';
import { ApiError } from '@/lib/api/api-error';

const messages: Record<string, string> = {
  AI_NOT_CONFIGURED:
    'Dịch vụ AI chưa được cấu hình. Vui lòng liên hệ quản trị viên.',
  CONTRACT_NOT_EDITABLE:
    'AI chỉ được chạy khi hợp đồng còn ở trạng thái bản nháp.',
  CONTRACT_VERSION_NOT_FOUND:
    'Không tìm thấy phiên bản hợp đồng hoặc bạn không có quyền truy cập.',
  AI_SOURCE_FILE_UNMANAGED:
    'Phiên bản này không có file do server quản lý. Hãy upload lại tài liệu để sử dụng AI.',
  AI_SOURCE_FILE_UNSUPPORTED:
    'File nguồn không phải PDF, PNG hoặc JPEG hợp lệ nên AI không thể xử lý.',
  AI_SOURCE_FILE_HASH_MISMATCH:
    'File lưu trữ không còn khớp SHA-256. Đã dừng trích xuất để bảo vệ tính toàn vẹn.',
  AI_EXTRACTION_TIMEOUT:
    'AI xử lý quá thời gian cho phép. Vui lòng thử lại sau.',
  AI_EXTRACTION_UNAVAILABLE:
    'Dịch vụ AI tạm thời không khả dụng. Vui lòng thử lại sau.',
  AI_PROVIDER_RESPONSE_INVALID:
    'Nhà cung cấp AI trả về dữ liệu không hợp lệ. Vui lòng thử lại.',
  AI_EXTRACTION_RESPONSE_INVALID:
    'Kết quả AI không khớp cấu trúc dữ liệu yêu cầu. Vui lòng thử lại.',
  AI_EXTRACTION_STATE_CHANGED:
    'Hợp đồng đã thay đổi trong khi AI đang xử lý. Hãy tải lại trang và thử lại.',
  STORED_RESOURCE_DOWNLOAD_FAILED:
    'Không thể tải file nguồn từ kho lưu trữ. Vui lòng thử lại sau.',
};

export function getAiExtractionErrorMessage(error: unknown): string {
  if (error instanceof z.ZodError) return messages.AI_EXTRACTION_RESPONSE_INVALID;
  if (error instanceof ApiError) {
    const mapped = error.code ? messages[error.code] : undefined;
    if (mapped) return mapped;
    if (error.status === 0) return error.message;
  }
  return 'Không thể trích xuất dữ liệu hợp đồng. Vui lòng thử lại.';
}
