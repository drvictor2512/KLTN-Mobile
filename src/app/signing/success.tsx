import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { CircleCheck, FileX2, X } from 'lucide-react-native';
import { GuestShell } from '@/components/contracthub/guest-shell';
import { navigate } from '@/lib/navigate';
import { SecondaryButton } from '@/components/contracthub/ui';
import { useGuestSigning } from '@/lib/signing/guest-session';

export default function SigningSuccessScreen() {
  const session = useGuestSigning();
  const router = useRouter();
  const [toast, setToast] = useState(true);
  const [preview, setPreview] = useState(false);
  const [imageError, setImageError] = useState(false);
  if (session.loading) return null;
  if (!session.result) return <Redirect href="/signing/enter-code" />;
  const result = session.result;
  const declined = result.status === 'DECLINED';
  const message = declined ? 'Đã ghi nhận từ chối ký' : 'Đã ký tài liệu thành công';
  return <GuestShell step={3} background="bg-[#f5f8fc]" onBack={() => { session.clear(); router.replace('/login'); }} topNotice={toast ? <View className="bg-[#f5f8fc] px-4 py-2"><View className="flex-row items-center justify-between rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] px-3.5 py-2.5 shadow-sm"><Text className="flex-1 text-xs font-medium text-[#065f46]">{message}.</Text><Pressable accessibilityLabel="Đóng thông báo" onPress={() => setToast(false)}><X size={14} color="#047857" /></Pressable></View></View> : null}>
    <View className="items-center gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
      <View className="h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50">{declined ? <FileX2 size={24} color="#64748b" /> : <CircleCheck size={24} color="#059669" />}</View>
      <Text className="text-base font-bold text-slate-900">{message}</Text><Text className="text-center text-xs text-slate-500">{declined ? 'Yêu cầu ký đã kết thúc cho tất cả người tham gia.' : 'Lượt ký của ' + result.fullName + ' đã được ghi nhận.'}</Text>
      <View className="w-full gap-2.5 rounded-xl border border-slate-200/70 bg-[#f8fafc] p-3"><Text className="text-xs font-semibold text-slate-800">{result.appendixId ? 'Phụ lục' : 'Hợp đồng'}</Text><Text selectable className="font-mono text-[11px] text-slate-700">{result.appendixId ?? result.contractId}</Text><Text className="text-xs text-slate-700">{declined ? 'Thời điểm từ chối' : 'Thời điểm ký'}: {(declined ? result.declinedAt : result.signedAt) ? new Date((declined ? result.declinedAt : result.signedAt)!).toLocaleString('vi-VN') : '—'}</Text></View>
      {declined && result.declineReason ? <Text className="text-xs text-slate-600">Lý do: {result.declineReason}</Text> : null}
      {result.signatureImageUrl ? <View className="w-full gap-2"><SecondaryButton label={preview ? 'Ẩn ảnh chữ ký' : 'Xem ảnh chữ ký'} onPress={() => { setPreview(value => !value); setImageError(false); }} />{preview ? <Image source={{ uri: result.signatureImageUrl }} resizeMode="contain" style={{ width: '100%', height: 160 }} onError={() => setImageError(true)} /> : null}{imageError ? <Text className="text-xs text-rose-600">Không thể tải ảnh chữ ký. Vui lòng thử lại.</Text> : null}</View> : null}
      {!declined ? <SecondaryButton label="Nhận PDF cuối từ liên kết trong email" onPress={() => navigate('/guest-documents')} /> : null}
      <SecondaryButton label="Dùng lời mời khác" onPress={() => { session.clear(); router.replace('/signing/enter-code'); }} />
    </View>
  </GuestShell>;
}
