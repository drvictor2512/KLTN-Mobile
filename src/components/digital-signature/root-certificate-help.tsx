import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Download } from 'lucide-react-native';
import { SecondaryButton } from '@/components/contracthub/ui';
import { saveRootCertificate } from '@/lib/digital-signature/api';

export function RootCertificateHelp() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [instructions, setInstructions] = useState(false);
  const active = useRef<AbortController | null>(null);
  const lock = useRef(false);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(false); setError('');
    return () => controller.abort();
  }, []));
  const download = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted) return;
    lock.current = true; setBusy(true); setError('');
    try { await saveRootCertificate(controller.signal); }
    catch (cause) { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Không thể tải chứng thư gốc.'); }
    finally { if (!controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  return <View className="gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
    <Text className="text-xs font-semibold text-slate-800">Kiểm tra bằng Adobe Acrobat Reader</Text>
    <Text className="text-xs leading-5 text-slate-600">Chứng thư do CA nội bộ của hệ thống cấp, không phải tổ chức chứng thực được cấp phép. Adobe cần tin cậy chứng thư gốc này để xác nhận chuỗi chứng thư.</Text>
    <SecondaryButton icon={Download} label={busy ? 'Đang tải chứng thư…' : 'Tải chứng thư gốc CA nội bộ'} disabled={busy} onPress={() => void download()} />
    <SecondaryButton label={instructions ? 'Ẩn hướng dẫn' : 'Cách import vào Adobe trên máy tính'} onPress={() => setInstructions(value => !value)} />
    {instructions ? <Text className="text-xs leading-5 text-slate-600">1. Mở Edit → Preferences → Signatures → Identities &amp; Trusted Certificates → More…{ '\n' }2. Chọn Trusted Certificates → Import rồi chọn file .crt vừa tải.{ '\n' }3. Chọn KLTN Demo Root CA → Edit Trust → Use this certificate as a trusted root.{ '\n' }4. Mở PDF đã ký và kiểm tra từng chữ ký trong Signature Panel.{ '\n' }Thông báo “revocation could not be checked” và “not LTV enabled” là giới hạn của CA nội bộ.</Text> : null}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
  </View>;
}
