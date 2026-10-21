import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Toast from 'react-native-toast-message';
import { Card, SecondaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { getReminderOverview, remindSigner } from '@/lib/notifications/api';
import { useNotificationResource } from '@/lib/notifications/use-notifications';
import { emailStatusLabel, notificationErrorMessage, reminderDisabledReason } from '@/lib/notifications/utils';
import { emitDocumentChange } from '@/lib/document-lifecycle/events';
import type { DocumentKind } from '@/lib/document-lifecycle/api';
import type { ReminderItem } from '@/lib/notifications/types';

export function ReminderPanel({ kind, documentId }: { kind: DocumentKind; documentId: string }) {
  const resource = useNotificationResource(useCallback(signal => getReminderOverview(kind, documentId, signal), [kind, documentId]));
  const [selected, setSelected] = useState<ReminderItem>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = useRef<AbortController | null>(null);
  const lock = useRef(false);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(false); setSelected(undefined); setError('');
    return () => controller.abort();
  }, [kind, documentId]));
  const current = resource.data?.items.find(item => item.signerId === selected?.signerId);
  const blocked = current ? reminderDisabledReason(current) : 'Hãy tải lại trạng thái nhắc ký.';
  const confirm = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted || !current || blocked || resource.loading || resource.error) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const queued = await remindSigner(current.signerId, controller.signal);
      if (controller.signal.aborted) return;
      resource.updateData(data => ({ ...data, items: data.items.map(item => item.signerId === current.signerId ? {
        ...item, nextAllowedAt: new Date(Date.parse(queued.queuedAt) + data.intervalHours * 3600000).toISOString(),
        latest: { status: 'PENDING', createdAt: queued.queuedAt, sentAt: null, attemptCount: 0 },
      } : item) }));
      setSelected(undefined); emitDocumentChange();
      Toast.show({ type: 'success', text1: 'Đã xếp hàng nhắc ký.', text2: 'Email chưa được xác nhận gửi ngay.' });
    } catch (cause) { if (!controller.signal.aborted) setError(notificationErrorMessage(cause)); }
    finally {
      if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); resource.retry(); }
    }
  };
  return <Card className="gap-3">
    <Text className="text-sm font-bold text-slate-900">Nhắc ký</Text>
    <Text className="text-xs text-slate-500">Hệ thống tự nhắc khi yêu cầu chưa có tiến triển trong ít nhất 24 giờ. Bạn có thể nhắc thủ công, tối đa một lần/người/24 giờ. Lời nhắc không thay liên kết mời và OTP.</Text>
    {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
    {resource.error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text> : null}
    <SecondaryButton label="Tải lại trạng thái nhắc ký" disabled={busy || resource.loading} onPress={resource.retry} />
    {resource.data && !resource.data.emailEnabled ? <Text className="text-xs text-amber-700">Email hiện chưa bật. Lời nhắc chỉ được lưu trong hàng đợi/hộp thông báo; trạng thái chờ không có nghĩa email đã gửi.</Text> : null}
    {resource.data?.items.map(item => {
      const reason = reminderDisabledReason(item);
      return <View key={item.signerId} className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <Text className="text-xs font-semibold text-slate-800">{item.fullName}</Text><Text className="text-xs text-slate-500">{item.email}</Text>
        <Text className="text-xs text-slate-500">{item.latest ? emailStatusLabel(item.latest.status) : 'Chưa xếp hàng nhắc ký'}</Text>
        {item.nextAllowedAt && Date.parse(item.nextAllowedAt) > Date.now() ? <Text className="text-[11px] text-slate-500">Có thể nhắc lại từ {new Date(item.nextAllowedAt).toLocaleString('vi-VN')}</Text> : null}
        {reason ? <Text className="text-xs text-slate-500">{reason}</Text> : null}
        <SecondaryButton label="Nhắc ký" disabled={Boolean(reason) || busy || resource.loading || Boolean(resource.error)} onPress={() => { if (!lock.current) { setError(''); setSelected(item); } }} />
      </View>;
    })}
    {selected ? <SigningConfirmation title={'Nhắc ' + selected.fullName + ' ký tài liệu?'} busy={busy} error={error || blocked || undefined} disabled={Boolean(blocked) || resource.loading || Boolean(resource.error)} onClose={() => { if (!lock.current) setSelected(undefined); }} onConfirm={() => void confirm()}>
      <Text className="text-xs text-slate-600">Lời nhắc được xếp hàng để xử lý; không xác nhận email đã được gửi hoặc người nhận đã đọc.</Text>
    </SigningConfirmation> : null}
  </Card>;
}
