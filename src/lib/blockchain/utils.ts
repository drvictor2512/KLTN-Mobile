import { ApiError } from '@/lib/api/api-error';
import type { ContractStatus } from '@/lib/contracts/types';
import type { BlockchainVerificationStatus, DocumentAnchor, DocumentVerification } from './types';
import type { PublicVerification } from '@/lib/qr/types';
import type { FinalArtifactVerification } from '@/lib/final-artifacts/types';

export type Verification = DocumentVerification | PublicVerification | FinalArtifactVerification;
export function blockchainStatusLabel(status: BlockchainVerificationStatus) {
  const labels: Record<BlockchainVerificationStatus, string> = {
    VERIFIED: 'Bằng chứng blockchain đã được xác nhận.',
    TRANSACTION_NOT_FOUND: 'Không tìm thấy giao dịch trên blockchain hiện tại. File vẫn có thể khớp tài liệu đã lưu.',
    NETWORK_MISMATCH: 'Bản ghi thuộc mạng blockchain khác với mạng hiện tại.',
    DEPLOYMENT_MISMATCH: 'Bản ghi thuộc deployment blockchain khác với cấu hình hiện tại.',
    TRANSACTION_REVERTED: 'Giao dịch blockchain đã bị hoàn tác.',
    PENDING_CONFIRMATIONS: 'Giao dịch chưa đủ số lần xác nhận. Hãy kiểm tra lại sau.',
    EVIDENCE_MISMATCH: 'Bằng chứng giao dịch không khớp bản ghi blockchain đã lưu.',
  };
  return labels[status] ?? 'Chưa xác định được trạng thái blockchain.';
}

export function pendingAnchor(anchor?: DocumentAnchor | null) { return anchor?.isCurrentDeployment !== false && (anchor?.status === 'PENDING' || anchor?.status === 'SUBMITTED'); }
export function contractAnchorDisabledReason(status: ContractStatus) {
  if (['SIGNED', 'ACTIVE', 'EXPIRED', 'ARCHIVED'].includes(status)) return undefined;
  if (status === 'CANCELLED') return 'Hợp đồng đã huỷ không thể được ghi nhận mới trên blockchain.';
  if (status === 'DRAFT') return 'Cần bắt đầu quy trình ký và cố định một phiên bản trước.';
  return 'Hợp đồng cần được tất cả người ký hoàn tất trước.';
}
export function blockchainError(error: unknown, submitting = false, maxMiB = 20) {
  const messages: Record<string, string> = {
    FINAL_ARTIFACT_NOT_FOUND: 'Không tìm thấy PDF ký cuối hoặc bạn không có quyền truy cập.',
    FINAL_ARTIFACT_ANCHOR_NOT_FOUND: 'PDF ký cuối chưa có anchor đã xác nhận. Hãy ghi nhận blockchain từ tài liệu nguồn.',
    FINAL_ARTIFACT_NOT_READY: 'PDF ký cuối chưa sẵn sàng. Hãy kiểm tra lại trước khi ghi nhận blockchain.',
    FINAL_ARTIFACT_SOURCE_MISMATCH: 'Hash tài liệu nguồn không khớp PDF ký cuối. Hãy tải lại dữ liệu tài liệu.',
    ANCHOR_RECOVERY_NOT_ALLOWED: 'Chỉ có thể kiểm tra khôi phục bản ghi đã xác nhận thuộc deployment hiện tại.',
    ANCHOR_EVIDENCE_STILL_PRESENT: 'Giao dịch vẫn tồn tại trên blockchain. Không thể mở lại để ghi nhận.',
    ANCHOR_RECOVERY_STATE_CHANGED: 'Trạng thái blockchain vừa thay đổi. Hãy kiểm tra lại.',
    BLOCKCHAIN_BROADCAST_FAILED: 'Không thể phát giao dịch lên blockchain. Hãy kiểm tra trạng thái trước khi thử lại.',
    ANCHOR_SUBMISSION_PERSIST_FAILED: 'Giao dịch đã được phát nhưng chưa lưu được trạng thái. Hãy kiểm tra trạng thái trước khi gửi lại.',
    APPENDIX_NOT_FOUND: 'Không tìm thấy phụ lục hoặc bạn không có quyền truy cập.',
    APPENDIX_NOT_READY_FOR_ANCHOR: 'Phụ lục phải được ký hoàn tất trước khi ghi nhận blockchain.',
    APPENDIX_ALREADY_ANCHORED: 'Phụ lục đã được ghi nhận trên blockchain. Hãy dùng chức năng xác minh.',
    APPENDIX_ANCHOR_IN_PROGRESS: 'Phụ lục đang được ghi nhận. Hãy kiểm tra lại trạng thái.',
    APPENDIX_ANCHOR_STATE_CHANGED: 'Trạng thái phụ lục vừa thay đổi. Hãy tải lại trước khi tiếp tục.',
    APPENDIX_ANCHOR_NOT_FOUND: 'Phụ lục chưa có anchor đã xác nhận.',

    CONTRACT_NOT_FOUND: 'Không tìm thấy hợp đồng hoặc bạn không có quyền truy cập.',
    FROZEN_CONTRACT_VERSION_NOT_FOUND: 'Không tìm thấy phiên bản ký đã cố định hoặc bạn không có quyền truy cập.',
    CONTRACT_NOT_READY_FOR_ANCHOR: 'Hợp đồng phải được ký hoàn tất trước khi ghi nhận blockchain.',
    CONTRACT_SIGNING_VERSION_NOT_FROZEN: 'Hợp đồng chưa có phiên bản ký được cố định.',
    CONTRACT_SIGNING_VERSION_INVALID: 'Phiên bản ký được cố định không hợp lệ với hợp đồng.',
    CONTRACT_VERSION_ALREADY_ANCHORED: 'Phiên bản này đã được ghi nhận trên blockchain. Hãy dùng chức năng xác minh.',
    CONTRACT_VERSION_ANCHOR_IN_PROGRESS: 'Phiên bản ký đang được ghi nhận. Hãy kiểm tra lại trạng thái.',
    CONTRACT_ANCHOR_STATE_CHANGED: 'Trạng thái hợp đồng vừa thay đổi. Hãy tải lại trước khi tiếp tục.',
    ANCHOR_SUBMISSION_PREPARATION_FAILED: 'Chưa thể chuẩn bị giao dịch blockchain. Vui lòng thử lại sau.',
    BLOCKCHAIN_ANCHOR_FAILED: 'Không thể gửi giao dịch blockchain. Vui lòng thử lại sau.',
    ANCHOR_CONFIRMATION_PERSIST_FAILED: 'Giao dịch có thể đã thành công nhưng trạng thái xác nhận chưa được lưu. Không gửi lại; hãy xác minh.',
    CONTRACT_VERSION_ANCHOR_NOT_FOUND: 'Phiên bản ký chưa có anchor đã xác nhận.',
    ANCHOR_RECORD_INCOMPLETE: 'Bản ghi anchor chưa đầy đủ và chưa thể xác minh.',
    BLOCKCHAIN_VERIFICATION_UNAVAILABLE: 'Dịch vụ xác minh blockchain tạm thời không khả dụng. Kết quả này không có nghĩa tài liệu không hợp lệ.',
    DOCUMENT_FILE_TYPE_UNSUPPORTED: 'Nội dung file không phải PDF, PNG hoặc JPEG hợp lệ.',
  };
  if (error instanceof ApiError) {
    if (submitting && error.status === 0) return 'Kết nối bị gián đoạn hoặc hết thời gian chờ. Yêu cầu có thể vẫn đang được xử lý; hãy kiểm tra trạng thái và xác minh trước khi gửi lại.';
    if (error.code && messages[error.code]) return messages[error.code];
    if (error.status === 413) return `File vượt quá giới hạn ${maxMiB} MiB.`;
    if (error.status === 415) return maxMiB === 50 ? 'Chỉ chấp nhận PDF hợp lệ cho tài liệu ký cuối.' : messages.DOCUMENT_FILE_TYPE_UNSUPPORTED;
  }
  return error instanceof Error ? error.message : 'Không thể hoàn tất thao tác blockchain. Vui lòng thử lại.';
}
export function uncertainAnchorError(error: unknown) {
  return error instanceof ApiError && (error.status === 0 || error.code === 'ANCHOR_CONFIRMATION_PERSIST_FAILED' || error.code === 'ANCHOR_SUBMISSION_PERSIST_FAILED');
}
export function checkVersionAnchor(anchor: DocumentAnchor, versionId: string) {
  if (anchor.targetType !== 'CONTRACT_VERSION' || anchor.contractVersionId !== versionId) throw new Error('Bản ghi blockchain không thuộc phiên bản này. Hãy tải lại dữ liệu hợp đồng.');
  return anchor;
}
export function chainTimestamp(value: string | null) {
  if (value === null) return 'Chưa ghi nhận';
  if (!/^(0|[1-9]\d*)$/.test(value) || !Number.isSafeInteger(Number(value))) return '—';
  const date = new Date(Number(value) * 1000);
  return Number.isFinite(date.getTime()) ? date.toLocaleString('vi-VN') : '—';
}
export function verificationLabel(result: Verification) {
  if (result.uploadedFileHash === null) return result.verified ? 'Bản ghi gốc đã xác minh' : 'Bản ghi gốc chưa đạt xác minh';
  if (uploadedFileMatches(result) !== false && 'pdfSignatures' in result && result.pdfSignatures?.trustAnchorAvailable === false && 'pdfSignaturesValid' in result.checks && result.checks.pdfSignaturesValid === null && result.pdfSignatures.signatureCount > 0) return result.verified ? 'File và blockchain khớp; chưa xác nhận chứng thư người ký' : 'Chưa đủ bằng chứng xác minh blockchain và chứng thư người ký';
  if (uploadedFileMatches(result) === true && 'pdfSignaturesValid' in result.checks && result.checks.pdfSignaturesValid === false) return 'File khớp bản đã lưu, nhưng chữ ký số trong PDF không đạt';
  if (result.verified) return 'File tải lên đã được xác minh';
  if (uploadedFileMatches(result) === false) return 'File tải lên không khớp tài liệu gốc';
  if (uploadedFileMatches(result) === true) return 'File khớp bản gốc, nhưng xác minh blockchain chưa đạt';
  return 'File tải lên chưa đạt xác minh';
}

export function uploadedFileMatches(result: Verification) {
  return 'uploadedFileMatchesVersion' in result.checks ? result.checks.uploadedFileMatchesVersion
    : 'uploadedFileMatchesAppendix' in result.checks ? result.checks.uploadedFileMatchesAppendix
    : 'uploadedFileMatchesArtifact' in result.checks ? result.checks.uploadedFileMatchesArtifact : result.checks.uploadedFileMatchesDocument;
}
export function checkDocumentAnchor(anchor: DocumentAnchor, type: 'CONTRACT_VERSION' | 'APPENDIX', id: string) {
  const actualId = anchor.targetType === 'CONTRACT_VERSION' ? anchor.contractVersionId : anchor.appendixId;
  if (anchor.targetType !== type || actualId !== id) throw new Error('Bản ghi blockchain không thuộc tài liệu này. Hãy tải lại dữ liệu.');
  return anchor;
}
export function appendixAnchorDisabledReason(status: import('@/lib/appendices/types').AppendixStatus) {
  if (['SIGNED', 'ACTIVE', 'EXPIRED', 'ARCHIVED'].includes(status)) return undefined;
  if (status === 'CANCELLED') return 'Phụ lục đã huỷ không thể được ghi nhận mới trên blockchain.';
  if (status === 'DRAFT') return 'Cần bắt đầu quy trình ký phụ lục trước.';
  return 'Phụ lục cần được người ký hoàn tất trước.';
}
