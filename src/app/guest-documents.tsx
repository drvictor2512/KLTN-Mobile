import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import * as DocumentPicker from 'expo-document-picker';
import { ApiError } from '@/lib/api/api-error';
import { Card, Field, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { Logo } from '@/components/contracthub/brand';
import { PublicBackButton } from '@/components/contracthub/public-back-button';
import { VerificationResult } from '@/components/contracts/contract-version-blockchain';
import { requestReceiptOtp, verifyReceiptOtp, getGuestDocument, verifyGuestDocument, checkGuestDocumentVerification, type GuestDocumentSession, type GuestDocumentMetadata, type ReceiptChallenge } from '@/lib/guest-documents/api';
import { guestDocumentError, readGuestDeliveryId } from '@/lib/guest-documents/utils';
import { saveGuestDocument } from '@/lib/guest-documents/download';
import { validateVerificationFile } from '@/lib/blockchain/verification-file';
import type { FinalArtifactVerification } from '@/lib/final-artifacts/types';

export default function GuestDocumentsScreen() {
  const incoming = Linking.useURL();
  const params = useLocalSearchParams<{ delivery?: string }>();
  const [value, setValue] = useState('');
  const [accessId, setAccessId] = useState('');
  const [otp, setOtp] = useState('');
  const [challenge, setChallenge] = useState<ReceiptChallenge>();
  const [session, setSession] = useState<GuestDocumentSession>();
  const [document, setDocument] = useState<GuestDocumentMetadata>();
  const [result, setResult] = useState<FinalArtifactVerification>();
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const active = useRef<AbortController | null>(null);
  const lock = useRef(false);
  const seen = useRef('');
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy('');
    setSession(undefined); setDocument(undefined); setResult(undefined); setFile(undefined); setError('');
    return () => controller.abort();
  }, []));
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => {
    const source = params.delivery || (Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.hash : incoming ?? '');
    if (!source || seen.current === source || !source.includes('delivery') && !params.delivery) return;
    seen.current = source;
    try { setValue(readGuestDeliveryId(source)); } catch { setError('Liên kết nhận PDF không hợp lệ.'); }
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location.hash.includes('delivery=')) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, [incoming, params.delivery]);
  useEffect(() => {
    if (session && Date.parse(session.expiresAt) <= now) {
      setSession(undefined); setDocument(undefined); setResult(undefined); setFile(undefined); setError('Phiên nhận PDF đã hết hạn. Hãy yêu cầu OTP mới.');
    }
  }, [now, session]);
  const valid = (current: GuestDocumentSession, controller: AbortController) => !controller.signal.aborted && Date.parse(current.expiresAt) > Date.now();
  const run = async (name: string, action: (controller: AbortController) => Promise<void>) => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted) return;
    lock.current = true; setBusy(name); setError('');
    try { await action(controller); }
    catch (cause) {
      if (!controller.signal.aborted) {
        setError(guestDocumentError(cause));
        if (cause instanceof ApiError && cause.code === 'GUEST_DOCUMENT_AUTH_INVALID') { setSession(undefined); setDocument(undefined); setResult(undefined); setFile(undefined); }
      }
    } finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(''); } }
  };
  const request = () => run('request', async controller => {
    if (challenge && Date.parse(challenge.resendAvailableAt) > Date.now()) return;
    const id = readGuestDeliveryId(value);
    const next = await requestReceiptOtp(id, controller.signal);
    if (controller.signal.aborted) return;
    setAccessId(id); setValue(id); setChallenge(next); setOtp(''); setSession(undefined); setDocument(undefined); setResult(undefined); setFile(undefined); setNow(Date.now());
  });
  const authorize = () => run('otp', async controller => {
    const next = await verifyReceiptOtp(accessId, otp, controller.signal);
    if (!valid(next, controller)) return;
    setOtp(''); setSession(next); setFile(undefined); setResult(undefined);
    const metadata = await getGuestDocument(next, controller.signal);
    if (valid(next, controller)) setDocument(metadata);
  });
  const verify = (uploaded: boolean) => run(uploaded ? 'file' : 'verify', async controller => {
    if (!session || !document || (uploaded && !file)) return;
    setResult(undefined);
    const verified = await verifyGuestDocument(session, uploaded ? file : undefined, controller.signal);
    if (valid(session, controller)) setResult(checkGuestDocumentVerification(verified, document));
  });
  const remaining = challenge ? Math.max(0, Math.ceil((Date.parse(challenge.resendAvailableAt) - now) / 1000)) : 0;
  return <Screen header={<View className="flex-row items-center gap-2 border-b border-slate-200 bg-white px-4 py-3"><PublicBackButton fallback="/login" disabled={Boolean(busy)} /><Logo /></View>} contentClassName="gap-4 px-4 py-5">
    <Card className="gap-3">
      <Text className="text-lg font-bold text-slate-900">Nhận PDF ký cuối dành cho khách</Text>
      <Text className="text-xs text-slate-500">Dùng liên kết nhận PDF trong email. OTP chỉ gửi tới đúng email người ký khách đã hoàn tất; đây không phải lời mời ký lại.</Text>
      {!session ? <>
        <Field label="Liên kết hoặc mã nhận PDF" value={value} onChangeText={text => { setValue(text); setChallenge(undefined); setAccessId(''); setOtp(''); }} autoCapitalize="none" autoCorrect={false} readOnly={Boolean(busy)} />
        <PrimaryButton label={busy === 'request' ? 'Đang yêu cầu OTP...' : remaining ? `Yêu cầu lại sau ${remaining}s` : challenge ? 'Gửi lại OTP' : 'Nhận OTP qua email'} disabled={Boolean(busy) || remaining > 0} onPress={() => void request()} />
        {challenge ? <>
          <Text className="text-xs text-slate-600">Nếu liên kết hợp lệ, OTP đã được gửi tới email người ký ban đầu. OTP hết hạn lúc {new Date(challenge.expiresAt).toLocaleString('vi-VN')}.</Text>
          <Field label="OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={6} autoComplete="one-time-code" readOnly={Boolean(busy)} />
          <PrimaryButton label={busy === 'otp' ? 'Đang xác minh...' : 'Xác minh OTP'} disabled={Boolean(busy) || !/^\d{6}$/.test(otp) || Date.parse(challenge.expiresAt) <= now} onPress={() => void authorize()} />
        </> : null}
      </> : <>
        <Text className="text-xs text-emerald-700">Đã xác minh email · Phiên nhận PDF hết hạn lúc {new Date(session.expiresAt).toLocaleString('vi-VN')}. Phiên chỉ được giữ trong màn hình hiện tại.</Text>
        <SecondaryButton label="Tải lại thông tin PDF" disabled={Boolean(busy)} onPress={() => void run('metadata', async controller => { const metadata = await getGuestDocument(session, controller.signal); if (valid(session, controller)) setDocument(metadata); })} />
        <SecondaryButton label="Kết thúc phiên nhận PDF" disabled={Boolean(busy)} onPress={() => { setSession(undefined); setDocument(undefined); setResult(undefined); setFile(undefined); setChallenge(undefined); }} />
      </>}
      {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    </Card>
    {session && document ? <Card className="gap-3">
      <Text className="text-sm font-bold text-slate-900">{document.documentCode} · {document.title}</Text>
      <Text className="text-xs text-slate-500">{document.documentType === 'CONTRACT' ? 'Hợp đồng' : 'Phụ lục'} · PDF cuối tạo lúc {new Date(document.generatedAt).toLocaleString('vi-VN')}</Text>
      <Text selectable className="font-mono text-xs text-slate-600">SHA-256 PDF cuối: {document.fileHash}</Text>
      <Text className="text-xs text-slate-500">Bạn có thể tải PDF dù chưa có anchor hoặc QR công khai. Quyền nhận file được xác thực bằng phiên OTP riêng.</Text>
      <PrimaryButton label={busy === 'download' ? 'Đang tải PDF...' : 'Tải / mở PDF cuối'} disabled={Boolean(busy)} onPress={() => void run('download', controller => saveGuestDocument(session, document.artifactId, controller.signal))} />
      <SecondaryButton label={busy === 'verify' ? 'Đang xác minh...' : 'Xác minh bản PDF đã lưu trên blockchain'} disabled={Boolean(busy)} onPress={() => void verify(false)} />
      <Text className="text-xs text-slate-500">Đối chiếu file PDF cuối bạn đang giữ, tối đa 50 MiB. File chỉ dùng để tính hash và kiểm tra.</Text>
      <SecondaryButton label={file?.name ?? 'Chọn PDF cuối để đối chiếu'} disabled={Boolean(busy)} onPress={() => void run('pick', async controller => {
        const selected = await DocumentPicker.getDocumentAsync({ type: ['application/pdf'], copyToCacheDirectory: true, multiple: false });
        if (!valid(session, controller) || selected.canceled) return;
        setFile(undefined); setResult(undefined); validateVerificationFile(selected.assets[0], true); setFile(selected.assets[0]);
      })} />
      {file ? <SecondaryButton label="Bỏ file đã chọn" disabled={Boolean(busy)} onPress={() => { setFile(undefined); setResult(undefined); }} /> : null}
      <PrimaryButton label={busy === 'file' ? 'Đang xác minh file...' : 'Xác minh file PDF cuối'} disabled={Boolean(busy) || !file} onPress={() => void verify(true)} />
    </Card> : null}
    {session && result ? <VerificationResult result={result} /> : null}
  </Screen>;
}
