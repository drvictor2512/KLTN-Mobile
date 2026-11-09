import { ApiError } from '@/lib/api/api-error';

const rateLimitedMessage =
  'Bạn đã hỏi AI quá nhiều trong thời gian ngắn. Vui lòng thử lại sau ít phút.';

const messages: Record<string, string> = {
  AI_NOT_CONFIGURED:
    'Tính năng AI hiện chưa sẵn sàng. Vui lòng thử lại sau.',
  AI_CHAT_RATE_LIMITED: rateLimitedMessage,
  AI_CHAT_TIMEOUT: 'AI trả lời quá thời gian cho phép. Vui lòng thử lại.',
  AI_CHAT_UNAVAILABLE:
    'Dịch vụ AI tạm thời không khả dụng. Vui lòng thử lại sau.',
  AI_PROVIDER_RESPONSE_INVALID:
    'Nhà cung cấp AI trả về dữ liệu không hợp lệ. Vui lòng thử lại.',
  AI_CHAT_DOCUMENT_NOT_FOUND:
    'Không tìm thấy tài liệu hoặc bạn không có quyền hỏi AI về tài liệu này.',
  AI_CHAT_CONVERSATION_FULL:
    'Cuộc trò chuyện đã đạt giới hạn tin nhắn. Hãy xóa lịch sử để tiếp tục.',
  DOCUMENT_ARCHIVED:
    'Tài liệu đã được lưu trữ nên không thể hỏi thêm. Bạn vẫn xem được lịch sử.',
  AI_SOURCE_FILE_UNMANAGED:
    'Tài liệu này không có file do server quản lý nên AI không thể đọc.',
  AI_SOURCE_FILE_UNSUPPORTED:
    'File nguồn không phải PDF, PNG hoặc JPEG hợp lệ nên AI không thể xử lý.',
  AI_SOURCE_FILE_HASH_MISMATCH:
    'File lưu trữ không còn khớp SHA-256. Đã dừng để bảo vệ tính toàn vẹn.',
  STORED_RESOURCE_DOWNLOAD_FAILED:
    'Không thể tải file nguồn từ kho lưu trữ. Vui lòng thử lại sau.',
};

export function getAiChatErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const mapped = error.code ? messages[error.code] : undefined;
    if (mapped) return mapped;
    if (error.status === 429) return rateLimitedMessage;
    if (error.status === 0) return error.message;
  }
  return 'Không thể hoàn tất yêu cầu hỏi đáp AI. Vui lòng thử lại.';
}
