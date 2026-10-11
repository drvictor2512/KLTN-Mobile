import type { ReactNode } from 'react';
import { Modal, Text, View } from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';

export function SigningConfirmation({ title, children, error, busy, disabled, onClose, onConfirm }: {
  title: string; children: ReactNode; error?: string; busy: boolean; disabled?: boolean;
  onClose: () => void; onConfirm: () => void;
}) {
  return <Modal visible transparent animationType="fade" onRequestClose={() => { if (!busy) onClose(); }}>
    <View className="flex-1 items-center justify-center bg-black/40 px-5">
      <View accessibilityViewIsModal className="w-full max-w-md gap-4 rounded-2xl bg-white p-5">
        <Text className="text-base font-bold text-slate-900">{title}</Text>
        {children}
        {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
        <PrimaryButton label={busy ? 'Đang xử lý...' : 'Xác nhận'} disabled={busy || disabled} onPress={onConfirm} />
        <SecondaryButton label="Huỷ" onPress={() => { if (!busy) onClose(); }} />
      </View>
    </View>
  </Modal>;
}

