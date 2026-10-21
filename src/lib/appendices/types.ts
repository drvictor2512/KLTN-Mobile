import type { DocumentPickerAsset } from 'expo-document-picker';
import type { Contract, Page } from '@/lib/contracts/types';

export const appendixStatusLabels = {
  DRAFT: 'Bản nháp', PENDING_SIGNATURE: 'Chờ ký', SIGNED: 'Đã ký', ACTIVE: 'Có hiệu lực',
  EXPIRED: 'Hết hạn', CANCELLED: 'Đã huỷ', REJECTED: 'Bị từ chối', ARCHIVED: 'Lưu trữ',
} as const;
export type AppendixStatus = keyof typeof appendixStatusLabels;
export interface Appendix {
  archivedAt?: string | null; closedAt?: string | null; closureReason?: string | null; expiryDate?: string | null; parentArchivedAt?: string | null;
  id: string; contractId: string; code: string; title: string; status: AppendixStatus;
  fileUrl: string; fileHash: string; effectiveDate: string | null;
  finalizationStatus: Contract['finalizationStatus']; finalizationAttempts: number; finalizationError: string | null;
  createdBy: string; createdAt: string; updatedAt: string;
}
export interface AppendixListParams { archive?: import('@/lib/document-lifecycle/api').ArchiveScope; page: number; limit: number; status?: AppendixStatus; search?: string }
export type AppendixPage = Page<Appendix>;
export interface CreateAppendixPayload { code: string; title: string; file: DocumentPickerAsset; effectiveDate?: string }
export interface UpdateAppendixPayload { code?: string; title?: string; file?: DocumentPickerAsset; effectiveDate?: string | null }
export interface AppendixFormValues { code: string; title: string; effectiveDate: string; file?: DocumentPickerAsset }
