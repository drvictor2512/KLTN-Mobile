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
  if (value.includes('://') || value.startsWith('/verify/')) {
    try {
      const url = value.startsWith('/verify/') ? undefined : new URL(value);
      // Custom schemes can use verify as the host: app://verify/code.
      const pathname = url ? `${!['http:', 'https:'].includes(url.protocol) && url.hostname === 'verify' ? '/verify' : ''}${url.pathname}` : value;
      const match = /\/verify\/([^/]+)\/?$/.exec(pathname);
      if (!match) throw new Error();
      return decodeURIComponent(match[1]);
    } catch { throw new Error('Liên kết xác minh không hợp lệ.'); }
  }
  return value;
}
export function qrError(error: unknown, finalArtifact = false) {
  const messages: Record<string, { title: string; message: string; retryable: boolean }> = {
    PUBLICATION_TARGET_NOT_FOUND: { title: 'Chưa thể phát hành mã xác minh', message: 'Tài liệu phải thuộc tài khoản hiện tại, đúng phiên bản ký và có anchor đã xác nhận.', retryable: false },
    PUBLIC_VERIFICATION_NOT_FOUND: { title: 'Liên kết xác minh không còn hiệu lực', message: 'Mã xác minh không tồn tại, đã bị thay thế hoặc đường dẫn không hợp lệ. Hãy yêu cầu chủ tài liệu cung cấp QR mới.', retryable: false },
    PUBLIC_VERIFICATION_ANCHOR_NOT_FOUND: { title: 'Không còn bản ghi anchor đã xác nhận', message: 'Tài liệu công khai không có anchor đã xác nhận để đối chiếu. Hãy liên hệ chủ tài liệu.', retryable: false },
    BLOCKCHAIN_VERIFICATION_UNAVAILABLE: { title: 'Dịch vụ xác minh tạm thời không khả dụng', message: 'Chưa thể đọc blockchain lúc này. Điều này không có nghĩa tài liệu không hợp lệ; hãy thử lại sau.', retryable: true },
  };
  if (error instanceof ApiError && error.code && messages[error.code]) return messages[error.code];
  return { title: 'Không thể xác minh tài liệu', message: blockchainError(error, false, finalArtifact ? 50 : 20), retryable: !(error instanceof ApiError) || error.status === 0 || error.status >= 500 };
}
