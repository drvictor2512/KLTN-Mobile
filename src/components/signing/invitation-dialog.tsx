import { useState } from 'react';
import { Modal, Platform, Share, Text, View } from 'react-native';
import * as Linking from 'expo-linking';
import { PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import type { Invitation } from '@/lib/signing/types';
export function InvitationDialog({ invitation, signerName, onClose }: {
  invitation: Invitation; signerName: string; onClose: () => void;
}) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const link = Linking.createURL('/signing/enter-code') + '#invitation=' + encodeURIComponent(invitation.invitationToken);
  const share = async () => {
    if (busy) return;
    setBusy(true); setMessage('');
    try {
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(link); setMessage('Đã sao chép liên kết.');
      } else await Share.share({ message: link, title: 'Lời mời ký tài liệu' });
    } catch { setMessage('Không thể chia sẻ tự động. Bạn có thể sao chép mã hoặc liên kết bên dưới.'); }
    finally { setBusy(false); }
  };
  return <Modal visible transparent animationType="fade" onRequestClose={onClose}><View className="flex-1 items-center justify-center bg-black/40 px-5"><View accessibilityViewIsModal className="w-full max-w-md gap-4 rounded-2xl bg-white p-5">
    <Text className="text-base font-bold text-slate-900">Lời mời ký · {signerName}</Text>
    <Text className="text-xs text-slate-600">{invitation.invitationDeliveryStatus === 'SENT' ? 'Đã gửi lời mời qua email.' : 'Bạn có thể gửi liên kết này trực tiếp cho người ký.'}</Text>
    <Text selectable className="text-xs text-brand">{link}</Text>
    <Text className="text-xs font-semibold text-slate-700">Mã lời mời</Text><Text selectable className="font-mono text-xs text-slate-600">{invitation.invitationToken}</Text>
    <Text className="text-xs text-slate-500">Hết hạn: {new Date(invitation.invitationExpiresAt).toLocaleString('vi-VN')}</Text>
    {message ? <Text className="text-xs text-slate-600">{message}</Text> : null}
    <PrimaryButton label={Platform.OS === 'web' ? 'Sao chép liên kết' : 'Chia sẻ lời mời'} disabled={busy} onPress={() => void share()} />
    <SecondaryButton label="Đóng" onPress={onClose} />
  </View></View></Modal>;
}
