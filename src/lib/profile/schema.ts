import { z } from 'zod';
import type { CurrentUser } from '@/lib/auth/types';
import type { UpdateProfilePayload } from './api';

const phonePattern = /^\+?[0-9][0-9 .()-]{6,29}$/;

export const profileSchema = z.object({
  fullName: z.string().trim()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự.')
    .max(255, 'Họ tên không được vượt quá 255 ký tự.'),
  phone: z.string().trim()
    .max(30, 'Số điện thoại không được vượt quá 30 ký tự.')
    .refine(value => value === '' || phonePattern.test(value), 'Số điện thoại không đúng định dạng.'),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
export type ProfileFieldErrors = Partial<Record<keyof ProfileFormValues, string>>;

export function prepareProfileUpdate(user: Pick<CurrentUser, 'fullName' | 'phone'>, input: ProfileFormValues):
  | { success: true; values: ProfileFormValues; payload: UpdateProfilePayload }
  | { success: false; errors: ProfileFieldErrors } {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    const errors: ProfileFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if ((field === 'fullName' || field === 'phone') && !errors[field]) errors[field] = issue.message;
    }
    return { success: false, errors };
  }
  const { fullName, phone } = parsed.data;
  if (user.phone && !phone) {
    return { success: false, errors: { phone: 'Số điện thoại đã lưu hiện chưa thể xoá. Hãy nhập một số hợp lệ.' } };
  }
  const payload: UpdateProfilePayload = {};
  if (fullName !== user.fullName) payload.fullName = fullName;
  if (phone && phone !== user.phone) payload.phone = phone;
  return { success: true, values: parsed.data, payload };
}
