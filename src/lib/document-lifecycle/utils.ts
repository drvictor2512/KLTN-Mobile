export interface LifecycleDocument {
  id: string; code: string; status: string;
  archivedAt?: string | null; closedAt?: string | null; closureReason?: string | null; expiryDate?: string | null;
}
export const archiveOptions = ['Đang làm việc', 'Đã lưu trữ', 'Tất cả hồ sơ'];
export const archiveScopes = ['working', 'archived', 'all'] as const;
export function isArchived(document: { status: string; archivedAt?: string | null }) { return Boolean(document.archivedAt) || document.status === 'ARCHIVED'; }
export function signingDeadlineReason(expiryDate?: string | null, now = new Date()): string | undefined {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const date = (kind: string) => parts.find(part => part.type === kind)?.value;
  const today = `${date('year')}-${date('month')}-${date('day')}`;
  return expiryDate && expiryDate.slice(0, 10) < today ? 'Đã qua ngày hết hạn của hợp đồng; không thể mở hoặc tiếp tục yêu cầu ký.' : undefined;
}
export const lifecycleDescriptions: Record<string, string> = {
  DRAFT: 'Bản nháp chưa được gửi ký.', PENDING_SIGNATURE: 'Đang chờ chữ ký; tài liệu chưa được ký đủ.',
  PARTIALLY_SIGNED: 'Đã có người ký, nhưng chưa ký đủ. Các chữ ký đã ghi nhận được giữ nguyên.',
  SIGNED: 'Đã ký đủ và đang chờ ngày hiệu lực.', ACTIVE: 'Đã ký đủ và đến ngày hiệu lực.',
  EXPIRED: 'Đã qua ngày hết hạn. Tài liệu và bằng chứng được giữ để tra cứu.',
  CANCELLED: 'Chủ sở hữu đã huỷ yêu cầu ký trước khi ký đủ.', REJECTED: 'Một người tham gia đã từ chối. Yêu cầu ký đã kết thúc cho tất cả người tham gia.',
  ARCHIVED: 'Hồ sơ lưu trữ từ quy trình cũ; vẫn có thể tra cứu tài liệu.',
};
