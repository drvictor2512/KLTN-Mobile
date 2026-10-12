import type { AuditLog } from './types';

interface AuditLogPresentation {
  title: string;
  description: string;
}

function asMetadata(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function text(metadata: Record<string, unknown>, key: string): string | null {
  const value = metadata[key];
  return typeof value === 'string' && value.trim() ? value : null;
}

function number(metadata: Record<string, unknown>, key: string): number | null {
  const value = metadata[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function getAuditActorLabel(log: AuditLog): string {
  if (log.actor?.fullName) return log.actor.fullName;
  if (log.actorType === 'GUEST') return 'Người ký khách';
  if (log.actorType === 'SYSTEM') return 'Hệ thống';
  if (log.actorType === 'SCHEDULER') return 'Tác vụ tự động';
  return 'Người dùng';
}

export function getAuditLogPresentation(log: AuditLog): AuditLogPresentation {
  const metadata = asMetadata(log.metadata);
  const signerName = text(metadata, 'signerName') ?? 'người ký';
  const versionNumber = number(metadata, 'versionNumber');
  const code = text(metadata, 'code');

  switch (log.action) {
    case 'CONTRACT_CREATED':
      return {
        title: 'Đã tạo hợp đồng',
        description: code
          ? `Mã hợp đồng ${code} đã được khởi tạo.`
          : 'Hợp đồng đã được khởi tạo.',
      };
    case 'CONTRACT_UPDATED':
      return {
        title: 'Đã cập nhật hợp đồng',
        description: 'Thông tin bản nháp của hợp đồng đã thay đổi.',
      };
    case 'CONTRACT_DELETED':
      return {
        title: 'Đã xóa hợp đồng',
        description: 'Bản nháp hợp đồng đã bị xóa.',
      };
    case 'CONTRACT_VERSION_CREATED':
      return {
        title: versionNumber
          ? `Đã thêm phiên bản ${versionNumber}`
          : 'Đã thêm phiên bản',
        description: 'Một tài liệu nguồn mới đã được tải lên và kiểm tra hash.',
      };
    case 'APPENDIX_CREATED':
      return {
        title: 'Đã thêm phụ lục',
        description: code
          ? `Phụ lục ${code} đã được tạo.`
          : 'Một phụ lục mới đã được tạo.',
      };
    case 'APPENDIX_UPDATED':
      return {
        title: 'Đã cập nhật phụ lục',
        description: 'Thông tin hoặc tài liệu phụ lục đã thay đổi.',
      };
    case 'APPENDIX_DELETED':
      return {
        title: 'Đã xóa phụ lục',
        description: code
          ? `Phụ lục ${code} đã bị xóa.`
          : 'Một phụ lục bản nháp đã bị xóa.',
      };
    case 'SIGNER_ADDED':
      return {
        title: 'Đã thêm người ký',
        description: `${signerName} đã được thêm vào quy trình ký.`,
      };
    case 'SIGNER_REMOVED':
      return {
        title: 'Đã xóa người ký',
        description: `${signerName} đã được gỡ khỏi quy trình ký.`,
      };
    case 'SIGNER_INVITATION_RENEWED':
      return {
        title: 'Đã cấp lại lời mời ký',
        description: 'Liên kết mời dành cho người ký khách đã được làm mới.',
      };
    case 'CONTRACT_SIGNING_STARTED':
      return {
        title: 'Đã bắt đầu ký hợp đồng',
        description: 'Phiên bản ký đã được đóng băng và không thể thay đổi.',
      };
    case 'APPENDIX_SIGNING_STARTED':
      return {
        title: 'Đã bắt đầu ký phụ lục',
        description: 'Phụ lục đã được chuyển sang trạng thái chờ ký.',
      };
    case 'SIGNER_SIGNED':
      return {
        title: 'Người ký đã hoàn tất ký',
        description: 'Chữ ký và bằng chứng đồng ý đã được ghi nhận.',
      };
    case 'FINAL_SIGNED_ARTIFACT_CREATED':
      return {
        title: 'Đã tạo tài liệu ký hoàn chỉnh',
        description: 'PDF cuối cùng và bằng chứng người ký đã được đóng gói.',
      };
    case 'CONTRACT_AI_EXTRACTION_SAVED':
      return {
        title: 'Đã trích xuất dữ liệu bằng AI',
        description: 'Kết quả trích xuất đã được lưu để người dùng xem xét.',
      };
    default:
      return {
        title: 'Đã ghi nhận hoạt động',
        description: log.action.replaceAll('_', ' ').toLocaleLowerCase('vi-VN'),
      };
  }
}
