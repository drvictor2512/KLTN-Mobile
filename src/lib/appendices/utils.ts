import { lifecycleErrorMessage } from '@/lib/document-lifecycle/error';
import { z } from 'zod';
import { ApiError } from '@/lib/api/api-error';
import type { ContractStatus } from '@/lib/contracts/types';
import type { Appendix, AppendixFormValues, CreateAppendixPayload, UpdateAppendixPayload } from './types';

function validDate(value: string) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
export const appendixMetadataSchema = z.object({
  code: z.string().trim().min(1, 'Mã phụ lục là bắt buộc.').max(100, 'Mã phụ lục không được vượt quá 100 ký tự.'),
  title: z.string().trim().min(2, 'Tên phụ lục phải có ít nhất 2 ký tự.').max(500, 'Tên phụ lục không được vượt quá 500 ký tự.'),
  effectiveDate: z.string().trim().refine(validDate, 'Ngày hiệu lực phải là ngày hợp lệ theo định dạng YYYY-MM-DD.'),
});
export function toCreateAppendixPayload(values: AppendixFormValues): CreateAppendixPayload {
  const parsed = appendixMetadataSchema.parse(values);
  if (!values.file) throw new Error('Vui lòng chọn tệp phụ lục.');
  return { code: parsed.code.toUpperCase(), title: parsed.title, file: values.file,
    ...(parsed.effectiveDate ? { effectiveDate: parsed.effectiveDate } : {}) };
}
export function toUpdateAppendixPayload(values: AppendixFormValues, appendix: Appendix): UpdateAppendixPayload | null {
  const parsed = appendixMetadataSchema.parse(values);
  const payload: UpdateAppendixPayload = {};
  const code = parsed.code.toUpperCase();
  if (code !== appendix.code) payload.code = code;
  if (parsed.title !== appendix.title) payload.title = parsed.title;
  if (parsed.effectiveDate !== (appendix.effectiveDate?.slice(0, 10) ?? '')) payload.effectiveDate = parsed.effectiveDate || null;
  if (values.file) payload.file = values.file;
  return Object.keys(payload).length ? payload : null;
}
export function appendixChangesDisabledReason(status: ContractStatus, archivedAt?: string | null): string | undefined {
  if (archivedAt) return 'Hồ sơ đang lưu trữ. Hãy khôi phục trước khi thay đổi phụ lục.';
  if (status === 'REJECTED') return 'Hợp đồng đã bị từ chối ký không thể thay đổi phụ lục.';
  if (['DRAFT', 'SIGNED', 'ACTIVE', 'EXPIRED'].includes(status)) return undefined;
  if (status === 'PENDING_SIGNATURE' || status === 'PARTIALLY_SIGNED') return 'Không thể tạo hoặc thay đổi phụ lục trong khi hợp đồng gốc đang ký.';
  if (status === 'CANCELLED') return 'Hợp đồng đã huỷ không thể nhận thêm hoặc thay đổi phụ lục.';
  return 'Hợp đồng đã lưu trữ không thể nhận thêm hoặc thay đổi phụ lục.';
}
export function canChangeAppendix(contractStatus: ContractStatus, appendixStatus: Appendix['status'], contractArchivedAt?: string | null, appendixArchivedAt?: string | null) {
  return !appendixArchivedAt && !appendixChangesDisabledReason(contractStatus, contractArchivedAt) && appendixStatus === 'DRAFT';
}
export function appendixError(error: unknown) {
  const lifecycle = lifecycleErrorMessage(error); if (lifecycle) return lifecycle;
  const messages: Record<string, string> = {
    APPENDIX_NOT_FOUND: 'Không tìm thấy phụ lục hoặc bạn không có quyền truy cập.',
    APPENDIX_CODE_ALREADY_EXISTS: 'Mã phụ lục đã được sử dụng trong hợp đồng.',
    APPENDIX_NOT_EDITABLE: 'Phụ lục đã bắt đầu ký hoặc đã hoàn tất nên không thể thay đổi.',
    CONTRACT_APPENDICES_NOT_EDITABLE: 'Không thể thay đổi phụ lục khi hợp đồng đang ký, đã huỷ hoặc đã lưu trữ.',
    NO_APPENDIX_CHANGES: 'Không có thông tin phụ lục nào thay đổi.',
    CONTRACT_NOT_FOUND: 'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
    CONTRACT_NOT_EDITABLE: 'Hợp đồng hiện không cho phép thay đổi phụ lục.',
  };
  if (error instanceof ApiError && error.code && messages[error.code]) return messages[error.code];
  if (error instanceof z.ZodError) return error.issues.map(issue => issue.message).join(' ');
  return error instanceof Error ? error.message : 'Không thể xử lý phụ lục. Vui lòng thử lại.';
}
export function appendixDate(value: string | null) {
  return value ? value.slice(0, 10).split('-').reverse().join('/') : 'Chưa thiết lập';
}
