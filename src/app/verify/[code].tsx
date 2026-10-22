import { ApiError } from '@/lib/api/api-error';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Logo } from '@/components/contracthub/brand';
import { Card, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { VerificationResult } from '@/components/contracts/contract-version-blockchain';
import { verifyPublicDocument, verifyPublicDocumentFile } from '@/lib/qr/api';
import { qrError } from '@/lib/qr/utils';
import type { PublicVerification } from '@/lib/qr/types';
import { validateVerificationFile } from '@/lib/blockchain/verification-file';
import { navigate } from '@/lib/navigate';
import { PublicBackButton } from '@/components/contracthub/public-back-button';

export default function PublicVerificationScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <PublicVerificationView key={code} code={code} />;
}
function PublicVerificationView({ code }: { code: string }) {
  const [stored, setStored] = useState<PublicVerification>();
  const [uploaded, setUploaded] = useState<PublicVerification>();
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<ReturnType<typeof qrError>>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const active = useRef<AbortController | null>(null);
  const lock = useRef(false);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false;
    setLoading(true); setLoadError(undefined); setError(''); setStored(undefined); setUploaded(undefined); setFile(undefined); setBusy(false);
    void verifyPublicDocument(code, controller.signal).then(result => { if (!controller.signal.aborted) setStored(result); })
      .catch(cause => { if (!controller.signal.aborted) setLoadError(qrError(cause)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [code, revision]));
  const pick = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted || !stored) return;
    lock.current = true; setBusy(true);
    try {
      const selected = await DocumentPicker.getDocumentAsync({ type: stored.targetType === 'FINAL_ARTIFACT' ? ['application/pdf'] : ['application/pdf', 'image/png', 'image/jpeg'], copyToCacheDirectory: true, multiple: false });
      if (controller.signal.aborted || selected.canceled) return;
      setUploaded(undefined); setFile(undefined); validateVerificationFile(selected.assets[0], stored.targetType === 'FINAL_ARTIFACT'); setFile(selected.assets[0]); setError('');
    } catch (cause) { if (!controller.signal.aborted) setError(qrError(cause).message); }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  const verifyFile = async () => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted || !file || !stored) return;
    try { validateVerificationFile(file, stored.targetType === 'FINAL_ARTIFACT'); } catch (cause) { setError(qrError(cause).message); return; }
    lock.current = true; setBusy(true); setError(''); setUploaded(undefined);
    try {
      const result = await verifyPublicDocumentFile(code, file, controller.signal, stored.targetType);
      if (controller.signal.aborted) return;
      if (result.targetType !== stored.targetType || result.contractCode !== stored.contractCode || result.documentCode !== stored.documentCode || result.fileHash !== stored.fileHash || result.versionNumber !== stored.versionNumber) throw new Error('Tài liệu công khai vừa thay đổi. Vui lòng tải lại trang xác minh.');
      setUploaded(result);
    } catch (cause) {
      if (!controller.signal.aborted) {
        if (cause instanceof ApiError && ['PUBLIC_VERIFICATION_NOT_FOUND', 'PUBLIC_VERIFICATION_ANCHOR_NOT_FOUND'].includes(cause.code ?? '')) {
          setStored(undefined); setUploaded(undefined); setFile(undefined); setLoadError(qrError(cause));
        } else setError(qrError(cause, stored.targetType === 'FINAL_ARTIFACT').message);
      }
    }
    finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  const result = uploaded ?? stored;
  return <Screen header={<View className="flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-3"><View className="flex-1 flex-row items-center gap-2"><PublicBackButton fallback="/verify" disabled={busy} /><Logo /></View><SecondaryButton label="Đăng nhập" onPress={() => navigate('/login')} /></View>} contentClassName="gap-4 px-4 py-5">
    <Text className="text-xl font-bold text-slate-900">Xác minh tài liệu trên blockchain</Text><Text className="text-xs text-slate-500">Kết quả được lấy trực tiếp từ dịch vụ xác minh. Bạn có thể tải bản tài liệu đang giữ lên để đối chiếu SHA-256 mà không cần đăng nhập.</Text>
    {loading ? <ActivityIndicator color="#0052cc" /> : null}
    {loadError ? <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">{loadError.title}</Text><Text accessibilityRole="alert" className="text-xs text-rose-600">{loadError.message}</Text>{loadError.retryable ? <SecondaryButton label="Thử lại" onPress={() => { if (!lock.current) setRevision(value => value + 1); }} /> : null}</Card> : null}
    {result ? <>
      <Card className="gap-2"><Text className="text-sm font-bold text-slate-900">{result.title}</Text><Text className="text-xs font-semibold text-brand">{result.targetType === 'CONTRACT_VERSION' ? 'Phiên bản hợp đồng' : result.targetType === 'FINAL_ARTIFACT' ? 'PDF ký cuối' : 'Phụ lục'}</Text><Text className="text-xs text-slate-600">Mã hợp đồng: {result.contractCode}</Text><Text className="text-xs text-slate-600">Mã tài liệu: {result.documentCode}</Text><Text className="text-xs text-slate-600">{result.versionNumber === null ? 'Không áp dụng phiên bản' : 'Phiên bản ' + result.versionNumber}</Text><Text selectable className="text-[11px] text-slate-500">Mã xác minh: {code}</Text></Card>
      <VerificationResult result={result} />
      <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Đối chiếu file tài liệu</Text><Text className="text-xs text-slate-500">{result.targetType === 'FINAL_ARTIFACT' ? 'PDF ký cuối; tối đa 50 MiB.' : 'PDF, PNG hoặc JPEG; tối đa 20 MiB.'} File chỉ được dùng để tính hash và đối chiếu, không được lưu lại.</Text>
        <PrimaryButton label={file?.name ?? 'Chọn file cần đối chiếu'} disabled={busy} onPress={() => void pick()} />
        {file ? <SecondaryButton label="Bỏ file đã chọn" onPress={() => { if (!lock.current) { setFile(undefined); setUploaded(undefined); setError(''); } }} /> : null}
        {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
        <PrimaryButton label={busy ? 'Đang xử lý...' : 'Xác minh file'} disabled={busy || !file} onPress={() => void verifyFile()} />
        <SecondaryButton label="Xác minh lại bản ghi gốc" onPress={() => { if (!lock.current) setRevision(value => value + 1); }} />
      </Card>
    </> : null}
    <SecondaryButton label="Dùng mã xác minh khác" onPress={() => { if (!lock.current) navigate('/verify'); }} />
    <Text className="text-center text-[11px] text-slate-500">Không có dữ liệu người ký hoặc thông tin tài khoản nào được công khai.</Text>
  </Screen>;
}
