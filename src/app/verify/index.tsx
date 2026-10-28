import { useCallback, useRef, useState } from 'react';
import { Text } from 'react-native';
import { ImageUp, ScanLine, ShieldCheck } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useFocusEffect } from 'expo-router';
import { VerificationQrScanner } from '@/components/qr/verification-qr-scanner';
import { Card, Field, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { readVerificationCode, verificationRoute } from '@/lib/qr/utils';
import { navigate } from '@/lib/navigate';
import { PublicVerificationHeader } from '@/components/contracthub/public-verification-header';
import { readVerificationQrImage } from '@/lib/qr/read-image';
import { useAuth } from '@/lib/auth/auth-context';

export default function VerificationEntryScreen() {
  const { status } = useAuth();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [readingImage, setReadingImage] = useState(false);
  const imageLock = useRef(false);
  const active = useRef<AbortController | null>(null);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    active.current = controller;
    setReadingImage(imageLock.current);
    return () => { controller.abort(); setScanning(false); };
  }, []));
  const pickQrImage = async () => {
    const controller = active.current;
    if (imageLock.current || scanning || !controller || controller.signal.aborted) return;
    imageLock.current = true; setReadingImage(true); setError('');
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'image/*', copyToCacheDirectory: true, multiple: false });
      if (controller.signal.aborted || result.canceled) return;
      const code = await readVerificationQrImage(result.assets[0].uri);
      if (controller.signal.aborted) return;
      setValue(code);
      navigate(verificationRoute(code));
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : 'Không thể đọc ảnh QR. Hãy chọn ảnh khác hoặc quét bằng camera.');
    } finally {
      imageLock.current = false;
      if (active.current && !active.current.signal.aborted) setReadingImage(false);
    }
  };
  return <Screen header={<PublicVerificationHeader disabled={readingImage} />} contentClassName="gap-4 px-4 py-5">
    <Card className="gap-3"><Text className="text-lg font-bold text-slate-900">Xác minh tài liệu trên blockchain</Text><Text className="text-xs text-slate-500">Quét QR, chọn ảnh QR có sẵn hoặc nhập mã/liên kết để kiểm tra tài liệu công khai. Không cần tài khoản ContractHub.</Text>
      <PrimaryButton icon={ScanLine} label="Quét mã QR" disabled={readingImage} onPress={() => { if (!imageLock.current) { setError(''); setScanning(true); } }} />
      <PrimaryButton icon={ImageUp} label={readingImage ? 'Đang đọc ảnh QR...' : 'Chọn ảnh QR có sẵn'} disabled={readingImage || scanning} onPress={() => void pickQrImage()} />
      <Field label="Mã hoặc liên kết xác minh" value={value} onChangeText={setValue} readOnly={readingImage} autoCapitalize="none" autoCorrect={false} placeholder="Dán liên kết QR..." />
      {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
      <PrimaryButton icon={ShieldCheck} label="Xác minh tài liệu" disabled={readingImage} onPress={() => { if (imageLock.current) return; try { const code = readVerificationCode(value); setError(''); navigate(verificationRoute(code)); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Mã xác minh không hợp lệ.'); } }} />
      <SecondaryButton label="Nhận PDF ký cuối dành cho khách" onPress={() => navigate('/guest-documents')} />
      {status === 'authenticated' ? <SecondaryButton label="Quay lại tài liệu cần ký" onPress={() => navigate('/to-sign')} /> : status === 'unauthenticated' ? <SecondaryButton label="Đăng nhập" onPress={() => navigate('/login')} /> : null}
    </Card>
    {scanning ? <VerificationQrScanner onClose={() => setScanning(false)} onCode={code => { setValue(code); setError(''); setScanning(false); navigate(verificationRoute(code)); }} /> : null}
  </Screen>;
}
