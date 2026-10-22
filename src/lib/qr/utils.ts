import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import { ApiError } from '@/lib/api/api-error';
import { blockchainError } from '@/lib/blockchain/utils';

export function verificationRoute(code: string) { return '/verify/' + encodeURIComponent(code.trim()); }
export function publicVerificationUrl(code: string) {
  const route = verificationRoute(code);
  if (Platform.OS === 'web' && typeof window !== 'undefined') return new URL(route, window.location.origin).toString();
  const webBase = process.env.EXPO_PUBLIC_WEB_BASE_URL?.trim();
  if (webBase) {
    const url = new URL(webBase);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Địa chỉ Web công khai không hợp lệ.');
    return new URL(route, url.origin).toString();
  }
  return Linking.createURL(route);
}
export function readVerificationCode(input: string) {
  const value = input.trim();
  if (!value) throw new Error('Vui lòng nhập mã hoặc liên kết xác minh.');
  let code = value;
  if (value.includes('://') || value.startsWith('/')) {
    try {
      const url = value.startsWith('/') ? new URL(value, 'https://contracthub.invalid') : new URL(value);
      const prefix = !['http:', 'https:'].includes(url.protocol) && url.hostname === 'verify' ? '/verify' : '';
      const match = /\/(?:verify|public\/verification)\/([^/]+)\/?$/.exec(prefix + url.pathname);
      if (!match) throw new Error();
      code = decodeURIComponent(match[1]);
    } catch { throw new Error('Liên kết xác minh không hợp lệ.'); }
  }
  if (!/^[A-Za-z0-9_-]{43}$/.test(code)) throw new Error('Mã xác minh không hợp lệ.');
  return code;
}

export function qrError(error: unknown, finalArtifact = false) {
  const messages: Record<string, { title: string; message: string; retryable: boolean }> = {
    PUBLICATION_REVOKED: { title: 'QR đã được thu hồi', message: 'Hãy tải lại trạng thái và chọn phát hành mã QR mới nếu muốn công khai lại.', retryable: false },
    PUBLICATION_STATE_CHANGED: { title: 'Trạng thái QR đã thay đổi', message: 'Hãy kiểm tra trạng thái mới nhất và xác nhận lại thao tác; nếu chưa tải được trạng thái, hãy chọn tải lại. Mã không được tự động thay thế.', retryable: false },
    PUBLICATION_TARGET_NOT_FOUND: { title: 'Chưa thể phát hành mã xác minh', message: 'Tài liệu phải thuộc tài khoản hiện tại, đúng phiên bản ký và có anchor đã xác nhận.', retryable: false },
    PUBLIC_VERIFICATION_NOT_FOUND: { title: 'Liên kết xác minh không còn hiệu lực', message: 'Mã xác minh không tồn tại, đã bị thu hồi, thay thế hoặc đường dẫn không hợp lệ. Hãy yêu cầu chủ tài liệu cung cấp QR mới.', retryable: false },
    PUBLIC_VERIFICATION_ANCHOR_NOT_FOUND: { title: 'Không còn bản ghi anchor đã xác nhận', message: 'Tài liệu công khai không có anchor đã xác nhận để đối chiếu. Hãy liên hệ chủ tài liệu.', retryable: false },
    BLOCKCHAIN_VERIFICATION_UNAVAILABLE: { title: 'Dịch vụ xác minh tạm thời không khả dụng', message: 'Chưa thể đọc blockchain lúc này. Điều này không có nghĩa tài liệu không hợp lệ; hãy thử lại sau.', retryable: true },
  };
  if (error instanceof ApiError && error.code && messages[error.code]) return messages[error.code];
  return { title: 'Không thể xác minh tài liệu', message: blockchainError(error, false, finalArtifact ? 50 : 20), retryable: !(error instanceof ApiError) || error.status === 0 || error.status >= 500 };
}
