import { ApiError } from '@/lib/api/api-error';

const messages: Record<string, string> = {
  CONTRACT_NOT_FOUND: 'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
  CONTRACT_NOT_EDITABLE: 'Chỉ hợp đồng ở trạng thái bản nháp mới có thể thay đổi.',
  CONTRACT_VERSION_ALREADY_EXISTS: 'Một phiên bản vừa được tạo đồng thời. Vui lòng thử lại.',
  CONTRACT_VERSION_NOT_FOUND: 'Không tìm thấy phiên bản hợp đồng hoặc bạn không có quyền truy cập.',
};

export function getContractErrorMessage(error: unknown, fallback = 'Không thể tạo phiên bản hợp đồng. Vui lòng thử lại.') {
  if (error instanceof ApiError) {
    return (error.code && messages[error.code]) || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

