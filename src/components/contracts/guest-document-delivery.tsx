import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SecondaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { queueGuestDocumentDelivery } from '@/lib/guest-documents/api';
import { guestDocumentError } from '@/lib/guest-documents/utils';
import { emitDocumentChange } from '@/lib/document-lifecycle/events';

export function GuestDocumentDelivery({ artifactId }: { artifactId: string }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(false); setOpen(false); setError(''); setMessage('');
    return () => controller.abort();
  }, [artifactId]));
  const send = async () => {
    const controller = active.current; if (!controller || controller.signal.aborted || lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try {
      const result = await queueGuestDocumentDelivery(artifactId, controller.signal);
      if (controller.signal.aborted) return;
      setMessage(result.guestCount === 0 ? 'Tài liệu không có người ký khách để nhận email.' : result.queuedCount > 0 ? `Đã xếp hàng ${result.queuedCount}/${result.guestCount} email nhận PDF cuối. Chưa xác nhận email đã gửi.` : `Chưa xếp thêm email; các người nhận đang trong thời gian chờ ${result.cooldownMinutes} phút.`);
      setOpen(false); emitDocumentChange();
    } catch (cause) { if (!controller.signal.aborted) setError(guestDocumentError(cause)); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  return <View className="gap-2">
    <SecondaryButton label="Gửi email nhận PDF cuối cho khách" disabled={busy} onPress={() => { if (!lock.current) { setError(''); setOpen(true); } }} />
    {message ? <Text className="text-xs text-slate-600">{message}</Text> : null}
    {open ? <SigningConfirmation title="Gửi liên kết nhận PDF cuối?" busy={busy} error={error} onClose={() => { if (!lock.current) setOpen(false); }} onConfirm={() => void send()}>
      <Text className="text-xs text-slate-600">Gửi tới đúng email của những người ký khách đã hoàn tất. Mỗi người nhận tối đa một email trong 15 phút. Khách phải xác minh OTP để tải PDF; không cần QR công khai hoặc anchor.</Text>
    </SigningConfirmation> : null}
  </View>;
}
