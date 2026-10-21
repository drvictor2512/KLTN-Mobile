export const statusLabels = {
  DRAFT: 'Bản nháp', PENDING_SIGNATURE: 'Chờ ký', PARTIALLY_SIGNED: 'Đã ký một phần',
  SIGNED: 'Đã ký', ACTIVE: 'Có hiệu lực', EXPIRED: 'Hết hạn', CANCELLED: 'Đã huỷ', REJECTED: 'Bị từ chối', ARCHIVED: 'Lưu trữ',
} as const;
export type ContractStatus = keyof typeof statusLabels;
export interface Partner { id: string; name: string; email: string | null }
export interface Contract {
  archivedAt?: string | null; closedAt?: string | null; closureReason?: string | null;
  id: string; code: string; title: string; status: ContractStatus;
  partnerId: string | null; partner: Partner | null; createdBy: string;
  signingVersionId: string | null; effectiveDate: string | null; expiryDate: string | null;
  extractedData: unknown; finalizationStatus: 'NOT_STARTED' | 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
  finalizationAttempts: number; finalizationError: string | null;
  versionCount: number; appendixCount: number; createdAt: string; updatedAt: string;
}
export interface ContractVersion {
  id: string; contractId: string; versionNumber: number; fileUrl: string; fileHash: string;
  extractedData: unknown; changeNote: string | null; createdBy: string; createdAt: string;
}
export interface Page<T> { data: T[]; page: number; limit: number; total: number; totalPages: number }
export interface ContractListParams { archive?: import('@/lib/document-lifecycle/api').ArchiveScope; page: number; limit: number; search?: string; status?: ContractStatus; partnerId?: string }
export interface CreateContractPayload { code: string; title: string; partnerId?: string; effectiveDate?: string; expiryDate?: string }
export interface UpdateContractPayload { title?: string; partnerId?: string | null; effectiveDate?: string | null; expiryDate?: string | null }

