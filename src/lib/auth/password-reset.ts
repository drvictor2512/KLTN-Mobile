import { z } from 'zod';
import { unauthenticatedApiClient } from '@/lib/api/api-client';

export const recoveryEmailSchema = z.string().trim().toLowerCase().min(1, 'Vui lòng nhập email.').max(320).email('Email không đúng định dạng.');
export const resetPasswordSchema = z.object({
  newPassword: z.string().min(12, 'Mật khẩu phải có ít nhất 12 ký tự.').max(128, 'Mật khẩu không được vượt quá 128 ký tự.'),
  confirmPassword: z.string().min(1, 'Vui lòng xác nhận mật khẩu.'),
}).refine(value => value.newPassword === value.confirmPassword, { path: ['confirmPassword'], message: 'Mật khẩu xác nhận không khớp.' });
export function readPasswordResetToken(value: string): string | null {
  const raw = value.trim();
  const token = raw.includes('#') ? new URLSearchParams(raw.slice(raw.indexOf('#') + 1)).get('token') : raw;
  return token && /^[A-Za-z0-9_-]{43}$/.test(token) ? token : null;
}
export async function requestPasswordReset(email: string, signal?: AbortSignal) {
  const { data } = await unauthenticatedApiClient.post<{ message: string; resendAvailableAt: string }>('/auth/forgot-password', { email: recoveryEmailSchema.parse(email) }, { signal });
  if (!Number.isFinite(Date.parse(data.resendAvailableAt))) throw new Error('Phản hồi khôi phục không hợp lệ. Vui lòng thử lại.');
  return data;
}
export async function resetPassword(token: string, newPassword: string, signal?: AbortSignal) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) throw new Error('Liên kết khôi phục không hợp lệ.');
  const values = resetPasswordSchema.parse({ newPassword, confirmPassword: newPassword });
  await unauthenticatedApiClient.post('/auth/reset-password', { token, newPassword: values.newPassword }, { signal });
}
