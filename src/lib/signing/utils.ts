import { lifecycleErrorMessage } from '@/lib/document-lifecycle/error';
﻿import { z } from 'zod';
import { ApiError } from '@/lib/api/api-error';
import type { DocumentPickerAsset } from 'expo-document-picker';
import type { SigningAssignment } from './types';
import { signingDeadlineReason } from '@/lib/document-lifecycle/utils';

export function canRenewSignerInvitation(signer: import('./types').Signer, document: { status: string; archivedAt?: string | null; expiryDate?: string | null }, parent?: { archivedAt?: string | null; expiryDate?: string | null }) {
  return !signer.userId && ['PENDING', 'OTP_VERIFIED', 'EXPIRED'].includes(signer.status) && signer.invitationDeliveryStatus !== 'NOT_SENT' &&
    ['PENDING_SIGNATURE', 'PARTIALLY_SIGNED'].includes(document.status) && !document.archivedAt && !parent?.archivedAt &&
    !signingDeadlineReason(parent?.expiryDate ?? document.expiryDate);
}

export const signerSchema = z.object({
  fullName: z.string().trim().min(2, 'Họ tên người ký phải có ít nhất 2 ký tự.').max(255, 'Họ tên không được vượt quá 255 ký tự.'),
  email: z.string().trim().min(1, 'Email là bắt buộc.').max(320, 'Email không được vượt quá 320 ký tự.').email('Email không đúng định dạng.'),
  signerRole: z.string().trim().max(100, 'Vai trò ký không được vượt quá 100 ký tự.'),
});
export function validateSignature(file: DocumentPickerAsset) {
  const size = file.file?.size ?? file.size;
  if (size === undefined || !Number.isFinite(size) || size <= 0) throw new Error('Ảnh chữ ký không được để trống hoặc không xác định được dung lượng.');
  if (size > 5 * 1024 * 1024) throw new Error('Ảnh chữ ký không được vượt quá 5 MiB.');
  if (!['image/png', 'image/jpeg'].includes(file.file?.type || file.mimeType || '') && !/\.(png|jpe?g)$/i.test(file.name)) {
    throw new Error('Chỉ chấp nhận ảnh chữ ký PNG hoặc JPEG.');
  }
}
export function canSignContract(signer: SigningAssignment) {
  return signer.canSign && signer.userId !== null && signer.status === 'PENDING' &&
    signer.appendixId === null && signer.document?.type === 'CONTRACT';
}
export function canSignAsRegistered(signer: SigningAssignment) {
  const document = signer.document;
  return signer.canSign && !!document && signer.userId !== null && signer.status === 'PENDING' &&
    document.contractId === signer.contractId && (signer.appendixId
      ? document.type === 'APPENDIX' && document.id === signer.appendixId
      : document.type === 'CONTRACT' && document.id === signer.contractId);
}
export function prioritizeAssignments(items: SigningAssignment[]) {
  return [...items.filter(canSignAsRegistered), ...items.filter(item => !canSignAsRegistered(item))];
}
export function signingError(error: unknown) {
  const lifecycle = lifecycleErrorMessage(error); if (lifecycle) return lifecycle;
  const messages: Record<string, string> = {
    CA_DEMO_NOT_INITIALIZED: 'Dịch vụ chữ ký số chưa nạp CA nội bộ. Vui lòng liên hệ quản trị hệ thống.',
    DOCUMENT_HASH_MISMATCH: 'File lưu trữ không còn khớp SHA-256 đã chốt. Đừng ký tài liệu này; hãy báo chủ hợp đồng kiểm tra.',
    SIGNATURE_FILE_TYPE_UNSUPPORTED: 'Ảnh chữ ký phải là PNG hoặc JPEG hợp lệ, không chỉ đổi đuôi file.',
    SIGNING_DOCUMENT_NOT_ACKNOWLEDGED: 'Bạn cần mở và đọc đúng tài liệu đã chốt trước khi ký.',
    SIGNING_DOCUMENT_UNAVAILABLE: 'Tài liệu được chốt để ký hiện không khả dụng. Vui lòng liên hệ chủ hợp đồng.',
    SIGNING_DOCUMENT_FILE_UNAVAILABLE: 'File của tài liệu được chốt hiện không khả dụng. Vui lòng liên hệ chủ hợp đồng.',
    SIGNING_DOCUMENT_HASH_UNAVAILABLE: 'Không xác định được SHA-256 tài liệu được chốt. Vui lòng liên hệ chủ hợp đồng.',
    TSA_UNAVAILABLE: 'Dịch vụ cấp dấu thời gian tạm thời không khả dụng. Chữ ký chưa được ghi nhận, vui lòng thử lại sau.',
    SIGNING_CERTIFICATE_EXPIRED: 'Chứng thư ký đã hết hạn. Vui lòng liên hệ quản trị hệ thống.',
    SIGNING_CREDENTIAL_NOT_FOUND: 'Chưa tìm thấy chứng thư ký. Vui lòng liên hệ quản trị hệ thống.',
    SIGNING_CREDENTIAL_NOT_AUTHORIZED: 'Chứng thư không được cấp cho người ký này.',
    SIGNING_AUTHORIZATION_INVALID: 'Phiên xác thực ký không hợp lệ. Vui lòng xác thực lại.',
    SIGNING_KEYSTORE_SECRET_MISSING: 'Dịch vụ chữ ký số chưa sẵn sàng. Vui lòng thử lại sau.',
    REMOTE_CA_NOT_IMPLEMENTED: 'Nhà cung cấp chữ ký số hiện chưa khả dụng.',
    SIGNING_HASH_INVALID: 'Hash tài liệu ký không hợp lệ. Vui lòng tải lại tài liệu.',
    SIGNING_ALGORITHM_UNSUPPORTED: 'Thuật toán chữ ký số chưa được hỗ trợ.',
    APPENDIX_NOT_FOUND: 'Không tìm thấy phụ lục hoặc bạn không có quyền truy cập.',
    APPENDIX_NOT_EDITABLE: 'Danh sách người ký chỉ có thể thay đổi khi phụ lục còn là bản nháp.',
    CONTRACT_APPENDICES_NOT_EDITABLE: 'Không thể thay đổi người ký phụ lục khi hợp đồng đang ký, đã huỷ hoặc đã lưu trữ.',
    APPENDIX_SIGNING_NOT_OPEN: 'Phụ lục hiện chưa mở để ký.',
    SIGNER_INVITATION_NOT_REQUIRED: 'Người ký có tài khoản không cần lời mời dành cho khách.',
    SIGNER_NOT_FOUND: 'Không tìm thấy người ký hoặc bạn không có quyền truy cập.',
    SIGNER_ALREADY_EXISTS: 'Email này đã là người ký của tài liệu.',
    SIGNER_NOT_AUTHORIZED: 'Bạn không được chỉ định cho lượt ký này.',
    SIGNER_ALREADY_SIGNED: 'Người ký này đã hoàn tất ký tài liệu.',
    SIGNER_AUTHORIZATION_REQUIRED: 'Lượt ký chưa ở trạng thái cho phép tài khoản này ký.',
    SIGNER_NOT_REMOVABLE: 'Chỉ người ký đang chờ mới có thể được xoá.',
    SIGNER_REQUIRED: 'Cần thêm ít nhất một người ký trước khi bắt đầu ký.',
    CONTRACT_VERSION_REQUIRED: 'Cần tạo ít nhất một phiên bản trước khi bắt đầu ký.',
    CONTRACT_VERSION_NOT_FOUND: 'Phiên bản đã chọn không tồn tại hoặc không thuộc hợp đồng này.',
    CONTRACT_SIGNING_VERSION_NOT_FROZEN: 'Hợp đồng chưa có phiên bản ký cố định.',
    CONTRACT_SIGNING_VERSION_INVALID: 'Phiên bản ký cố định không còn hợp lệ.',
    CONTRACT_NOT_EDITABLE: 'Danh sách người ký chỉ có thể thay đổi khi hợp đồng còn là bản nháp.',
    CONTRACT_SIGNING_NOT_OPEN: 'Hợp đồng hiện chưa mở để ký.',
    SIGNING_STATE_CHANGED: 'Trạng thái ký vừa thay đổi. Vui lòng tải lại và thử lại.',
  };
  if (error instanceof ApiError && error.code && messages[error.code]) return messages[error.code];
  return error instanceof Error ? error.message : 'Không thể xử lý yêu cầu ký. Vui lòng thử lại.';
}
export function signerLabel(signer: { status: string; assignmentState?: string }, draft = false) {
  if (signer.status === 'PENDING') return draft || signer.assignmentState === 'CONFIGURED' ? 'Đã cấu hình' : 'Đang chờ ký';
  return ({ SIGNED: 'Đã ký', OTP_VERIFIED: 'Đã xác thực', DECLINED: 'Từ chối', CANCELLED: 'Đã huỷ', EXPIRED: 'Hết hạn' } as Record<string, string>)[signer.status] ?? signer.status;
}

