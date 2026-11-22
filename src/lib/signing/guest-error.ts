import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  DOCUMENT_ARCHIVED:
    'Hồ sơ đang lưu trữ. Chủ sở hữu cần khôi phục trước khi thay đổi.',
  DOCUMENT_EXPIRED:
    'Đã qua ngày hết hạn của hợp đồng; không thể mở hoặc tiếp tục yêu cầu ký.',
  DOCUMENT_HASH_MISMATCH:
    'File lưu trữ không còn khớp mã SHA-256 đã chốt. Đừng ký tài liệu này; hãy báo cho chủ hợp đồng để kiểm tra.',
  DOCUMENT_FILE_TYPE_UNSUPPORTED:
    'Định dạng của tài liệu được chốt không được hỗ trợ. Vui lòng liên hệ chủ hợp đồng.',
  OTP_DELIVERY_NOT_CONFIGURED:
    'Hệ thống chưa cấu hình kênh gửi OTP. Vui lòng liên hệ người quản lý hợp đồng.',
  OTP_RESEND_TOO_SOON: 'Bạn vừa yêu cầu OTP. Vui lòng đợi trước khi gửi lại.',
  SIGNATURE_FILE_TYPE_UNSUPPORTED:
    'Ảnh chữ ký phải là file PNG hoặc JPEG hợp lệ (không chỉ đổi đuôi tên file).',
  SIGNING_INVITATION_INVALID:
    'Lời mời không hợp lệ, đã được sử dụng hoặc đã bị thay thế. Nếu bạn đã có tài khoản ContractHub, hãy đăng nhập để xem tài liệu được giao.',
  SIGNING_INVITATION_EXPIRED:
    'Lời mời ký đã hết hạn. Vui lòng yêu cầu người quản lý gửi lời mời mới.',
  SIGNING_INVITATION_NOT_PENDING:
    'Lượt ký này không còn ở trạng thái chờ xác thực.',
  SIGNING_DOCUMENT_NOT_ACKNOWLEDGED:
    'Bạn cần mở và xem đúng tài liệu được chốt trước khi ký. Hãy chờ tài liệu tải xong rồi thử lại.',
  SIGNING_DOCUMENT_UNAVAILABLE:
    'Tài liệu được chốt để ký hiện không khả dụng. Vui lòng liên hệ chủ hợp đồng.',
  SIGNING_DOCUMENT_FILE_UNAVAILABLE:
    'File của tài liệu được chốt hiện không khả dụng. Vui lòng liên hệ chủ hợp đồng.',
  SIGNING_DOCUMENT_HASH_UNAVAILABLE:
    'Không xác định được mã SHA-256 của tài liệu được chốt. Vui lòng liên hệ chủ hợp đồng.',
  STORED_RESOURCE_DOWNLOAD_FAILED:
    'Không thể tải tài liệu từ kho lưu trữ. Vui lòng thử lại sau.',
  OTP_EXPIRED: 'OTP chưa được yêu cầu hoặc đã hết hạn. Vui lòng gửi lại OTP.',
  OTP_INVALID: 'OTP không chính xác.',
  OTP_ATTEMPTS_EXCEEDED:
    'Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu OTP mới.',
  OTP_ALREADY_USED: 'OTP này đã được sử dụng. Vui lòng bắt đầu lại.',
  GUEST_SIGNING_TOKEN_INVALID:
    'Phiên ký dành cho khách không hợp lệ hoặc đã hết hạn. Hãy xác minh lại OTP.',
  GUEST_SIGNING_TOKEN_SCOPE_INVALID:
    'Phiên ký này không được cấp cho lượt ký đã chọn.',
  SIGNER_NOT_FOUND: 'Không tìm thấy lượt ký.',
  SIGNER_NOT_AUTHORIZED:
    'Email này đã được liên kết với một tài khoản ContractHub. Hãy đăng nhập để xem và ký tài liệu.',
  SIGNER_ALREADY_SIGNED: 'Lượt ký này đã được hoàn tất.',
  SIGNER_AUTHORIZATION_REQUIRED:
    'Lượt ký chưa hoàn tất bước xác thực bắt buộc.',
  CONTRACT_SIGNING_NOT_OPEN:
    'Yêu cầu ký hợp đồng hiện không còn mở: có thể chưa bắt đầu, đã hoàn tất, bị hủy hoặc đã hết hạn. Nếu bạn vừa gửi chữ ký, chữ ký có thể đã được ghi nhận; hãy kiểm tra email hoặc hỏi chủ hợp đồng.',
  APPENDIX_SIGNING_NOT_OPEN:
    'Yêu cầu ký phụ lục hiện không còn mở: có thể chưa bắt đầu, đã hoàn tất, bị hủy hoặc đã hết hạn. Nếu bạn vừa gửi chữ ký, chữ ký có thể đã được ghi nhận; hãy kiểm tra email hoặc hỏi chủ hợp đồng.',
  SIGNING_STATE_CHANGED:
    'Trạng thái ký vừa thay đổi đồng thời. Vui lòng kiểm tra lại.',
};

/** Backend codes meaning the signing request can no longer be continued by this guest. */
const closedCodes = new Set([
  'SIGNER_ALREADY_SIGNED',
  'DOCUMENT_EXPIRED',
  'CONTRACT_SIGNING_NOT_OPEN',
  'APPENDIX_SIGNING_NOT_OPEN',
]);

/** Codes meaning the short-lived guest session itself is no longer usable. */
const sessionCodes = new Set([
  'GUEST_SIGNING_TOKEN_INVALID',
  'GUEST_SIGNING_TOKEN_SCOPE_INVALID',
]);

export const guestSigningUnknownOutcomeMessage =
  'Chưa nhận được phản hồi từ máy chủ. Chữ ký của bạn có thể đã được ghi nhận. Hãy kiểm tra email hoặc xác minh lại OTP trước khi gửi lại.';

export const guestSigningErrorCodes = Object.keys(errorMessages);

export function isGuestSigningClosedError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.code !== undefined &&
    closedCodes.has(error.code)
  );
}

export function isGuestSigningSessionError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.code !== undefined &&
    sessionCodes.has(error.code)
  );
}

/** A request that never produced an HTTP response may still have been committed. */
export function isGuestSigningOutcomeUnknown(error: unknown): boolean {
  return error instanceof ApiError && error.status === 0;
}

export function getGuestSigningErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!(error instanceof ApiError)) return fallback;
  const mappedMessage = error.code ? errorMessages[error.code] : undefined;
  if (mappedMessage) return mappedMessage;
  if (error.status === 0) return error.message;
  if (error.status === 413) {
    return 'Ảnh chữ ký quá lớn. Hãy chọn ảnh PNG hoặc JPEG tối đa 5 MiB.';
  }
  if (error.status === 415 || error.status === 422) {
    return 'Ảnh chữ ký không hợp lệ. Hãy chọn ảnh PNG hoặc JPEG tối đa 5 MiB.';
  }
  if (error.status === 429) {
    return 'Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.';
  }
  return fallback;
}

import { signingError } from './utils';
export function guestSigningError(error: unknown) {
  return getGuestSigningErrorMessage(error, signingError(error));
}
