import { ApiError } from '@/lib/api/api-error';
import { signingError } from './utils';
export function guestSigningError(error: unknown) {
  const messages: Record<string, string> = {
    OTP_DELIVERY_NOT_CONFIGURED: 'Hệ thống chưa cấu hình kênh gửi OTP. Vui lòng liên hệ người quản lý hợp đồng.',
    OTP_RESEND_TOO_SOON: 'Bạn vừa yêu cầu OTP. Vui lòng đợi trước khi gửi lại.',
    SIGNING_INVITATION_INVALID: 'Lời mời không hợp lệ, đã được sử dụng hoặc đã bị thay thế.',
    SIGNING_INVITATION_EXPIRED: 'Lời mời đã hết hạn. Hãy yêu cầu người quản lý gửi lời mời mới.',
    SIGNING_INVITATION_NOT_PENDING: 'Lượt ký không còn ở trạng thái chờ xác thực.',
    OTP_EXPIRED: 'OTP chưa được yêu cầu hoặc đã hết hạn. Vui lòng gửi lại OTP.',
    OTP_INVALID: 'OTP không chính xác.',
    OTP_ATTEMPTS_EXCEEDED: 'Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu OTP mới.',
    OTP_ALREADY_USED: 'OTP đã được sử dụng. Vui lòng bắt đầu lại.',
    GUEST_SIGNING_TOKEN_INVALID: 'Phiên ký không hợp lệ hoặc đã hết hạn. Vui lòng xác minh lại OTP.',
    GUEST_SIGNING_TOKEN_SCOPE_INVALID: 'Phiên ký không được cấp cho lượt ký đã chọn.',
  };
  return error instanceof ApiError && error.code && messages[error.code] ? messages[error.code] : signingError(error);
}
