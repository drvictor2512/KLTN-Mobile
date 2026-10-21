import { ApiError } from '@/lib/api/api-error';

const errorMessages: Record<string, string> = {
  PASSWORD_RESET_INVALID: 'Liên kết không hợp lệ, đã hết hạn hoặc đã dùng. Hãy yêu cầu liên kết mới.',
  PASSWORD_RESET_RATE_LIMITED: 'Bạn đã gửi quá nhiều yêu cầu khôi phục. Vui lòng thử lại sau.',
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không chính xác.',
  CURRENT_PASSWORD_INVALID: 'Mật khẩu hiện tại không chính xác.',
  PASSWORD_UNCHANGED: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
  EMAIL_ALREADY_EXISTS: 'Email này đã được sử dụng cho một tài khoản khác.',
  EMAIL_NOT_VERIFIED:
    'Email chưa được xác minh. Vui lòng nhập OTP hoặc yêu cầu gửi lại mã.',
  REFRESH_TOKEN_INVALID: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  ACCESS_TOKEN_INVALID: 'Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.',
  AUTHENTICATION_REQUIRED: 'Vui lòng đăng nhập để tiếp tục.',
  SESSION_INVALID:
    'Phiên đăng nhập không còn hiệu lực. Vui lòng đăng nhập lại.',
  REGISTRATION_OTP_INVALID: 'Mã OTP không chính xác.',
  REGISTRATION_OTP_EXPIRED:
    'Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.',
  REGISTRATION_OTP_ATTEMPTS_EXCEEDED:
    'Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu gửi lại mã mới.',
  REGISTRATION_OTP_RESEND_TOO_SOON:
    'Bạn vừa yêu cầu OTP. Vui lòng đợi trước khi gửi lại.',
  OTP_EXPIRED: 'Mã OTP đã hết hạn. Vui lòng yêu cầu gửi lại mã mới.',
  OTP_INVALID: 'Mã OTP không chính xác.',
  OTP_ATTEMPTS_EXCEEDED:
    'Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu gửi lại mã mới.',
  OTP_ALREADY_USED: 'Mã OTP này đã được sử dụng.',
  OTP_DELIVERY_NOT_CONFIGURED:
    'Hệ thống chưa cấu hình kênh gửi OTP. Vui lòng liên hệ quản trị viên.',
};

export function getAuthErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof ApiError)) {
    return fallback;
  }

  const mappedMessage = error.code ? errorMessages[error.code] : undefined;

  if (mappedMessage) {
    return mappedMessage;
  }

  return error.status === 0 ? error.message : fallback;
}
