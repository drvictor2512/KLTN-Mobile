import { z } from 'zod';
import { ApiError } from '@/lib/api/api-error';
import type { CreatePartnerPayload, Partner, UpdatePartnerPayload } from './types';

export const partnerSchema = z.object({
  name: z.string().trim().min(2, 'Tên đối tác phải có ít nhất 2 ký tự.').max(255, 'Tên đối tác không được vượt quá 255 ký tự.'),
  email: z.string().trim().max(320, 'Email không được vượt quá 320 ký tự.').refine(
    value => value === '' || z.string().email().safeParse(value).success,
    'Email không đúng định dạng.',
  ),
  phone: z.string().trim().max(30, 'Số điện thoại không được vượt quá 30 ký tự.').refine(
    value => value === '' || /^\+?[0-9][0-9 .()-]{6,29}$/.test(value),
    'Số điện thoại không đúng định dạng.',
  ),
  address: z.string().trim().max(500, 'Địa chỉ không được vượt quá 500 ký tự.'),
});

export type PartnerFormValues = z.infer<typeof partnerSchema>;

export function toCreatePartnerPayload(values: PartnerFormValues): CreatePartnerPayload {
  const email = values.email.trim().toLowerCase();
  const phone = values.phone.trim();
  const address = values.address.trim();
  return {
    name: values.name.trim(),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(address ? { address } : {}),
  };
}

export function toUpdatePartnerPayload(values: PartnerFormValues, partner: Partner): UpdatePartnerPayload | null {
  const next = {
    name: values.name.trim(), email: values.email.trim().toLowerCase(),
    phone: values.phone.trim(), address: values.address.trim(),
  };
  const payload: UpdatePartnerPayload = {};
  if (next.name !== partner.name) payload.name = next.name;
  if (next.email !== (partner.email ?? '')) payload.email = next.email || null;
  if (next.phone !== (partner.phone ?? '')) payload.phone = next.phone || null;
  if (next.address !== (partner.address ?? '')) payload.address = next.address || null;
  return Object.keys(payload).length ? payload : null;
}

export function getPartnerErrorMessage(error: unknown, fallback = 'Không thể xử lý yêu cầu. Vui lòng thử lại.') {
  if (error instanceof ApiError) {
    const messages: Record<string, string> = {
      PARTNER_NOT_FOUND: 'Không tìm thấy đối tác hoặc bạn không có quyền truy cập.',
      PARTNER_EMAIL_ALREADY_EXISTS: 'Email này đã được dùng cho một đối tác khác trong tài khoản của bạn.',
      NO_PARTNER_CHANGES: 'Không có thông tin đối tác nào thay đổi.',
    };
    return (error.code && messages[error.code]) || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
}
