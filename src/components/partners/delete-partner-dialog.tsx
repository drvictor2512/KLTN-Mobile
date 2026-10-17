import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { deletePartner } from '@/lib/partners/api';
import { getPartnerErrorMessage } from '@/lib/partners/form-utils';
import type { Partner } from '@/lib/partners/types';

export function DeletePartnerDialog({ partner, compact = false, onDeleted }: {
  partner: Partner; compact?: boolean; onDeleted?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const close = () => {
    if (!submitting.current) { setOpen(false); setError(''); }
  };
  const remove = async () => {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true); setError('');
    try {
      await deletePartner(partner.id);
      if (!mounted.current) return;
      setOpen(false);
      onDeleted?.();
    } catch (cause) {
      if (mounted.current) setError(getPartnerErrorMessage(cause, 'Không thể xoá đối tác. Vui lòng thử lại.'));
    } finally {
      submitting.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={'Xoá ' + partner.name}
      onPress={() => { setError(''); setOpen(true); }}
      className="flex-row items-center justify-center gap-1.5 rounded-lg px-3 py-2 active:bg-rose-50">
      <Trash2 size={16} color="#e11d48" />
      {!compact ? <Text className="text-xs font-semibold text-rose-600">Xoá</Text> : null}
    </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
      <View className="flex-1 items-center justify-center bg-black/40 px-6">
        <View accessibilityViewIsModal className="w-full max-w-sm gap-4 rounded-2xl bg-white p-5">
          <Text className="text-base font-bold text-slate-900">Xoá đối tác “{partner.name}”?</Text>
          <Text className="text-xs leading-relaxed text-slate-600">
            Đối tác sẽ bị xoá khỏi tài khoản. Các hợp đồng đang liên kết vẫn được giữ lại nhưng trường đối tác sẽ chuyển thành trống. Thao tác này không thể hoàn tác.
          </Text>
          {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
          <View className="flex-row justify-end gap-3">
            <Pressable disabled={busy} onPress={close} className="rounded-xl border border-slate-200 px-4 py-2.5">
              <Text className="text-xs font-semibold text-slate-700">Huỷ</Text>
            </Pressable>
            <Pressable disabled={busy} onPress={() => void remove()} className={`flex-row items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 ${busy ? 'opacity-60' : ''}`}>
              {busy ? <ActivityIndicator size="small" color="#fff" /> : null}
              <Text className="text-xs font-semibold text-white">{busy ? 'Đang xoá...' : 'Xác nhận xoá'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  </>;
}

