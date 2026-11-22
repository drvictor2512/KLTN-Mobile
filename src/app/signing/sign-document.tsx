import { DeclineSigningButton } from '@/components/contracts/lifecycle-action';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { Check, FileSignature, Info, ShieldCheck } from 'lucide-react-native';
import { GuestShell } from '@/components/contracthub/guest-shell';
import { PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { SigningDocumentViewer } from '@/components/signing/document-viewer';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { requestGuestOtp, signAsGuest, declineAsGuest, validGuestAuthorization } from '@/lib/signing/guest-api';
import { guestSigningError, guestSigningUnknownOutcomeMessage, isGuestSigningClosedError, isGuestSigningSessionError, isGuestSigningOutcomeUnknown } from '@/lib/signing/guest-error';
import { useGuestSigning } from '@/lib/signing/guest-session';
import { useExpiry } from '@/lib/signing/use-expiry';
import { validateSignature } from '@/lib/signing/utils';

const canRetryGuestDocument = (cause: unknown) => !isGuestSigningClosedError(cause) && !isGuestSigningSessionError(cause);

export default function SignDocumentScreen() {
  const session = useGuestSigning();
  const router = useRouter();
  const [signature, setSignature] = useState<DocumentPicker.DocumentPickerAsset>();
  const [agreed, setAgreed] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [closedMessage, setClosedMessage] = useState('');
  const [requiresRecovery, setRequiresRecovery] = useState(false);
  const lock = useRef(false);
  const mounted = useRef(true);
  const expiry = useExpiry(session.authorization?.expiresAt);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { setSignature(undefined); setAgreed(false); setReady(false); setConfirmOpen(false); setClosedMessage(''); setRequiresRecovery(false); }, [session.authorization?.guestSigningToken]);
  const handleDocumentError = useCallback((cause: unknown) => {
    if (!mounted.current) return;
    if (isGuestSigningClosedError(cause)) { setClosedMessage(guestSigningError(cause)); setConfirmOpen(false); }
    else if (isGuestSigningSessionError(cause)) { setRequiresRecovery(true); setError(guestSigningError(cause)); setConfirmOpen(false); }
  }, []);
  if (session.loading) return null;
  if (closedMessage) return <GuestShell step={2} onBack={() => { session.clear(); router.replace('/signing/enter-code'); }}><View className="gap-4 rounded-2xl border border-slate-200 bg-white p-4">
    <Text className="text-base font-bold text-slate-900">Yêu cầu ký đã kết thúc</Text>
    <Text accessibilityRole="alert" className="text-sm text-slate-600">{closedMessage}</Text>
    <Text className="text-xs text-slate-500">Nếu vừa gửi chữ ký, hãy kiểm tra email hoặc hỏi chủ hợp đồng để biết kết quả. Thông báo này không xác nhận bạn đã ký thành công.</Text>
    <SecondaryButton label="Nhận PDF ký cuối từ email" onPress={() => router.push('/guest-documents')} />
    <SecondaryButton label="Dùng lời mời khác" onPress={() => { session.clear(); router.replace('/signing/enter-code'); }} />
  </View></GuestShell>;
  if (session.result) return <Redirect href="/signing/success" />;
  if (!session.authorization) return <Redirect href={session.challenge ? '/signing/verify-otp' : '/signing/enter-code'} />;
  const authorization = session.authorization;
  const document = authorization.document;
  const disabled = busy || expiry.expired || !ready || requiresRecovery;
  const pick = async () => {
    if (lock.current || disabled) return;
    lock.current = true; setBusy(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['image/png', 'image/jpeg'], copyToCacheDirectory: true, multiple: false });
      if (!mounted.current || result.canceled) return;
      validateSignature(result.assets[0]); setSignature(result.assets[0]); setError('');
    } catch (cause) { if (mounted.current) { setSignature(undefined); setError(guestSigningError(cause)); } }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  const validate = () => {
    if (requiresRecovery) throw new Error('Hãy kiểm tra email hoặc xác minh lại OTP trước khi gửi chữ ký lần nữa.');
    if (!validGuestAuthorization(authorization)) throw new Error('Phiên ký đã hết hạn. Vui lòng xác minh lại OTP.');
    if (!ready) throw new Error('Bạn cần mở đúng tài liệu trước khi ký.');
    if (!signature) throw new Error('Vui lòng chọn ảnh chữ ký.');
    validateSignature(signature);
    if (!agreed) throw new Error('Bạn phải xác nhận đồng ý ký tài liệu này.');
  };
  const review = () => {
    if (lock.current) return;
    try { validate(); setError(''); setConfirmOpen(true); } catch (cause) { setError(guestSigningError(cause)); }
  };
  const sign = async () => {
    if (lock.current) return;
    try { validate(); } catch (cause) { setError(guestSigningError(cause)); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const result = await signAsGuest(authorization, signature!, true);
      if (mounted.current) { session.complete(result); setSignature(undefined); setConfirmOpen(false); router.replace('/signing/success'); }
    } catch (cause) {
      if (mounted.current) {
        if (isGuestSigningOutcomeUnknown(cause)) { setError(guestSigningUnknownOutcomeMessage); setRequiresRecovery(true); setConfirmOpen(false); }
        else { setError(guestSigningError(cause)); handleDocumentError(cause); }
      }
    }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  const recover = async () => {
    if (lock.current) return;
    if (!session.invitation) { setError('Không còn liên kết phục hồi. Hãy mở lại email mời ký.'); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const challenge = await requestGuestOtp(session.invitation);
      if (mounted.current) { session.begin(session.invitation, challenge); router.replace('/signing/verify-otp'); }
    } catch (cause) { if (mounted.current) setError(guestSigningError(cause)); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <GuestShell step={2} sessionLabel="Phiên khách" backDisabled={busy} onBack={() => { if (!lock.current) setLeaveOpen(true); }}><View className="gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm">
    <View className="flex-row items-start justify-between gap-2 border-b border-slate-100 pb-3"><View className="flex-1 flex-row items-center gap-2.5"><FileSignature size={20} color="#2563eb" /><View className="flex-1"><Text className="text-sm font-bold text-slate-900">{authorization.appendixId ? 'Ký phụ lục' : 'Ký hợp đồng'}</Text><Text className="mt-1 text-[11px] font-medium text-amber-600">{expiry.expired ? 'Phiên ký đã hết hạn' : 'Hết hạn: ' + new Date(authorization.expiresAt).toLocaleString('vi-VN')}</Text></View></View><ShieldCheck size={16} color="#047857" /></View>
    <View className="gap-2 rounded-xl border border-slate-200 bg-slate-50/50 p-3"><Text className="text-xs font-bold text-slate-900">{document.title}</Text><Text className="text-[11px] font-medium text-blue-600">{document.code}{document.type === 'CONTRACT' ? ' · Phiên bản ' + (document.versionNumber ?? '—') : ' · Phụ lục'}</Text><Text selectable className="font-mono text-[11px] text-slate-500">{authorization.appendixId ?? authorization.contractId}</Text>{authorization.appendixId ? <Text className="text-xs text-slate-500">Hợp đồng: {document.contractCode} · {document.contractTitle}</Text> : null}<Text selectable className="font-mono text-[10px] text-slate-500">SHA-256: {document.fileHash}</Text></View>
    {!expiry.expired && !requiresRecovery ? <SigningDocumentViewer signerId={authorization.signerId} guestSigningToken={authorization.guestSigningToken} onReadyChange={setReady} onDocumentError={handleDocumentError} canRetryDocument={canRetryGuestDocument} /> : null}
    <View className="flex-row items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 p-3"><Info size={16} color="#2563eb" /><Text className="flex-1 text-[11px] leading-relaxed text-blue-700">Chỉ xác nhận khi bạn nhận đúng tài liệu. Hãy đọc kỹ nội dung file và đối chiếu SHA-256 trước khi tiếp tục.</Text></View>
    <Text className="text-xs font-semibold text-slate-800">Ảnh chữ ký</Text>
    <PrimaryButton label={signature?.name ?? 'Chọn ảnh chữ ký'} disabled={disabled} onPress={() => void pick()} />
    <Text className="text-[10px] text-slate-500">PNG hoặc JPEG, tối đa 5 MiB. Ảnh dùng để hiển thị; với tài liệu dùng chữ ký số, hệ thống tạo chữ ký PAdES bằng chứng thư CA nội bộ sau khi bạn xác nhận.</Text>
    {signature ? <><Image source={{ uri: signature.uri }} resizeMode="contain" style={{ height: 130, width: '100%' }} /><SecondaryButton label="Bỏ ảnh chữ ký" onPress={() => { if (!lock.current) setSignature(undefined); }} /></> : null}
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: agreed, disabled }} disabled={disabled} onPress={() => setAgreed(value => !value)} className="flex-row items-start gap-2.5"><View className={`mt-0.5 h-4 w-4 items-center justify-center rounded border ${agreed ? 'border-blue-600 bg-blue-600' : 'border-slate-300 bg-white'}`}>{agreed ? <Check size={12} color="#fff" /> : null}</View><Text className="flex-1 text-xs font-medium leading-snug text-slate-700">Tôi đồng ý gắn chữ ký này với đúng tài liệu của phiên OTP và ghi nhận bằng chứng xác thực kỹ thuật.</Text></Pressable>
    {error && !confirmOpen ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <PrimaryButton icon={FileSignature} label={busy ? 'Đang xử lý...' : 'Kiểm tra và ký'} disabled={disabled} onPress={review} />
    <DeclineSigningButton documentLabel={document.code} disabled={busy || expiry.expired || requiresRecovery} onBusyChange={setBusy} onDecline={async reason => {
      if (lock.current || !validGuestAuthorization(authorization)) throw new Error('Phiên ký đã hết hạn. Vui lòng xác minh lại OTP.');
      lock.current = true;
      try {
        const result = await declineAsGuest(authorization, reason);
        if (result.id !== authorization.signerId || result.status !== 'DECLINED') throw new Error('Kết quả không thuộc lượt ký này.');
        if (mounted.current) { session.complete(result); setSignature(undefined); router.replace('/signing/success'); }
      } catch (cause) { handleDocumentError(cause); throw cause; }
      finally { lock.current = false; if (mounted.current) setBusy(false); }
    }} />
    <SecondaryButton label="Dùng lời mời khác" onPress={() => { if (!lock.current) setLeaveOpen(true); }} />
    <SecondaryButton label="Phiên sắp hết hạn? Xác minh lại OTP" onPress={() => void recover()} />
    {confirmOpen ? <SigningConfirmation title="Xác nhận chữ ký của bạn" error={error} busy={busy} disabled={expiry.expired || !ready} onClose={() => { if (!lock.current) setConfirmOpen(false); }} onConfirm={() => void sign()}><Text className="text-xs text-slate-600">{document.code} · {document.title}</Text><Text className="text-xs text-slate-600">Ảnh chữ ký: {signature?.name}. Không thể thực hiện lại thao tác này cho cùng lượt ký.</Text></SigningConfirmation> : null}
    {leaveOpen ? <SigningConfirmation title="Huỷ phiên ký hiện tại?" busy={busy} onClose={() => setLeaveOpen(false)} onConfirm={() => { if (!lock.current) { session.clear(); router.replace('/signing/enter-code'); } }}><Text className="text-xs text-slate-600">OTP cũ đã được sử dụng. Bạn cần yêu cầu OTP mới khi bắt đầu lại.</Text></SigningConfirmation> : null}
  </View></GuestShell>;
}
