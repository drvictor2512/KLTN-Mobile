import { Text } from 'react-native';
import Toast from 'react-native-toast-message';
import { Card } from '@/components/contracthub/ui';
import { changeDocumentLifecycle, type DocumentKind, type LifecycleAction } from '@/lib/document-lifecycle/api';
import { isArchived, lifecycleDescriptions, type LifecycleDocument } from '@/lib/document-lifecycle/utils';
import { LifecycleActionButton } from './lifecycle-action';

export function DocumentLifecyclePanel({ document, kind }: { document: LifecycleDocument; kind: DocumentKind }) {
  const archived = isArchived(document);
  const open = ['PENDING_SIGNATURE', 'PARTIALLY_SIGNED'].includes(document.status);
  const act = async (action: LifecycleAction, reason?: string) => {
    await changeDocumentLifecycle(kind, document.id, action, reason);
    Toast.show({ type: 'success', text1: action === 'cancel' ? 'Đã huỷ yêu cầu ký.' : action === 'archive' ? 'Đã đưa hồ sơ vào lưu trữ.' : 'Đã khôi phục hồ sơ về danh sách làm việc.' });
  };
  return <Card className="gap-3">
    <Text className="text-sm font-bold text-slate-900">Vòng đời hồ sơ{archived ? ' · Đã lưu trữ' : ''}</Text>
    <Text className="text-xs text-slate-600">{lifecycleDescriptions[document.status] ?? 'Tra cứu trạng thái hồ sơ.'}</Text>
    {document.closureReason ? <><Text className="text-xs font-semibold text-slate-700">Lý do kết thúc yêu cầu ký</Text><Text className="text-xs text-slate-600">{document.closureReason}</Text>{document.closedAt ? <Text className="text-[11px] text-slate-500">{new Date(document.closedAt).toLocaleString('vi-VN')}</Text> : null}</> : null}
    <Text className="text-xs text-slate-500">Ngày hết hạn được tính hết ngày theo giờ Việt Nam; hạn lời mời và OTP là mốc riêng.{kind === 'appendix' ? ' Phụ lục kế thừa ngày hết hạn của hợp đồng gốc.' : ''}</Text>
    {!archived && open ? <LifecycleActionButton label="Huỷ yêu cầu ký" title={'Huỷ yêu cầu ký ' + document.code + '?'} needsReason description="Ngừng toàn bộ lượt ký chưa hoàn tất của tài liệu này. Chữ ký và bằng chứng đã có không bị xoá. Không thể mở lại yêu cầu này; nếu cần sửa nội dung, hãy tạo hồ sơ mới." onConfirm={reason => act('cancel', reason)} /> : null}
    {!archived && !open ? <LifecycleActionButton label="Lưu trữ hồ sơ" title={'Lưu trữ ' + document.code + '?'} description="Hồ sơ sẽ rời danh sách làm việc mặc định. Tài liệu, chữ ký, trạng thái hiệu lực và bằng chứng blockchain được giữ nguyên. Bạn có thể khôi phục sau." onConfirm={() => act('archive')} /> : null}
    {document.archivedAt && document.status !== 'ARCHIVED' ? <LifecycleActionButton label="Khôi phục hồ sơ" title={'Khôi phục ' + document.code + '?'} description="Đưa hồ sơ trở lại danh sách làm việc. Không mở lại yêu cầu ký đã huỷ, bị từ chối hoặc hết hạn và không thay đổi tài liệu đã ký." onConfirm={() => act('unarchive')} /> : null}
  </Card>;
}
